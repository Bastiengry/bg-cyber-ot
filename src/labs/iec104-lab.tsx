import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Cartographier une sous-station IEC 104',
  'Comprendre la télécommande sans authentification',
  'Rejouer la logique d’Industroyer2 (avril 2022)',
  'Détecter des commandes illégitimes',
  'Durcir la chaîne de conduite et la reprise',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Reconnaissance de la sous-station',
    commandLines: [
      '> nmap -sT -p 2404 10.60.4.0/24',
      '[+] 10.60.4.21  2404/tcp open  iec-104',
      '> iec104-client 10.60.4.21 --interrogation',
      '[+] Adresse commune d’ASDU : 7',
      '[+] IOA 1201-1208 : disjoncteurs Q1-Q8 (double point, état FERMÉ)',
    ],
    brief:
      'Exercice de type red team sur la maquette d’une sous-station 110/20 kV. La RTU dialogue en IEC 60870-5-104 avec le centre de conduite. Par où commencer ?',
    choices: [
      {
        label: 'Repérer le port TCP 2404, puis lancer une interrogation générale pour lister l’adresse commune d’ASDU et les IOA',
        correct: true,
        feedback:
          'IEC 104 écoute sur 2404/tcp. L’interrogation générale (C_IC_NA_1) renvoie l’adresse commune de la station et les adresses d’objets d’information (IOA) : la carte des disjoncteurs.',
      },
      {
        label: 'Chercher le port 502 : toutes les sous-stations parlent Modbus',
        correct: false,
        feedback:
          'Modbus existe en poste électrique, mais la télé-conduite européenne s’appuie surtout sur IEC 60870-5-104 (2404/tcp) ou IEC 61850.',
      },
      {
        label: 'Envoyer des commandes d’ouverture au hasard pour voir ce qui réagit',
        correct: false,
        feedback:
          'Sur un réseau électrique, c’est un délestage à l’aveugle. Même un attaquant réel cartographie d’abord : Industroyer2 embarquait une configuration précise de chaque cible.',
      },
    ],
  },
  {
    title: 'Une télécommande sans authentification',
    commandLines: [
      '> iec104-client 10.60.4.21 --type 46 --ioa 1203 --select OFF',
      '[+] ACT_CON : sélection acceptée',
      '> iec104-client 10.60.4.21 --type 46 --ioa 1203 --execute OFF',
      '[+] ACT_CON / ACT_TERM — Q3 OUVERT (aucune authentification demandée)',
    ],
    brief:
      'Vous disposez de la carte des IOA. Que faut-il comprendre du protocole avant de l’exploiter ?',
    choices: [
      {
        label: 'Les commandes simples (C_SC_NA_1, type 45) et doubles (C_DC_NA_1, type 46) sont acceptées de tout maître connecté, sans authentification, en mode sélection puis exécution',
        correct: true,
        feedback:
          'IEC 104 de base ne vérifie pas l’identité de l’émetteur. La séquence sélection/exécution protège contre l’erreur de manipulation, pas contre un attaquant qui la rejoue.',
      },
      {
        label: 'IEC 104 chiffre nativement les commandes : il faut d’abord voler la clé TLS',
        correct: false,
        feedback:
          'Le protocole d’origine n’a ni chiffrement ni authentification. La sécurisation vient de l’IEC 62351, encore peu déployée.',
      },
      {
        label: 'Il faut un accès physique à la RTU pour commander un disjoncteur',
        correct: false,
        feedback:
          'Tout équipement capable d’ouvrir une session TCP sur 2404 peut émettre des commandes : la segmentation est la première barrière.',
      },
    ],
  },
  {
    title: 'Industroyer2 — la logique de l’attaque',
    commandLines: [
      '> # Reconstitution pédagogique (rapports ESET / CERT-UA, avril 2022)',
      '[!] config: 10.60.4.21:2404 ASDU=7 IOA=1201..1208 action=OFF',
      '[!] Boucle de commandes d’ouverture sur tous les IOA configurés',
      '[!] CaddyWiper planifié sur les postes Windows du site',
    ],
    brief:
      'En avril 2022, Sandworm a tenté de couper des sous-stations ukrainiennes avec Industroyer2. Quelle était la logique de l’outil ?',
    choices: [
      {
        label: 'Une configuration figée par cible (IP, ASDU, IOA) pour ouvrir les disjoncteurs, couplée à CaddyWiper pour retarder la reprise ; l’attaque a été déjouée par CERT-UA et ESET',
        correct: true,
        feedback:
          'Industroyer2 ne « découvrait » rien : tout était préparé, IOA par IOA. Le wiper visait les postes de conduite pour empêcher les opérateurs de refermer. Détectée à temps, l’attaque a été déjouée.',
      },
      {
        label: 'Un ver qui se propageait seul d’une sous-station à l’autre via Internet',
        correct: false,
        feedback:
          'Ce n’est pas un ver : c’est un outil déployé à la main, avec une configuration spécifique à chaque cible.',
      },
      {
        label: 'Un rançongiciel qui chiffrait le firmware des RTU',
        correct: false,
        feedback:
          'L’objectif était la coupure électrique (ouverture des disjoncteurs) et la destruction des postes Windows, pas une rançon.',
      },
    ],
  },
  {
    title: 'Détecter les commandes illégitimes',
    commandLines: [
      '> ot-ids# alerts --proto iec104',
      '[!] C_DC_NA_1 x8 en 2 s depuis 10.60.9.14 (maître non déclaré)',
      '[!] Commandes hors fenêtre de manœuvre planifiée',
    ],
    brief:
      'Côté défense, l’IDS OT voit tout le trafic 2404/tcp de la sous-station. Quelle règle a le plus de valeur ?',
    choices: [
      {
        label: 'Alerter sur toute commande émise par un maître non habituel, toute rafale de commandes et toute manœuvre hors procédure',
        correct: true,
        feedback:
          'Le trafic de conduite est très prévisible : liste des maîtres connus, volumes faibles, manœuvres planifiées. Une rafale d’ouvertures depuis une source inconnue est l’empreinte d’Industroyer.',
      },
      {
        label: 'Alerter sur chaque interrogation générale',
        correct: false,
        feedback:
          'L’interrogation générale est émise régulièrement par le centre de conduite : la signaler noie le SOC sous les faux positifs.',
      },
      {
        label: 'Se fier aux antivirus des postes de conduite',
        correct: false,
        feedback:
          'Les commandes réseau ne passent pas par l’antivirus, et CaddyWiper visait justement ces postes. Il faut une détection réseau dédiée.',
      },
    ],
  },
  {
    title: 'Durcir la chaîne de conduite',
    brief:
      'Le retour d’expérience doit déboucher sur un plan d’action pour les sous-stations du réseau.',
    choices: [
      {
        label: 'Liste blanche des maîtres et segmentation, IEC 62351 (authentification) là où c’est supporté, sauvegardes hors ligne et procédures de reprise manuelle exercées',
        correct: true,
        feedback:
          'Défense en profondeur : seuls les maîtres légitimes atteignent 2404/tcp, l’authentification protège les commandes, et l’exploitant sait refermer les disjoncteurs à la main si les postes sont détruits.',
      },
      {
        label: 'Changer le port 2404 pour un port non standard',
        correct: false,
        feedback:
          'De la sécurité par l’obscurité : un balayage le retrouve en quelques secondes et la configuration des maîtres se complique.',
      },
      {
        label: 'Couper toute télé-conduite et repasser en exploitation 100 % manuelle',
        correct: false,
        feedback:
          'Irréaliste pour un réseau électrique moderne. La télé-conduite se sécurise, elle ne se supprime pas ; le mode manuel reste un plan de secours.',
      },
    ],
  },
];

/** Atelier scénarisé « Industroyer2 : IEC 104 contre une sous-station » (moteur ChoiceLab). */
export default function Iec104Lab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="⚡"
      title="Industroyer2 : IEC 104 contre une sous-station"
      intro={
        'Scénario fondé sur Industroyer2, l’outil de Sandworm visant des sous-stations électriques ukrainiennes en avril 2022, attaque déjouée par CERT-UA et ESET.\n\n' +
        'Sur une maquette de sous-station, vous cartographiez la RTU IEC 60870-5-104, comprenez la télécommande non authentifiée, rejouez la logique de l’attaque, puis construisez la détection et la défense.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : IEC 104 (2404/tcp) exécute toute commande d’un maître connecté, sans authentification. Industroyer2 combinait une configuration figée de chaque cible et un wiper pour empêcher la reprise. Défense : liste blanche des maîtres et segmentation, détection des commandes hors procédure, IEC 62351 quand c’est possible, et reprise manuelle exercée."
      onCompleted={onCompleted}
    />
  );
}
