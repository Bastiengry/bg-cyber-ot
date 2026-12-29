import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Ouvre la feuille de partage système, ou échoue si elle est indisponible. */
async function shareFile(uri: string, mimeType: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Le partage n'est pas disponible sur cet appareil");
  }
  await Sharing.shareAsync(uri, { mimeType, dialogTitle: 'Exporter le cours' });
}

/** Convertit le HTML en PDF et le partage. `_name` ne sert que sur ordinateur. */
export async function savePdf(html: string, _name: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html });
  await shareFile(uri, 'application/pdf');
}

/** Écrit le HTML dans un fichier lisible par Word, puis le partage. */
export async function saveDoc(html: string, name: string): Promise<void> {
  const file = new FileSystem.File(FileSystem.Paths.cache, name);
  file.write(html);
  await shareFile(file.uri, 'application/msword');
}
