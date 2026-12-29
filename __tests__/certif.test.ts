/** Modules de préparation aux certifications : place dans le programme et exactitude. */
import { COURSE_MODULES } from '@/data/courses';
import { QUIZ_QUESTIONS } from '@/data/quizzes';

const ids = COURSE_MODULES.map((m) => m.id);
const textOf = (id: string) => JSON.stringify(COURSE_MODULES.find((m) => m.id === id));

it.each([
  ['windows-linux-ot', 'durcissement'],
  ['62443-programme', 'iec-62443'],
  ['62443-exigences', '62443-programme'],
  ['sans-fil-capteurs', 'plc-ihm-durcissement'],
])('« %s » suit « %s » et a au moins 8 questions', (id, previous) => {
  expect(ids.indexOf(id)).toBe(ids.indexOf(previous) + 1);
  expect(QUIZ_QUESTIONS.filter((q) => q.moduleId === id).length).toBeGreaterThanOrEqual(8);
});

it('les SR annoncées par famille totalisent 51', () => {
  const m = textOf('62443-exigences').match(/51 exigences système, notées SR : (.+?)\./)!;
  const counts = m[1].match(/\d+/g)!.map(Number);
  expect(counts).toEqual([13, 12, 9, 3, 4, 2, 8]);
  expect(counts.reduce((a, b) => a + b)).toBe(51);
});

it('les onze états d’un correctif sont cités', () => {
  const text = textOf('62443-programme');
  const m = text.match(/Côté fournisseur du système : (.+?)\. Côté exploitant : (.+?)\./)!;
  expect([...m[1].split(', '), ...m[2].split(', ')]).toHaveLength(11);
});

it('l’exemple du transmetteur reconfiguré est juste', () => {
  const mA = 4 + 16 * (5 / 20);
  const read = ((mA - 4) / 16) * 10;
  expect([mA, read]).toEqual([8, 2.5]);
  expect(textOf('sans-fil-capteurs')).toContain('8 mA au lieu de 12 mA pour 5 m réels');
  expect(textOf('sans-fil-capteurs')).toContain('lit 2,5 m');
});

it.each([
  ['62443-programme', ['CSMS', 'SPE 1', 'ML 4']],
  ['62443-exigences', ['SL-T', 'SL-C', 'SL-A', 'SDLA', 'CSA', 'SSA']],
  ['windows-linux-ot', ['GPO', 'Kerberos', 'LDAPS', 'NTLM', 'SSH']],
  ['sans-fil-capteurs', ['IEC 62591', 'IEC 62734', 'HART']],
])('« %s » couvre les notions attendues', (id, terms) => {
  for (const t of terms) expect(textOf(id)).toContain(t);
});
