import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

const OBJECTIVES = [
  'Cartographier un automate S7 exposé',
  'Rejouer une lecture sans authentification',
  'Comprendre l’arrêt CPU non authentifié',
  'Appliquer les protections côté automate Siemens',
  'Filtrer S7comm au pare-feu (ACL)',
];

const PHASES: LabPhase[] = [
  {
    title: 'Découverte de l’automate',
    commandLines: [
      '$ nmap -sV -p 102 10.70.1.0/24',
      '[+] 10.70.1.11 : port 102/tcp ouvert — Siemens S7-1500',
      '$ python3 -c "from snap7 import client"',
      '$ python3 -c "c=client.Client(); c.connect(\'10.70.1.11\',0,2); print(c.get_cpu_state())"',
      '[+] État CPU : RUN',
    ],
    brief:
      'Vous êtes auditeur cyber sur un site industriel équipé d’automates Siemens. Le scan réseau révèle un S7-1500 accessible depuis le VLAN de maintenance. À quoi correspond le port 102/TCP ?',
    choices: [
      {
        label: 'C’est le port du protocole S7comm (et s7comm-plus) : communication d’ingénierie et de supervision des automates Siemens — lecture/écriture de données, téléchargement de programmes, arrêt du CPU',
        correct: true,
        feedback:
          'Exact. Le port 102 porte ISO-on-TCP, COTP puis S7comm. Selon le niveau de protection de l’automate, il peut permettre de lire des données, télécharger des blocs… voire arrêter le CPU. C’est le service le plus sensible d’un automate Siemens.',
      },
      {
        label: 'C’est le port d’administration web des automates Siemens',
        correct: false,
        feedback:
          'L’interface web d’un S7-1500 est en HTTPS sur le port 443. Le port 102 est bien antérieur au web : c’est le protocole S7 historique, utilisé par STEP 7/TIA Portal et les superviseurs.',
      },
      {
        label: 'C’est un port Modbus : le site mélange les automates',
        correct: false,
        feedback:
          'Modbus/TCP utilise le port 502. Le 102 est la signature des équipements Siemens S7 — un bon réflexe d’auditeur : port 102 ouvert depuis un réseau non ingénierie = point à traiter immédiatement.',
      },
    ],
  },
  {
    title: 'Lecture sans authentification',
    commandLines: [
      '> # Lecture d’une DB sans aucun identifiant',
      '$ snap7 read --host 10.70.1.11 --block DB100.DBD0',
      '[+] DB100.DBD0 (REAL) = 73.85',
      '[+] DB100.DBD4 (REAL) = 1.02',
      '> # Lecture des informations système (SZL)',
      '[+] S7-1500, firmware V2.9, protection : niveau 1',
    ],
    brief:
      'Sans compte ni mot de passe, vous lisez les variables de process et les informations système. Le rapport indique « protection niveau 1 ». Que signifie ce niveau pour un S7-1500 ?',
    choices: [
      {
        label: 'Niveau 1 = aucune protection : lecture et écriture complètes sans identifiants, c’est le réglage par défaut à la livraison',
        correct: true,
        feedback:
          'Exact. Le niveau 1 est celui d’un automate fraîchement mis en service si personne n’a configuré la protection : accès complet sans authentification. C’est l’équivalent OT d’un serveur sans mot de passe — et on en rencontre encore partout.',
      },
      {
        label: 'Niveau 1 = lecture seule, l’écriture exige des identifiants',
        correct: false,
        feedback:
          'Non : au niveau 1, même l’écriture et les fonctions d’ingénierie sont ouvertes. Les niveaux 2 à 4 introduisent progressivement protection par mot de passe, intégrité et protection contre la copie.',
      },
      {
        label: 'Niveau 1 concerne seulement la clé physique, pas l’accès réseau',
        correct: false,
        feedback:
          'La clé physique (Run/Program/Remote) est un autre mécanisme. Le niveau de protection est un réglage logiciel du projet : le niveau 1 laisse l’accès réseau ouvert, quelle que soit la position de la clé.',
      },
    ],
  },
  {
    title: 'Arrêt du CPU — la démonstration qui fait réagir',
    commandLines: [
      '> # Démo en environnement de test : STOP CPU non authentifié',
      '$ python3 - <<\'PYEOF\'',
      'from snap7 import client',
      'c = client.Client()',
      'c.connect("10.70.1.11", 0, 2)',
      'c.set_cpu_state("STOP")   # s7comm-plus : commande d’arrêt',
      'print(c.get_cpu_state())',
      'PYEOF',
      '[!] État CPU : STOP — la ligne s’est arrêtée net',
    ],
    brief:
      'En environnement de test, vous envoyez la commande d’arrêt au S7-1500. Sans identifiants, le CPU passe en STOP et la ligne s’arrête. Pourquoi ce scénario est-il réaliste — et pourquoi est-il resté possible des années ?',
    choices: [
      {
        label: 'Le protocole S7comm n’embarque pas d’authentification : la sécurité dépend du niveau de protection configuré côté automate, et beaucoup de parcs sont restés au niveau 1 ou sans restriction PUT/GET',
        correct: true,
        feedback:
          'Exactement. Historiquement, S7comm ne chiffre ni n’authentifie : tout repose sur la configuration de l’automate (niveau de protection, restriction des fonctions de communication). Les arrêts non authentifiés (Plcscan, PIPEDREAM/Incontroller ont démontré le concept) restent réels sur les parcs mal configurés.',
      },
      {
        label: 'Parce que le mot de passe par défaut « siemens » est présent sur les automates neufs',
        correct: false,
        feedback:
          'Il n’y a pas de mot de passe par défaut à deviner ici : au niveau 1, aucune authentification n’est demandée du tout. C’est encore plus brutal qu’un mot de passe par défaut.',
      },
      {
        label: 'Parce que l’attaquant a exploité une faille zero-day dans le firmware',
        correct: false,
        feedback:
          'Aucune faille exploitée : la commande STOP est une fonction légitime du protocole, accessible à toute session autorisée par la configuration. C’est un problème de durcissement et d’architecture, pas de bug.',
      },
    ],
  },
  {
    title: 'Les protections côté automate',
    commandLines: [
      '> # Dans TIA Portal — Propriétés CPU > Protection et sécurité',
      '[+] Niveau de protection : « Accès complet » → à remplacer',
      '[+] Cocher « Intégrité de la connexion » et authentification',
      '[+] Communication : restreindre l’accès PUT/GET aux partenaires connus',
      '[+] Clé physique : RUN en exploitation, PROGRAM réservé à l’ingénierie',
    ],
    brief:
      'Le site veut corriger. Quelles mesures, dans TIA Portal, empêchent concrètement l’arrêt et la reprogrammation non authentifiés ?',
    choices: [
      {
        label: 'Passer le niveau de protection à un niveau exigeant une authentification, activer l’intégrité de connexion, restreindre l’accès PUT/GET aux partenaires connus et garder la clé en RUN hors fenêtre d’ingénierie',
        correct: true,
        feedback:
          'C’est le paquet Siemens attendu. Avec intégrité + authentification, un client non légitime ne peut plus commander l’automate ; la clé en RUN bloque la reprogrammation physique ; PUT/GET restreint supprime le canal hérité le plus ouvert.',
      },
      {
        label: 'Renommer les DB et changer les numéros de blocs : l’attaquant ne trouvera plus rien',
        correct: false,
        feedback:
          'La lecture des SZL et l’énumération (GetBlockList) révèlent la structure du projet en quelques requêtes. L’obscurcissement n’est pas un contrôle de sécurité.',
      },
      {
        label: 'Éteindre le port web intégré : c’est lui qui permet l’arrêt du CPU',
        correct: false,
        feedback:
          'L’arrêt est passé par S7comm/s7comm-plus sur le port 102, pas par le web. Désactiver le web inutile est une bonne hygiène, mais ne règle pas le canal d’ingénierie.',
      },
    ],
  },
  {
    title: 'Le filtrage réseau côté pare-feu',
    commandLines: [
      '> # Cisco IOS — zone industrielle, VLAN 70 (automates)',
      'ip access-list extended ACL-OT-70-IN',
      ' permit tcp host 10.70.10.5 10.70.1.0 0.0.0.255 eq 102   ! poste ingenierie uniquement',
      ' deny   tcp any 10.70.1.0 0.0.0.255 eq 102 log',
      ' permit udp any 10.70.1.0 0.0.0.255 eq 44818             ! EtherNet/IP si requis',
      '!',
      'interface Vlan70',
      ' ip access-group ACL-OT-70-IN in',
    ],
    brief:
      'En complément du durcissement des automates, quelle règle de pare-feu structure la défense ?',
    choices: [
      {
        label: 'N’autoriser le port 102 que depuis le poste (ou serveur) d’ingénierie déclaré, refuser tous les autres flux vers les automates, et journaliser les refus',
        correct: true,
        feedback:
          'C’est la règle d’or : le canal d’ingénierie reste réservé à l’ingénierie, nominativement, et chaque tentative refusée est une alerte. Combinée au niveau de protection de l’automate, elle met fin aux arrêts non authentifiés.',
      },
      {
        label: 'Limiter le débit (rate-limit) du port 102 pour ralentir les attaques',
        correct: false,
        feedback:
          'Un rate-limit ralentit mais n’arrête rien : une seule commande STOP suffit. Le contrôle d’accès source est le bon outil, pas la limitation de bande passante.',
      },
      {
        label: 'Ouvrir le 102 à tout le VLAN de maintenance : les techniciens en ont besoin',
        correct: false,
        feedback:
          'C’est exactement l’écart qui permet l’attaque rejouée ici : le poste compromis dans le VLAN de maintenance atteint directement les automates. Un seul hôte d’ingénierie déclaré, tout le reste refusé et journalisé.',
      },
    ],
  },
];

/** Atelier scénarisé « S7comm : STOP sans mot de passe » (moteur ChoiceLab). */
export default function S7CommLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="⚙️"
      title="S7comm : STOP sans mot de passe"
      intro="Un automate Siemens S7-1500, un port 102 ouvert, zéro identifiant. Vous rejouez l’attaque la plus simple — et la plus dévastatrice — du monde Siemens : l’arrêt du CPU sans authentification. Puis vous fermez les portes."
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="S7comm n’authentifie rien par lui-même : tout repose sur le niveau de protection de l’automate et l’architecture réseau. Protection configurée, PUT/GET restreints, clé en RUN et port 102 réservé à l’ingénierie : quatre réglages qui transforment une démonstration d’auditeur en non-événement."
      onCompleted={onCompleted}
    />
  );
}
