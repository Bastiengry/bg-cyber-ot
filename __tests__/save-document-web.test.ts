/** Enregistrement des exports hors téléphone : application Windows et navigateur. */
import { saveDoc, savePdf } from '@/lib/save-document.web';

// La préparation Jest de React Native est incompatible avec l'environnement
// jsdom : seul `document` est fourni.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const dom = new (require('jsdom').JSDOM)('<body></body>', { resources: 'usable' });
const anchor: typeof HTMLAnchorElement = dom.window.HTMLAnchorElement;

beforeAll(() => {
  Object.assign(globalThis, { document: dom.window.document });
});
afterAll(() => {
  dom.window.close();
  delete (globalThis as { document?: Document }).document;
});

type WithDesktop = { desktop?: { savePdf: jest.Mock } };

afterEach(() => {
  delete (window as unknown as WithDesktop).desktop;
  document.body.innerHTML = '';
  jest.restoreAllMocks();
});

it('l’application Windows enregistre le PDF par son pont natif', async () => {
  const save = jest.fn(async () => undefined);
  (window as unknown as WithDesktop).desktop = { savePdf: save };
  await savePdf('<p>cours</p>', 'cours.pdf');
  expect(save).toHaveBeenCalledWith('<p>cours</p>', 'cours.pdf');
  expect(document.querySelector('iframe')).toBeNull();
});

it('un navigateur imprime le document, pas l’écran, puis nettoie', async () => {
  const printPage = jest.fn();
  Object.assign(window, { print: printPage });
  const printFrame = jest.fn();
  const append = document.body.appendChild.bind(document.body);
  jest.spyOn(document.body, 'appendChild').mockImplementation((node) => {
    const added = append(node);
    const target = (node as unknown as HTMLIFrameElement).contentWindow!;
    target.print = printFrame;
    target.focus = () => undefined;
    return added;
  });
  await savePdf('<p>cours</p>', 'cours.pdf');
  const frame = document.querySelector('iframe')!;
  expect(frame.srcdoc).toBe('<p>cours</p>');
  expect(printFrame).toHaveBeenCalledTimes(1);
  expect(printPage).not.toHaveBeenCalled();
  frame.contentWindow!.onafterprint!(new dom.window.Event('afterprint'));
  expect(document.querySelector('iframe')).toBeNull();
});

it('le document Word est téléchargé sous son nom', async () => {
  jest.useFakeTimers();
  const create = jest.fn((_blob: Blob) => 'blob:cours');
  const revoke = jest.fn();
  Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
  const names: string[] = [];
  jest.spyOn(anchor.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    names.push(this.download);
  });
  await saveDoc('<p>cours</p>', 'bg-cyber-ot-cours.doc');
  expect(names).toEqual(['bg-cyber-ot-cours.doc']);
  expect(create.mock.calls[0][0].type).toBe('application/msword');
  jest.runAllTimers();
  expect(revoke).toHaveBeenCalledWith('blob:cours');
  jest.useRealTimers();
});
