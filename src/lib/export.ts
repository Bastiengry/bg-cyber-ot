import { COURSE_MODULES, type LessonDiagram } from '@/data/courses';
import { saveDoc, savePdf } from '@/lib/save-document';

/** Échappe un texte pour l'insérer dans du HTML, y compris en valeur d'attribut. */
export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DOC_CSS = `
  body { font-family: 'Segoe UI', Helvetica, Arial, sans-serif; color: #1a2230; margin: 32px; line-height: 1.55; }
  h1 { font-size: 26px; margin-bottom: 4px; }
  h2 { font-size: 20px; margin-top: 36px; border-bottom: 2px solid #39d98a; padding-bottom: 6px; }
  h3 { font-size: 16px; margin-top: 24px; margin-bottom: 6px; }
  .subtitle { color: #5b6b7b; font-size: 14px; margin: 0 0 8px 0; }
  .meta { color: #8a97a5; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; }
  .lesson { break-inside: avoid-page; }
  .duration { color: #8a97a5; font-size: 12px; }
  .keys { background: #f0f7f3; border-left: 4px solid #39d98a; padding: 10px 14px; margin: 10px 0 20px 0; }
  .keys-title { font-weight: 700; font-size: 13px; margin: 0 0 6px 0; }
  .keys ul { margin: 0; padding-left: 18px; }
  .keys li { font-size: 13.5px; margin: 3px 0; }
  .toc { border: 1px solid #d7dee6; border-radius: 8px; padding: 14px 20px; margin: 24px 0 8px 0; }
  .toc ol { margin: 0; padding-left: 20px; }
  .toc a { color: #1a2230; text-decoration: none; }
  .toc li { font-size: 14px; margin: 5px 0; }
  .toc .lvl { color: #8a97a5; font-size: 12px; }
  .diagram { border: 1px solid #d7dee6; border-radius: 8px; padding: 12px; margin: 12px 0; text-align: center; }
  .layer { border: 2px solid #5b6b7b; border-radius: 6px; padding: 8px; font-size: 13.5px; }
  .diagram p { font-size: 12.5px; color: #5b6b7b; }
  .mod { page-break-before: always; }
  p { font-size: 14px; margin: 8px 0; }
  footer { margin-top: 48px; border-top: 1px solid #d7dee6; padding-top: 10px; color: #8a97a5; font-size: 11px; }
`;

/** Schéma en couches, en HTML simple pour rester lisible dans Word. */
function diagramHtml({ layers, links, caption }: LessonDiagram): string {
  const rows = layers.map(
    (l, i) =>
      `${i > 0 ? `<p>${esc(links[i - 1])}</p>` : ''}<div class="layer"><strong>${esc(l.title)}</strong><br />${esc(l.detail)}</div>`,
  );
  return `<div class="diagram">${rows.join('')}<p>${esc(caption)}</p></div>`;
}

/**
 * Résout les modules à exporter : le module demandé s'il existe, sinon tout
 * le cours (identifiant absent ou inconnu).
 */
function resolveModules(moduleId?: string) {
  const found = moduleId ? COURSE_MODULES.filter((m) => m.id === moduleId) : [];
  return found.length > 0 ? found : COURSE_MODULES;
}

/**
 * Nom du fichier Word exporté. Il reflète le contenu réellement exporté : un
 * identifiant inconnu retombe sur le cours complet, et seuls des caractères
 * sûrs pour un nom de fichier sont conservés.
 */
export function exportFileName(moduleId?: string): string {
  const mod = moduleId ? COURSE_MODULES.find((m) => m.id === moduleId) : undefined;
  if (!mod) return 'bg-cyber-ot-cours.doc';
  return `bg-cyber-ot-${mod.id.replace(/[^a-z0-9-]/gi, '_')}.doc`;
}

/**
 * Construit le document HTML imprimable d'un module, ou du cours complet
 * (avec sommaire) si `moduleId` est absent ou inconnu. Tout le contenu est
 * échappé ; le HTML sert aussi bien au PDF qu'à l'export Word.
 */
export function buildCourseHtml(moduleId?: string): string {
  const mods = resolveModules(moduleId);
  const fullCourse = mods.length === COURSE_MODULES.length;
  const title = fullCourse ? 'Formation Cybersécurité OT — cours complet' : mods[0].title;

  const toc = fullCourse
    ? `\n  <div class="toc">
      <p class="keys-title">Sommaire</p>
      <ol>${mods
        .map(
          (m) => `<li><a href="#mod-${esc(m.id)}">${esc(m.emoji)} ${esc(m.title)}</a>
            <span class="lvl">· ${esc(m.level)} · ${m.lessons.length} leçons</span></li>`,
        )
        .join('')}</ol>
    </div>`
    : '';
  const sections = mods
    .map((mod, mi) => {
      const lessons = mod.lessons
        .map(
          (l, li) => `
        <div class="lesson">
          <h3>${mi + 1}.${li + 1} — ${esc(l.title)} <span class="duration">· ${esc(l.duration)}</span></h3>
          ${l.diagram ? diagramHtml(l.diagram) : ''}
          ${l.body.map((p) => `<p>${esc(p)}</p>`).join('\n')}
          <div class="keys">
            <p class="keys-title">À retenir</p>
            <ul>${l.keyPoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
          </div>
        </div>`,
        )
        .join('\n');
      return `
      <h2 id="mod-${esc(mod.id)}" class="${fullCourse ? 'mod' : ''}">${esc(mod.emoji)} ${mi + 1}. ${esc(mod.title)}</h2>
      <p class="subtitle">${esc(mod.subtitle)} · Niveau : ${esc(mod.level)} · ${mod.lessons.length} leçons</p>
      ${lessons}`;
    })
    .join('\n');

  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>${DOC_CSS}</style>
</head>
<body>
  <h1>${esc(title)}</h1>
  <p class="meta">BG Cyber OT · Entraînement à la cybersécurité industrielle</p>
  ${toc}
  ${sections}
  <footer>BG Cyber OT — export du ${esc(date)}. Contenu de formation : à employer dans un cadre légal et pédagogique uniquement.</footer>
</body>
</html>`;
}

/** Génère le PDF d'un module (ou du cours complet), puis le partage ou l'enregistre. */
export async function exportCoursePdf(moduleId?: string): Promise<void> {
  await savePdf(buildCourseHtml(moduleId), exportFileName(moduleId).replace(/\.doc$/, '.pdf'));
}

/** Génère un fichier `.doc` (HTML lisible par Word) d'un module ou du cours complet. */
export async function exportCourseDoc(moduleId?: string): Promise<void> {
  await saveDoc(buildCourseHtml(moduleId), exportFileName(moduleId));
}
