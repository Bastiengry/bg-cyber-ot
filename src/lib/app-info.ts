import Constants from 'expo-constants';

/** Version de l'application, telle que déclarée dans app.json (`expo.version`). */
export function getAppVersion(): string {
  return Constants.expoConfig?.version ?? 'inconnue';
}

/** Nom de l'application, tel que déclaré dans app.json (`expo.name`). */
export function getAppName(): string {
  return Constants.expoConfig?.name ?? 'BG Cyber OT';
}
