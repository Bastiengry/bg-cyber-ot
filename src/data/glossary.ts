/** Terme du glossaire ; `term` commence par le sigle quand il y en a un. */
export type GlossaryEntry = { term: string; definition: string };

const ENTRIES: [term: string, definition: string][] = [
  ['ACL', 'Liste de règles de filtrage appliquée par un routeur ou un commutateur.'],
  ['Air gap', 'Absence de connexion réseau entre deux environnements. Clés USB et portables de maintenance la contournent souvent.'],
  ['ANSSI', 'Agence nationale de la sécurité des systèmes d’information, autorité française de cybersécurité.'],
  ['APN privé', 'Point d’accès cellulaire réservé à une organisation, sans exposition directe à Internet.'],
  ['ATT&CK for ICS', 'Base du MITRE décrivant les tactiques et techniques d’attaque contre les systèmes industriels.'],
  ['BACnet', 'Protocole de gestion technique du bâtiment, sur UDP 47808 en version IP.'],
  ['Baseline', 'Référence du comportement ou de la configuration normale, à laquelle on compare l’observé.'],
  ['Bastion', 'Serveur de rebond qui contrôle, authentifie et enregistre les accès d’administration.'],
  ['BPCS', 'Système de conduite du procédé, distinct du système de sécurité (SIS).'],
  ['CCE', 'Consequence-driven Cyber-informed Engineering : partir des conséquences inacceptables pour concevoir des protections, si possible physiques.'],
  ['CERT-FR', 'Centre gouvernemental français de veille, d’alerte et de réponse aux attaques informatiques.'],
  ['CIP', 'Common Industrial Protocol, modèle d’objets et de services transporté notamment par EtherNet/IP.'],
  ['Conduit', 'Dans l’IEC 62443, ensemble de communications entre zones, soumis à des exigences de sécurité.'],
  ['COTP', 'Couche de transport ISO utilisée sur TCP 102, sous S7comm et MMS.'],
  ['CRA', 'Cyber Resilience Act, règlement européen sur la cybersécurité des produits comportant des éléments numériques.'],
  ['CVE', 'Identifiant public d’une vulnérabilité.'],
  ['CVSS', 'Score de gravité technique d’une vulnérabilité, de 0 à 10. Il ignore le contexte du procédé.'],
  ['CyberPHA', 'Analyse de risque cyber fondée sur les méthodes de sûreté comme le HAZOP.'],
  ['DCS', 'Système numérique de contrôle-commande réparti, courant en chimie et en énergie.'],
  ['Diode de données', 'Équipement qui n’autorise physiquement la circulation que dans un sens.'],
  ['DMZ industrielle', 'Zone tampon entre IT et OT où s’arrêtent les échanges ; aucun flux ne la traverse directement.'],
  ['DNP3', 'Protocole de télégestion de l’électricité et de l’eau, sur TCP 20000.'],
  ['EBIOS RM', 'Méthode française d’appréciation et de traitement des risques, en cinq ateliers, publiée par l’ANSSI.'],
  ['EDR', 'Outil de détection et de réponse installé sur les postes et serveurs.'],
  ['EtherNet/IP', 'Protocole industriel transportant CIP, sur TCP 44818 et UDP 2222.'],
  ['EtherType', 'Champ de la trame Ethernet qui identifie le protocole transporté.'],
  ['Événement redouté', 'Dans EBIOS RM, atteinte à une valeur métier dont on évalue la gravité.'],
  ['FAT', 'Recette en usine, réalisée chez le fournisseur avant livraison.'],
  ['FR1-FR7', 'Les sept exigences fondamentales de l’IEC 62443.'],
  ['GOOSE', 'Message rapide de l’IEC 61850 entre équipements de poste, directement sur Ethernet (0x88B8).'],
  ['GTB / GTC', 'Gestion technique du bâtiment ou centralisée : chauffage, ventilation, éclairage, accès.'],
  ['HAZOP', 'Étude systématique des dérives d’un procédé et de leurs conséquences.'],
  ['Historien', 'Base de données qui enregistre les mesures du procédé dans le temps.'],
  ['ICS', 'Industrial Control System : terme général pour les systèmes de contrôle industriels.'],
  ['IDS', 'Système de détection d’intrusion ; il alerte sans bloquer.'],
  ['IEC 60870-5-104', 'Protocole européen de téléconduite sur TCP 2404.'],
  ['IEC 61131-3', 'Norme des langages de programmation d’automates.'],
  ['IEC 61511', 'Norme de sûreté fonctionnelle des industries de procédé.'],
  ['IEC 61850', 'Norme de communication et de modélisation des postes électriques.'],
  ['IEC 62351', 'Norme de sécurisation des protocoles de l’énergie.'],
  ['IEC 62443', 'Série de normes de cybersécurité des systèmes d’automatisation industrielle.'],
  ['IED', 'Équipement électronique intelligent d’un poste électrique, comme un relais de protection.'],
  ['IHM', 'Interface homme-machine : écran de conduite local ou poste opérateur (HMI en anglais).'],
  ['IIoT', 'Objets connectés industriels, souvent reliés à une plateforme cloud.'],
  ['IOA', 'Adresse d’objet d’information en IEC 104 : une mesure, un état ou une commande.'],
  ['LOPA', 'Analyse des couches de protection, utilisée pour déterminer le SIL nécessaire.'],
  ['MBAP', 'En-tête de 7 octets d’une trame Modbus/TCP.'],
  ['MFA', 'Authentification à plusieurs facteurs.'],
  ['MMS', 'Protocole client/serveur de l’IEC 61850, sur TCP 102.'],
  ['Modbus', 'Protocole industriel sans authentification, sur TCP 502 en version IP.'],
  ['MQTT', 'Protocole de publication/abonnement de l’IIoT, sur TCP 1883 ou 8883 avec TLS.'],
  ['NIS2', 'Directive européenne imposant des mesures de cybersécurité aux entités essentielles et importantes.'],
  ['OIV', 'Opérateur d’importance vitale, soumis en France à des obligations renforcées.'],
  ['OPC UA', 'Standard d’échange industriel avec modèle de données et sécurité intégrée, sur TCP 4840.'],
  ['OT', 'Operational Technology : systèmes qui surveillent ou commandent un procédé physique.'],
  ['PASSI', 'Qualification ANSSI des prestataires d’audit de la sécurité.'],
  ['PCA / PRA', 'Plan de continuité et plan de reprise d’activité.'],
  ['PDIS', 'Qualification ANSSI des prestataires de détection.'],
  ['PLC / API', 'Automate programmable industriel.'],
  ['PRIS', 'Qualification ANSSI des prestataires de réponse à incident.'],
  ['PROFINET', 'Protocole Ethernet industriel, très répandu avec les équipements Siemens.'],
  ['PRP / HSR', 'Protocoles de redondance réseau sans perte de trame.'],
  ['PTP', 'Protocole de synchronisation horaire précise.'],
  ['Purdue', 'Modèle d’architecture en niveaux, du procédé (0) à l’entreprise (4-5).'],
  ['Reverse Connect', 'Mode OPC UA où le serveur ouvre la connexion TCP vers le client, ce qui évite un port entrant côté serveur.'],
  ['RTU', 'Unité terminale distante : équipement de télégestion d’un site isolé.'],
  ['Rupture de flux', 'Principe de la DMZ : la connexion s’arrête sur un relais, puis une autre repart ; rien ne traverse directement.'],
  ['SAT', 'Recette sur site, après installation.'],
  ['SBOM', 'Inventaire des composants logiciels d’un produit.'],
  ['SCADA', 'Système de supervision et d’acquisition de données.'],
  ['SCD', 'Fichier de description complète d’un poste IEC 61850.'],
  ['SIF', 'Fonction instrumentée de sécurité : capteur, logique, actionneur.'],
  ['SIL', 'Niveau d’intégrité de sécurité d’une fonction de sécurité, de 1 à 4.'],
  ['SIS', 'Système instrumenté de sécurité qui amène le procédé dans un état sûr.'],
  ['SL', 'Security Level de l’IEC 62443, de 1 à 4 ; SL-T visé, SL-C possible, SL-A atteint.'],
  ['SOC', 'Centre opérationnel de sécurité : il surveille, qualifie et escalade.'],
  ['SPAN', 'Port miroir d’un commutateur, utilisé pour la capture.'],
  ['SuC', 'Système considéré : périmètre d’une analyse IEC 62443-3-2.'],
  ['TAP', 'Boîtier qui copie passivement le trafic d’un lien.'],
  ['TPKT', 'En-tête de 4 octets, premier élément d’un message S7comm sur TCP 102.'],
  ['VLAN', 'Réseau local virtuel, identifié par une étiquette 802.1Q.'],
  ['Watchdog', 'Chien de garde : surveille la durée du cycle ou la présence d’une communication.'],
  ['Wiper', 'Maliciel qui détruit des données sans demander de rançon.'],
  ['AD', 'Active Directory : annuaire Windows qui centralise comptes, machines et stratégies d’un domaine.'],
  ['CSMS', 'Système de gestion de la cybersécurité, vocabulaire de l’IEC 62443-2-1 dans son édition de 2010.'],
  ['gMSA', 'Compte de service Windows géré : le domaine choisit et renouvelle un mot de passe long.'],
  ['GPO', 'Stratégie de groupe : réglages Windows appliqués à un ensemble de machines ou d’utilisateurs du domaine.'],
  ['HART', 'Dialogue numérique superposé au signal 4-20 mA, sans authentification dans sa version filaire.'],
  ['ISA100.11a', 'Norme radio d’instrumentation (IEC 62734) à 2,4 GHz, bâtie sur IPv6.'],
  ['ISASecure', 'Programme de certification de produits, de systèmes et de pratiques selon l’ISA/IEC 62443.'],
  ['ISMS', 'Système de management de la sécurité de l’information, au sens de l’ISO/IEC 27001.'],
  ['Kerberos', 'Protocole d’authentification par tickets d’un domaine Windows, sensible aux écarts d’horloge.'],
  ['LAPS', 'Outil Microsoft qui donne à chaque machine un mot de passe administrateur local unique.'],
  ['LDAP', 'Protocole d’interrogation d’un annuaire, sur le port 389, ou 636 avec TLS (LDAPS).'],
  ['ML', 'Niveau de maturité d’un processus dans l’IEC 62443, de 1 (initial) à 4 (en amélioration).'],
  ['RE', 'Amélioration d’une exigence système de l’IEC 62443-3-3, demandée pour un SL plus élevé.'],
  ['SPE', 'Élément du programme de sécurité de l’IEC 62443-2-1:2024 ; il y en a huit.'],
  ['SR', 'Exigence système de l’IEC 62443-3-3 ; il y en a 51, réparties entre les sept FR.'],
  ['WirelessHART', 'Norme radio d’instrumentation (IEC 62591) : maillage à 2,4 GHz, chiffré en AES-128.'],
  ['Zone', 'Dans l’IEC 62443, groupe d’actifs partageant les mêmes exigences de sécurité.'],
];

/** Glossaire, trié par ordre alphabétique français. */
export const GLOSSARY: readonly GlossaryEntry[] = ENTRIES.map(([term, definition]) => ({ term, definition })).sort((a, b) =>
  a.term.localeCompare(b.term, 'fr'),
);

/** Minuscules sans accents : « Événement » est trouvé par « evenement ». */
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Termes contenant la recherche ; ceux dont le nom correspond passent en premier. */
export function searchGlossary(query: string): readonly GlossaryEntry[] {
  const q = normalize(query);
  if (!q) return GLOSSARY;
  const inTerm = GLOSSARY.filter((e) => normalize(e.term).includes(q));
  const inDefinition = GLOSSARY.filter((e) => !inTerm.includes(e) && normalize(e.definition).includes(q));
  return [...inTerm, ...inDefinition];
}
