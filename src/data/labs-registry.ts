/** Fiche d'un atelier telle qu'affichée dans les listes. */
export type LabMeta = {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  tag: string;
};

/**
 * Registre des ateliers, dans l'ordre d'affichage. Chaque `id` doit avoir un
 * composant dans `LAB_COMPONENTS` (src/labs/index.ts).
 */
export const LABS: readonly LabMeta[] = [
  {
    id: 'modbus',
    emoji: '🛠️',
    title: 'Console Modbus sous attaque',
    subtitle: 'Inventaire, baseline, détection d’une écriture non autorisée, réponse',
    tag: 'Simulation',
  },
  {
    id: 'pivot',
    emoji: '🕸️',
    title: 'Pivot IT → OT',
    subtitle: 'Attaque par rebond d’un poste bureautique vers l’automate, puis défense',
    tag: 'Attaque + défense',
  },
  {
    id: 'danfoss',
    emoji: '🧊',
    title: 'Dégivrage forcé : Danfoss (2026)',
    subtitle: 'L’incident réel des frigos exposés : rejouez la chaîne d’attaque, puis défendez',
    tag: 'Attaque + défense',
  },
  {
    id: 'stuxnet',
    emoji: '⚙️',
    title: 'Stuxnet : centrifugeuses sous sabotage',
    subtitle: 'L’arme qui a traversé l’air gap : rejouez le sabotage des cascades IR-1, puis défendez',
    tag: 'Attaque + défense',
  },
  {
    id: 'triage',
    emoji: '📰',
    title: 'Triage de journaux',
    subtitle: '12 journaux d’un site industriel : normal ou suspect ?',
    tag: 'Analyse SOC',
  },
  {
    id: 'zonage',
    emoji: '🏗️',
    title: 'Zonage Purdue',
    subtitle: 'Placez les actifs d’une usine dans les bonnes zones',
    tag: 'Architecture',
  },
  {
    id: 'opcua',
    emoji: '🔐',
    title: 'OPC UA : passerelle en mode None',
    subtitle: 'Découverte, lecture et écriture sans authentification, puis durcissement complet',
    tag: 'Protocoles',
  },
  {
    id: 'zones62443',
    emoji: '🧱',
    title: 'Atelier IEC 62443',
    subtitle: 'Zones, conduits, Security Levels et leur traduction en VLAN/ACL',
    tag: 'Architecture',
  },
  {
    id: 'cra',
    emoji: '🇪🇺',
    title: 'Cyber Resilience Act : produit OT',
    subtitle: 'Classer, supporter, SBOM, signalement 24 h : menez un produit industriel jusqu’au marquage CE',
    tag: 'Réglementation',
  },
  {
    id: 'triton',
    emoji: '☢️',
    title: 'Triton : désarmer le système qui sauve',
    subtitle: 'Cyber-safety : rejouez l’attaque contre un SIS, puis construisez la défense',
    tag: 'Cyber-safety',
  },
  {
    id: 's7comm',
    emoji: '⚙️',
    title: 'S7comm : STOP sans mot de passe',
    subtitle: 'Cartographier un S7-1500, arrêt CPU non authentifié, protections Siemens + ACL',
    tag: 'Protocoles',
  },
  {
    id: 'ransomware',
    emoji: '🔒',
    title: 'Rançongiciel : l’IT tombe, l’usine tient-elle ?',
    subtitle: 'Isoler, qualifier l’impact OT, décider de la production, restaurer, notifier',
    tag: 'Gestion de crise',
  },
  {
    id: 'iec104',
    emoji: '⚡',
    title: 'Industroyer2 : IEC 104 contre une sous-station',
    subtitle: 'Télécommande sans authentification, rejeu de l’attaque d’avril 2022, détection et défense',
    tag: 'Protocoles',
  },
  {
    id: 'vulns',
    emoji: '🩹',
    title: 'Priorisation de vulnérabilités',
    subtitle: '8 vulnérabilités, un contexte d’usine : corriger, compenser ou planifier ?',
    tag: 'Gestion des risques',
  },
] as const;
