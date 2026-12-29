import { EXAM_QUESTIONS, type Exam } from '@/data/exams';
import type { QuizQuestion } from '@/data/quizzes';
import { shuffle, shuffledIndices } from '@/lib/random';

/** Question tirée, avec son thème et l'ordre d'affichage de ses options. */
export type ExamQuestion = { question: QuizQuestion; theme: string; order: number[] };

/** Réponse choisie par question (index dans `options`), `null` si aucune. */
export type ExamAnswers = readonly (number | null)[];

export type ExamScore = { correct: number; total: number };
export type ExamResult = ExamScore & { passed: boolean; themes: (ExamScore & { title: string })[] };

/** Clé sous laquelle le meilleur score d'un examen est rangé dans quizScores. */
export function examScoreKey(examId: string): string {
  return `exam-${examId}`;
}

/** Nombre total de questions d'un examen. */
export function examSize(exam: Exam): number {
  return exam.themes.reduce((n, t) => n + t.count, 0);
}

/** Tire un sujet : `count` questions par thème, puis mélange l'ensemble. */
export function drawExam(exam: Exam, random: () => number = Math.random): ExamQuestion[] {
  const picked = exam.themes.flatMap((t) =>
    shuffle(EXAM_QUESTIONS.filter((q) => t.modules.includes(q.moduleId)), random)
      .slice(0, t.count)
      .map((question) => ({ question, theme: t.title, order: shuffledIndices(question.options.length, random) })),
  );
  return shuffle(picked, random);
}

/** Corrige un sujet. Une question sans réponse compte comme fausse. */
export function gradeExam(exam: Exam, questions: readonly ExamQuestion[], answers: ExamAnswers): ExamResult {
  const isRight = (q: ExamQuestion, i: number) => answers[i] === q.question.answerIndex;
  const correct = questions.filter(isRight).length;
  const total = questions.length;
  return {
    correct,
    total,
    passed: total > 0 && correct / total >= exam.passRatio,
    themes: exam.themes.map((t) => ({
      title: t.title,
      correct: questions.filter((q, i) => q.theme === t.title && isRight(q, i)).length,
      total: questions.filter((q) => q.theme === t.title).length,
    })),
  };
}

/** Temps restant lisible : « 59:07 », ou « 2:59:07 » au-delà d'une heure. */
export function formatRemaining(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${two(m)}:${two(s % 60)}` : `${two(m)}:${two(s % 60)}`;
}
