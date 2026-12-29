import { createElement as h } from 'react';
import { LayerDiagram } from '@/components/layer-diagram';
import { COURSE_MODULES } from '@/data/courses';
import { architectureAt } from '@/labs/opcua-dmz-lab';
import { buildCourseHtml } from '@/lib/export';
import { renderUI } from './helpers/render';
import { screenText } from './integration/helpers';

const mod = COURSE_MODULES.find((m) => m.id === 'dmz-pratique')!;
const diagram = mod.lessons[0].diagram!;

it('le module DMZ suit l’architecture sécurisée', () => {
  const ids = COURSE_MODULES.map((m) => m.id);
  expect(ids.indexOf('dmz-pratique')).toBe(ids.indexOf('architecture-securisee') + 1);
});

it('chaque schéma décrit un passage entre deux couches voisines', () => {
  for (const d of COURSE_MODULES.flatMap((m) => m.lessons).flatMap((l) => l.diagram ?? [])) {
    expect(d.links).toHaveLength(d.layers.length - 1);
  }
});

it('le schéma affiche les couches de haut en bas : IT, DMZ, OT', () => {
  const text = screenText(renderUI(h(LayerDiagram, { diagram })));
  const positions = [diagram.layers[0].title, diagram.links[0], diagram.layers[1].title, diagram.links[1], diagram.layers[2].title, diagram.caption].map((s) => text.indexOf(s));
  expect(positions).not.toContain(-1);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
});

it('le schéma figure dans l’export du module', () => {
  const html = buildCourseHtml('dmz-pratique');
  expect(html).toContain('class="diagram"');
  expect(html).toContain('DMZ · niveau 3.5');
});

it('dans l’atelier OPC UA, les pare-feux apparaissent une fois placés, puis le sens d’ouverture', () => {
  const links = (phase: number) => architectureAt(phase).links.join(' ');
  expect(links(0)).not.toContain('🧱');
  expect(links(1)).not.toContain('🧱');
  for (const fw of ['PF1', 'PF2', 'PF3']) expect(links(2)).toContain(fw);
  expect(links(2)).not.toContain('Reverse Connect');
  expect(links(3)).toContain('Reverse Connect');
});
