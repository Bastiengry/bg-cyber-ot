/** Pont fourni par l'application Windows (desktop/preload.js), absent dans un navigateur. */
type DesktopBridge = { savePdf: (html: string, name: string) => Promise<void> };

const bridge = () => (window as unknown as { desktop?: DesktopBridge }).desktop;

/**
 * Application Windows : enregistre un vrai PDF. Navigateur : imprime le
 * document (et non l'écran) pour que l'utilisateur choisisse « PDF ».
 */
export async function savePdf(html: string, name: string): Promise<void> {
  const desktop = bridge();
  if (desktop) return desktop.savePdf(html, name);

  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  await new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
  const target = frame.contentWindow;
  if (!target) throw new Error('Impression indisponible dans ce navigateur');
  target.onafterprint = () => frame.remove();
  target.focus();
  target.print();
}

/** Télécharge le HTML dans un fichier lisible par Word. */
export async function saveDoc(html: string, name: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([html], { type: 'application/msword' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
