/** Contrôles de qualité du contenu : chacun correspond à une erreur déjà corrigée. */
import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { COURSE_MODULES } from '@/data/courses';
import { TRIAGE_LOGS, VULN_ITEMS, ZONAGE_ITEMS } from '@/data/labs-data';
import { QUIZ_QUESTIONS } from '@/data/quizzes';

const LABS_DIR = path.join(__dirname, '..', 'src', 'labs');
const labSources = readdirSync(LABS_DIR)
  .filter((f) => f.endsWith('-lab.tsx'))
  .map((f) => ({ file: f, source: readFileSync(path.join(LABS_DIR, f), 'utf8') }));
const allText = [JSON.stringify([COURSE_MODULES, QUIZ_QUESTIONS, TRIAGE_LOGS, VULN_ITEMS, ZONAGE_ITEMS]), ...labSources.map((l) => l.source)].join('\n');

/** Lignes d'ACL d'un atelier, commentaires et préfixe de terminal retirés. */
function aclLines(source: string) {
  return [...source.matchAll(/^\s*'(?:>\s*)?\s*((?:access-list \S+ )?(?:permit|deny)\s.+?)',\r?$/gm)].map((m) =>
    m[1].replace(/^access-list \S+ /, '').replace(/\s+/g, ' '),
  );
}

describe('Cours', () => {
  it('aucun point clé n’est recopié d’une leçon à l’autre', () => {
    const seen = new Map<string, string>();
    for (const lesson of COURSE_MODULES.flatMap((m) => m.lessons)) {
      for (const k of lesson.keyPoints) {
        expect({ point: k, dejaDans: seen.get(k) }).toEqual({ point: k, dejaDans: undefined });
        seen.set(k, lesson.id);
      }
    }
  });
});

describe('Exactitude', () => {
  it('l’IEC 62443 compte sept exigences fondamentales (FR1 à FR7)', () => {
    expect(allText).toContain('FR1-FR7');
    expect(allText).not.toMatch(/FR(8|9|10)\b/);
  });

  it('Industroyer est daté du 17 décembre 2016', () => {
    expect(allText).toContain('17 décembre 2016');
    expect(allText).not.toContain('23 décembre 2016');
  });

  it.each(['C’ôté', ' re ferm', 'Cette angle', 'qu‘', 'journaillis', 'se concrète'])('ne contient pas la coquille « %s »', (typo) => {
    expect(allText).not.toContain(typo);
  });
});

describe('ACL Cisco des ateliers', () => {
  const withAcl = labSources.filter((l) => aclLines(l.source).length > 0);

  it('sont trouvées dans les ateliers', () => {
    expect(withAcl.map((l) => l.file).sort()).toEqual(
      ['danfoss-lab.tsx', 'opcua-lab.tsx', 'pivot-lab.tsx', 's7comm-lab.tsx', 'zones62443-lab.tsx'].sort(),
    );
  });

  it.each(withAcl.map((l) => [l.file, l.source]))('%s : commence par un permit (sinon il est masqué par le deny)', (_file, source) => {
    expect(aclLines(source)[0]).toMatch(/^permit/);
  });

  it.each(withAcl.map((l) => [l.file, l.source]))('%s : filtre le trafic qui sort vers le VLAN protégé', (_file, source) => {
    const directions = [...source.matchAll(/ip access-group \S+ (in|out)/g)].map((m) => m[1]);
    expect(directions).toEqual(['out']);
  });
});
