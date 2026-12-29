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
  {
    id: 'kepserver',
    emoji: '🗝️',
    title: 'OPC UA : certificat ou mot de passe ?',
    subtitle: 'Trouvez quel verrou agit, avec KEPServerEX comme exemple',
    tag: 'Protocoles',
  },
  {
    id: 'trames',
    emoji: '🔬',
    title: 'Analyse de trames',
    subtitle: '10 trames Modbus, S7, GOOSE, IEC 104 et CIP à décoder octet par octet',
    tag: 'Analyse réseau',
  },
  {
    id: 'telemaintenance',
    emoji: '🛰️',
    title: 'Télémaintenance sous contrôle',
    subtitle: 'Recenser, fermer, concevoir, encadrer puis réagir à une session anormale',
    tag: 'Accès distants',
  },
  {
    id: 'risque',
    emoji: '⚖️',
    title: 'Analyse de risque d’une usine d’eau',
    subtitle: 'Événement redouté, classe ANSSI, scénario EBIOS RM, traitement et risque résiduel',
    tag: 'Gestion des risques',
  },
  {
    id: 'batiment',
    emoji: '🏥',
    title: 'Clinique connectée : BACnet et MQTT',
    subtitle: 'Priorités BACnet, broker anonyme, droits par sujet et alarme indépendante',
    tag: 'GTB et IIoT',
  },
  {
    id: 'forensique',
    emoji: '🔎',
    title: 'Enquête : qui a modifié PLC-04 ?',
    subtitle: 'Préserver, prélever, comparer, aligner les horloges et conclure',
    tag: 'Investigation',
  },
  {
    id: 'detection',
    emoji: '📡',
    title: 'Analyste SOC OT',
    subtitle: '8 situations : placer une sonde, corriger une règle, qualifier une alerte',
    tag: 'Analyse SOC',
  },
  {
    id: 'audit',
    emoji: '🧭',
    title: 'Auditer une verrerie sans rien casser',
    subtitle: 'Autorisation, observation, test sûr, preuve sur maquette et restitution',
    tag: 'Audit',
  },
  {
    id: 'entretien',
    emoji: '💼',
    title: 'Simulation d’entretien',
    subtitle: '10 questions de recruteur : choisissez la réponse professionnelle',
    tag: 'Carrière',
  },
  {
    id: 'dmz',
    emoji: '🚧',
    title: 'Gardien de la DMZ',
    subtitle: '8 demandes de flux : relayer, refuser, corriger ou couper ?',
    tag: 'Architecture',
  },
  {
    id: 'opcua-dmz',
    emoji: '🧱',
    title: 'Un serveur OPC UA en DMZ',
    subtitle: 'Placer serveurs et pare-feux, choisir le sens des connexions, écrire les règles',
    tag: 'Architecture',
  },
  {
    id: 'auditeur62443',
    emoji: '📐',
    title: 'Auditeur IEC 62443',
    subtitle: '8 constats : vecteurs de SL, maturité, correctifs, certificats',
    tag: 'Certification',
  },
  {
    id: 'domaine-ot',
    emoji: '🖥️',
    title: 'Reprendre la main sur un domaine Windows OT',
    subtitle: 'Séparer, durcir, déployer une GPO et dépanner Kerberos sans arrêter la conduite',
    tag: 'Durcissement',
  },
] as const;
