import { EXTRA_QUESTIONS } from './quizzes-extra';

/**
 * Question de quiz. `moduleId` la rattache à un module de COURSE_MODULES et
 * `answerIndex` désigne la bonne option dans `options`.
 */
export type QuizQuestion = {
  id: string;
  moduleId: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

const CORE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-fond-1',
    moduleId: 'fondamentaux-ot',
    prompt: 'En environnement OT, quel est l’ordre habituel de priorisation de la triade de sécurité ?',
    options: [
      'Confidentialité, Intégrité, Disponibilité',
      'Disponibilité/Sûreté, Intégrité, Confidentialité',
      'Intégrité, Confidentialité, Disponibilité',
      'Les trois sont équivalents et sans ordre',
    ],
    answerIndex: 1,
    explanation:
      'L’OT protège un procédé physique : la disponibilité et la sûreté passent avant tout, vient ensuite l’intégrité des commandes, puis la confidentialité.',
  },
  {
    id: 'q-fond-2',
    moduleId: 'fondamentaux-ot',
    prompt: 'Où se situe le serveur d’ingénierie dans le modèle de Purdue, et pourquoi est-il critique ?',
    options: [
      'Niveau 0 : il interroge les capteurs directement',
      'Niveau 1 : il alimente les automates en mesures',
      'Niveau 2/3 : il déploie les programmes vers les automates',
      'Niveaux 4/5 : il réplique les données vers l’ERP',
    ],
    answerIndex: 2,
    explanation:
      'Le serveur d’ingénierie déploie les projets automates (niveau 2/3) : le compromettre permet de reprogrammer les PLC, comme l’a fait Stuxnet.',
  },
  {
    id: 'q-fond-3',
    moduleId: 'fondamentaux-ot',
    prompt: 'Pourquoi refuse-t-on souvent de déployer un filtrage applicatif lourd entre un capteur et son automate ?',
    options: [
      'Les capteurs ne supportent pas le chiffrement',
      'La boucle de régulation est temps réel et peu tolérante à la latence',
      'Le coût des licences serait trop élevé',
      'Le pare-feu empêcherait le polling de l’historian',
    ],
    answerIndex: 1,
    explanation:
      'Les boucles de régulation exigent une latence contrôlée et déterministe : on filtre les flux inter-zones, pas chaque point de mesure.',
  },
  {
    id: 'q-fond-4',
    moduleId: 'fondamentaux-ot',
    prompt: 'Qu’est-ce que la leçon de TRITON concernant les systèmes de sécurité (SIS) ?',
    options: [
      'Les SIS sont trop isolés pour être attaqués',
      'Un attaquant peut viser les contrôleurs de sécurité eux-mêmes pour désactiver la dernière ligne de défense',
      'Les SIS doivent être remplacés par des protections purement physiques',
      'La certification SIL garantit une protection contre les attaques cyber',
    ],
    answerIndex: 1,
    explanation:
      'TRITON a rendu des contrôleurs de sécurité indisponibles pour ouvrir la voie à un sabotage du procédé : la safety est une cible cyber.',
  },
  {
    id: 'q-fond-5',
    moduleId: 'fondamentaux-ot',
    prompt: 'Un équipement OT a 20 ans et n’est plus supporté par son fabricant. Quelle posture est correcte ?',
    options: [
      'Le retirer immédiatement du service, quel qu’en soit le coût',
      'Le laisser sans mesure, l’air gap suffit',
      'Risque documenté + compensations : filtrage strict, isolation réseau, surveillance dédiée',
      'Lancer un scan agressif tous les mois pour détecter les intrusions',
    ],
    answerIndex: 2,
    explanation:
      'Quand le correctif est impossible, on documente le risque et on déploie des compensations (isolement, filtrage, détection) plutôt que l’immobilisme ou une décision irréaliste.',
  },
  {
    id: 'q-proto-1',
    moduleId: 'protocoles-industriels',
    prompt: 'Quel code fonction Modbus vous alerterait immédiatement en analyse réseau ?',
    options: ['FC3 (lecture de registres)', 'FC1 (lecture de bobines)', 'FC6 (écriture d’un registre)', 'Aucun, Modbus est en lecture seule'],
    answerIndex: 2,
    explanation:
      'FC5/FC6/FC15/FC16 sont des écritures : il est normal de les surveiller en priorité car une écriture suffit à agir sur le procédé.',
  },
  {
    id: 'q-proto-2',
    moduleId: 'protocoles-industriels',
    prompt: 'Sur quel port TCP porte Modbus/TCP ?',
    options: ['102', '44818', '20000', '502'],
    answerIndex: 3,
    explanation:
      'Modbus/TCP = 502. Le port 102 est S7comm, 44818 EtherNet/IP, 20000 DNP3/TCP.',
  },
  {
    id: 'q-proto-3',
    moduleId: 'protocoles-industriels',
    prompt: 'Pourquoi Industroyer a-t-il été qualifié de « cadre réutilisable », contrairement à Stuxnet ?',
    options: [
      'Il était écrit en un langage aisément modifiable',
      'Il implémentait des protocoles standards et s’adaptait à une nouvelle cible par simple configuration',
      'Il était distribué en open source par son auteur',
      'Il opérait depuis le cloud, sans infrastructure sur site',
    ],
    answerIndex: 1,
    explanation:
      'Industroyer implémente nativement IEC 101/104, 61850 et OPC DA : changer les adresses suffit à viser une autre sous-station.',
  },
  {
    id: 'q-proto-4',
    moduleId: 'protocoles-industriels',
    prompt: 'Quelle affirmation sur S7comm est correcte ?',
    options: [
      'C’est un protocole uniquement de lecture, sans écriture',
      'Il permet notamment le téléchargement de programmes vers les automates',
      'Il est nativement chiffré de bout en bout',
      'Il opère exclusivement en série sur RS-485',
    ],
    answerIndex: 1,
    explanation:
      'S7comm (port 102) transporte aussi le rechargement de blocs et de programmes : c’est ce qui en fait une cible de choix.',
  },
  {
    id: 'q-proto-5',
    moduleId: 'protocoles-industriels',
    prompt: 'Un flux OPC UA relie l’historien à un data lake cloud. Quelle est la première action attendue ?',
    options: [
      'Interdire tout flux OPC UA par principe',
      'Documenter le flux (usage, certificats, ports) et le filtrer explicitement à la DMZ',
      'Le chiffrer et ne rien documenter, le chiffrement suffit',
      'Le faire passer par un VPN grand public pour simplifier la supervision',
    ],
    answerIndex: 1,
    explanation:
      'Tout flux OT → extérieur doit être explicité et contrôlé : usage métier, chemins, certificats, filtrage à la DMZ industrielle.',
  },
  {
    id: 'q-attaque-1',
    moduleId: 'attaques-marquantes',
    prompt: 'Comment Stuxnet est-il entré dans un réseau supposément isolé (air gap) ?',
    options: [
      'Par une compromission initiée depuis la messagerie de l’IT',
      'Par clé USB, via le canal de maintenance et d’ingénierie',
      'Par une attaque des systèmes de refroidissement',
      'Par une compromission initiée depuis Internet',
    ],
    answerIndex: 1,
    explanation:
      'L’air gap n’a pas sauté par magie : l’agent est entré par le canal physique de maintenance (clé USB, projet d’ingénierie infecté).',
  },
  {
    id: 'q-attaque-2',
    moduleId: 'attaques-marquantes',
    prompt: 'Quelle signature traduit le « mimicry » de Stuxnet côté supervision ?',
    options: [
      'Des journaux effacés intégralement',
      'Des mesures affichées normales alors que le procédé dérape réellement',
      'Un pic d’écritures dans les registres de consigne',
      'La disparition des postes IHM',
    ],
    answerIndex: 1,
    explanation:
      'L’attaquant servait de fausses valeurs d’entrée aux opérateurs : c’est la marque d’un sabotage visant à rester invisible.',
  },
  {
    id: 'q-attaque-3',
    moduleId: 'attaques-marquantes',
    prompt: 'Quelle est la chaîne d’attaque type des incidents ukrainiens (2015-2016) ?',
    options: [
      'Scan Internet → exploitation d’un PLC directement',
      'Phishing → vol de credentials → VPN distant compromis → traversée de la DMZ → commandes industrielles',
      'Malware USB → escalade intérieure → sabotage',
      'Attaque physique sur les relais de protection',
    ],
    answerIndex: 1,
    explanation:
      'La chaîne part de l’humain (phishing), vole des accès distants, traverse la DMZ puis envoie les commandes industrielles : chaque maillon était corrigeable.',
  },
  {
    id: 'q-attaque-4',
    moduleId: 'attaques-marquantes',
    prompt: 'À Oldsmar (2021), quelles conditions ont permis l’incident (pas de dommage subi) ?',
    options: [
      'Un ransomware a chiffré la supervision',
      'Accès distant mal sécurisé et réglage modifié sans double validation',
      'Un opérateur interne a saturé les historiques',
      'Une panne électrique a fait dérailler les consignes',
    ],
    answerIndex: 1,
    explanation:
      'Mots de passe partagés, accès distant exposé, absence de règle des quatre yeux : la base des recommandations industrielles sur les accès distants.',
  },
  {
    id: 'q-attaque-5',
    moduleId: 'attaques-marquantes',
    prompt: 'Quelle mesure est la plus directement liée à la leçon de TRITON ?',
    options: [
      'Surveiller les modifications de configurations des contrôleurs de sécurité (SIS)',
      'Chiffrer les bases d’historian',
      'Interdire les clés USB dans l’IT bureautique',
      'Filtrer le port 44818 depuis Internet',
    ],
    answerIndex: 0,
    explanation:
      'TRITON a visé les SIS : toute modification de configuration ou de programme qui touche la sécurité fonctionnelle est une alerte critique.',
  },
  {
    id: 'q-archi-1',
    moduleId: 'architecture-securisee',
    prompt: 'Où se situe la DMZ industrielle dans le modèle de Purdue ?',
    options: ['Entre les niveaux 0 et 1', 'Entre les niveaux 2 et 3', 'Entre le niveau 3 et l’IT (niveaux 4/5), dite zone 3.5', 'Hors du site, c’est une zone publique'],
    answerIndex: 2,
    explanation:
      'La DMZ industrielle (3.5) est la zone tampon entre l’exploitation OT (niveau 3) et le monde IT (4/5).',
  },
  {
    id: 'q-archi-2',
    moduleId: 'architecture-securisee',
    prompt: 'Quels services héberge typiquement une DMZ industrielle ?',
    options: [
      'Les IHM de conduite et les postes opérateurs',
      'Miroirs de mises à jour, broker d’échange de fichiers, jump host d’accès distant, réplication unidirectionnelle',
      'Les automates d’appoint et de secours',
      'Le serveur ERP et la messagerie',
    ],
    answerIndex: 1,
    explanation:
      'La DMZ industrielle regroupe les services d’échange entre IT et OT. Les IHM restent au niveau 2, l’ERP reste dans l’IT.',
  },
  {
    id: 'q-archi-3',
    moduleId: 'architecture-securisee',
    prompt: 'Qu’appelle-t-on une « diode de données » ?',
    options: [
      'Un pare-feu applicatif au travers d’un filtre étatique',
      'Un dispositif d’export strictement unidirectionnel, sans chemin de retour',
      'Un VPN haut de gamme avec certificats',
      'Un IDS dédié au niveau 0',
    ],
    answerIndex: 1,
    explanation:
      'La diode assure un transfert à sens unique sur le plan physique : impossibilité théorique d’aller dans l’autre sens.',
  },
  {
    id: 'q-archi-4',
    moduleId: 'architecture-securisee',
    prompt: 'Pourquoi un IDS bureautique classique a-t-il du mal sur le trafic de niveau 1 ?',
    options: [
      'Il ne décrypte pas TLS',
      'Le trafic protocole industriel est déterministe et mal décrit par des signatures bureautiques',
      'Il est trop coûteux',
      'Les automates ne parlent pas sur le réseau',
    ],
    answerIndex: 1,
    explanation:
      'Les volumes de trafic OT, les protocoles binaires aux comportements cycliques exigent des moteurs dédiés qui modélisent la topologie et les déviations.',
  },
  {
    id: 'q-archi-5',
    moduleId: 'architecture-securisee',
    prompt: 'Un gestionnaire vous annonce : « l’historian collecte des données et pilote directement les consignes ». Réaction ?',
    options: [
      'Normal, c’est son rôle',
      'Anormal : l’historian collecte, il ne commande pas ; revoyez l’architecture des flux',
      'Acceptable si le flux est chiffré',
      'Acceptable si le flux est documenté',
    ],
    answerIndex: 1,
    explanation:
      'La séparation collecte/commande est un principe d’architecture : celui qui observe ne pilote pas.',
  },
  {
    id: 'q-durc-1',
    moduleId: 'durcissement',
    prompt: 'Pourquoi un scan actif agressif de type nmap est-il déconseillé sur un réseau OT ?',
    options: [
      'Il consomme trop de bande passante',
      'Certains automates et équipements embarqués crashent lors d’un scan agressif',
      'Il est illégal en France',
      'Il perturbe la journalisation',
    ],
    answerIndex: 1,
    explanation:
      'Certains équipements industriels tombent face à des scans actifs : on privilégie le scan passif et l’inventaire par sonde.',
  },
  {
    id: 'q-durc-2',
    moduleId: 'durcissement',
    prompt: 'Quelle pratique est la plus urgente face à des comptes d’automates en défaut usine ?',
    options: [
      'Les changer tous les jours',
      'Changer les mots de passe défaut, activer l’authentification et les protections natives, supprimer les accès anonymes',
      'Les documenter et laisser ainsi',
      'Interdire toute connexion au fur et à mesure',
    ],
    answerIndex: 1,
    explanation:
      'Les comptes défaut et les mots de passe communs sont les vecteurs les plus exploités : changements + activations natives + suppression des comptes anonymes.',
  },
  {
    id: 'q-durc-3',
    moduleId: 'durcissement',
    prompt: 'Qu’est-ce que la règle des quatre yeux en OT ?',
    options: [
      'Aucune modification sans double validation (deux personnes)',
      'Une supervision vidéo en continu',
      'Un contrôle antivirus à deux niveaux',
      'La vérification systématique des sauvegardes',
    ],
    answerIndex: 0,
    explanation:
      'Toute écriture sensible (consigne, programme) est validée par une seconde personne, c’est le contrôle qui manquait à Oldsmar.',
  },
  {
    id: 'q-durc-4',
    moduleId: 'durcissement',
    prompt: 'Que doit couvrir une sauvegarde OT complète ?',
    options: [
      'Les IHM uniquement',
      'Firmwares, projets d’ingénierie (sources), configurations réseau, images système, bases d’historian',
      'Le dossier d’exploitation papier',
      'Les données bureautiques de l’usine',
    ],
    answerIndex: 1,
    explanation:
      'On sauvegarde tout ce qui permet de restaurer un état connu : firmwares, sources des projets, configurations, images, bases.',
  },
  {
    id: 'q-durc-5',
    moduleId: 'durcissement',
    prompt: 'Un équipement critique ne peut pas être patché avant 6 mois. Quelle est la bonne réaction ?',
    options: [
      'Attendre, il n’y a rien à faire',
      'Arrêter l’installation',
      'Déployer des compensations : filtrage strict, isolation, surveillance ciblée et suivre l’advisory',
      'Le remplacer par un équivalent neuf, même hors budget',
    ],
    answerIndex: 2,
    explanation:
      'La gestion du risque industriel s’organise autour de compensations documentées quand l’exécution du correctif est impossible.',
  },
  {
    id: 'q-detec-1',
    moduleId: 'detection-reponse',
    prompt: 'Quelle alerte est la plus importante dans un réseau Modbus ?',
    options: [
      'Un pic de lectures (FC3) depuis la salle de contrôle',
      'Une écriture (FC6) depuis une adresse IP non inventoriée',
      'Une connexion HTTPS depuis l’IT bureautique',
      'Un redémarrage planifié d’un segment',
    ],
    answerIndex: 1,
    explanation:
      'L’écriture depuis une source inconnue combine les deux critères : action sur le procédé + origine non autorisée.',
  },
  {
    id: 'q-detec-2',
    moduleId: 'detection-reponse',
    prompt: 'Pourquoi privilégier une architecture SIEM à deux étages en OT ?',
    options: [
      'Pour économiser des licences',
      'Pour éviter d’ouvrir un flux continu IT → OT depuis la collecte',
      'Parce que le SIEM central ne supporte pas les logs OT',
      'Pour respecter les contraintes de flux entre zones',
    ],
    answerIndex: 1,
    explanation:
      'On collecte en local côté OT et centralise via la DMZ : pas de flux permanent ouvert depuis l’IT vers le cœur industriel.',
  },
  {
    id: 'q-detec-3',
    moduleId: 'detection-reponse',
    prompt: 'Qu’est-ce qui fait qu’une alerte OT est utile ?',
    options: [
      'Son volume élevé qui montre l’activité du SOC',
      'Sa précision et l’existence d’une procédure de réponse associée',
      'Sa génération automatique par l’IA',
      'Sa capacité à couvrir tous les équipements',
    ],
    answerIndex: 1,
    explanation:
      'Une alerte sans procédure exploitée est décorative : on privilégie la précision et la réponse organisée.',
  },
  {
    id: 'q-detec-4',
    moduleId: 'detection-reponse',
    prompt: 'Lors d’un incident cyber OT, quelle est la bonne attitude de premier réflexe ?',
    options: [
      'Couper tous les liens réseaux du site immédiatement',
      'Agir avec mesure : bloquer la source ciblée, préserver les preuves, évaluer l’impact procédé avant toute coupure',
      'Redémarrer les automates concernés',
      'Faire une levée de fonds pour un EDR',
    ],
    answerIndex: 1,
    explanation:
      'Couper le réseau peut être pire que l’attaque. On isole de façon ciblée et on préserve les preuves.',
  },
  {
    id: 'q-detec-5',
    moduleId: 'detection-reponse',
    prompt: 'Pourquoi pratiquer des tabletop (jeux de rôle) avec l’exploitation ?',
    options: [
      'Pour impressionner la direction',
      'Pour révéler les trous organisationnels et entraîner les décisions réelles (qui, quoi, quand)',
      'Parce qu’ils remplacent les tests techniques',
      'Pour respecter les contraintes de flux entre zones',
    ],
    answerIndex: 1,
    explanation:
      'Le tabletop est l’exercice au meilleur ROI : il révèle les manques organisationnels sans risque pour le procédé.',
  },
  {
    id: 'q-ref-1',
    moduleId: 'referentiels',
    prompt: 'Dans l’IEC 62443, à quoi correspond un « Security Level » (SL) ?',
    options: [
      'Un niveau de certification du personnel',
      'Un niveau de protection attendu pour une zone, face à un profil d’attaquant donné',
      'Un grade de pare-feu',
      'Une catégorie de correctif',
    ],
    answerIndex: 1,
    explanation:
      'Le SL (1 à 4) traduit la menace visée par zone : il rend exigible un ensemble de mesures concrètes.',
  },
  {
    id: 'q-ref-2',
    moduleId: 'referentiels',
    prompt: 'Que couvrent les exigences fonctionnelles (FR) de l’IEC 62443 ?',
    options: [
      'Les exigences de qualité logicielle des interfaces web',
      'Sept familles de besoins : identification, contrôle d’usage, intégrité, confidentialité, flux, réponse, disponibilité',
      'Les niveaux de sécurité fonctionnelle SIL',
      'Les formats d’échange de données industrielles',
    ],
    answerIndex: 1,
    explanation:
      'FR1 à FR7 structurent les besoins de sécurité par zone/équipement : un langage commun entre exploitant, intégrateur et fournisseur.',
  },
  {
    id: 'q-ref-3',
    moduleId: 'referentiels',
    prompt: 'À quoi sert MITRE ATT&CK for ICS dans un programme OT ?',
    options: [
      'À cataloguer les vulnérabilités par gravité CVSS',
      'À cartographier les techniques réellement observées et nourrir la détection/incident response',
      'À lister les équipements certifiés',
      'À comparer les prix des pare-feux',
    ],
    answerIndex: 1,
    explanation:
      'ATT&CK for ICS décrit des techniques observées avec des études de cas : base idéale pour construire ses règles de détection et se réviser.',
  },
  {
    id: 'q-ref-4',
    moduleId: 'referentiels',
    prompt: 'Quelles obligations clés NIS2 impose-t-elle en cas d’incident ?',
    options: [
      'Aucune obligation de notification, tout reste interne',
      'Une notification sous 24 h (alerte précoce) puis un rapport sous 72 h',
      'Une notification sous 6 mois, par courrier recommandé',
      'La publication immédiate sur Internet de tous les détails',
    ],
    answerIndex: 1,
    explanation:
      'NIS2 impose une notification 24 h / 72 h et formalise la gouvernance, la supply chain et la responsabilisation des dirigeants.',
  },
  {
    id: 'q-ref-5',
    moduleId: 'referentiels',
    prompt: 'Conformité ≠ sécurité : que signifie ce principe en OT ?',
    options: [
      'La conformité ne sert à rien, elle est purement administrative',
      'Être conforme à un référentiel n’empêche pas une intrusion, mais structure la démarche qui rend la sécurité possible',
      'Il suffit d’être conforme pour être sécurisé',
      'Les référentiels sont réservés aux grandes entreprises',
    ],
    answerIndex: 1,
    explanation:
      'La conformité encadre (cartographie, tests, incidents, supply chain) sans garantir l’absence d’attaque : elle impose la structure, la sécurité reste un travail quotidien.',
  },

  {
    id: 'q-modb-1',
    moduleId: 'modbus-tcp',
    prompt: 'Dans la documentation d\u2019un automate, l\u2019adresse \u00ab 40001 \u00bb correspond \u00e0 quoi sur le fil ?',
    options: [
      'Le registre d\u2019entr\u00e9e num\u00e9ro 1',
      'Le registre holding d\u2019offset 0',
      'La bobine num\u00e9ro 40001',
      'Un en-t\u00eate MBAP particulier',
    ],
    answerIndex: 1,
    explanation:
      'Le pr\u00e9fixe 4xxxx est une convention de documentation pour les registres holding ; la premi\u00e8re adresse r\u00e9elle est l\u2019offset 0. Le d\u00e9calage d\u2019un est un pi\u00e8ge classique.',
  },
  {
    id: 'q-modb-2',
    moduleId: 'modbus-tcp',
    prompt: 'Quels codes fonction \u00e9crivent des donn\u00e9es dans un serveur Modbus ?',
    options: [
      'FC 3 et FC 4',
      'FC 1 et FC 2',
      'FC 5, FC 6, FC 15 et FC 16',
      'Aucun : Modbus est en lecture seule',
    ],
    answerIndex: 2,
    explanation:
      'FC 1\u20134 sont des lectures (bits et mots). Les \u00e9critures passent par FC 5/6 (\u00e9l\u00e9mentaire) et FC 15/16 (bloc) : ce sont elles qu\u2019on surveille en priorit\u00e9.',
  },
  {
    id: 'q-modb-3',
    moduleId: 'modbus-tcp',
    prompt:
      'Un parseur voit une \u00e9criture FC 16 vers le registre 40500 depuis une adresse IP bureautique, \u00e0 14 h 32. Quelle r\u00e9action prioritaire ?',
    options: [
      'Red\u00e9marrer l\u2019automate pour effacer l\u2019\u00e9criture',
      'V\u00e9rifier si cette \u00e9criture fait partie de la baseline, bloquer le flux et investiguer',
      'Ignorer : Modbus est trop simple pour \u00eatre une menace r\u00e9elle',
      'R\u00e9pondre par une trame d\u2019exception pour faire \u00e9chouer l\u2019\u00e9criture',
    ],
    answerIndex: 1,
    explanation:
      'Une \u00e9criture Modbus depuis l\u2019IT sort de toute baseline normale : c\u2019est un signal d\u2019alerte majeur. On v\u00e9rifie, on bloque le flux, on \u00e9value l\u2019impact sur le proc\u00e9d\u00e9.',
  },
  {
    id: 'q-modb-4',
    moduleId: 'modbus-tcp',
    prompt: 'Pourquoi un attaquant sur le m\u00eame segment lit-il facilement le trafic Modbus/TCP ?',
    options: [
      'Le port 502 diffuse en multicast',
      'Modbus/TCP n\u2019embarque aucun chiffrement : tout passe en clair',
      'Les automates chiffrent uniquement en TLS 1.0',
      'Les trames Modbus sont compress\u00e9es mais lisibles',
    ],
    answerIndex: 1,
    explanation:
      'Modbus/TCP n\u2019a ni chiffrement ni authentification : valeurs, topologie du proc\u00e9d\u00e9 et \u00e9critures sont observables en clair par quiconque est sur le segment.',
  },
  {
    id: 'q-modb-5',
    moduleId: 'modbus-tcp',
    prompt: 'Quel dispositif permet d\u2019exporter des donn\u00e9es OT vers l\u2019IT sans chemin de retour ?',
    options: [
      'Un serveur d\u2019historian redond\u00e9',
      'Un VPN site \u00e0 site',
      'Une diode de donn\u00e9es (data diode)',
      'Un proxy inverse sur le DMZ',
    ],
    answerIndex: 2,
    explanation:
      'La diode de donn\u00e9es force un flux unidirectionnel physique : les donn\u00e9es sortent de l\u2019OT, mais aucun paquet ne peut revenir compromettre le r\u00e9seau de proc\u00e9d\u00e9.',
  },
  {
    id: 'q-opcua-1',
    moduleId: 'opc-ua',
    prompt: 'Que signifie un endpoint configur\u00e9 SecurityPolicy=None et MessageSecurityMode=None ?',
    options: [
      'Les trames sont chiffr\u00e9es mais non sign\u00e9es',
      'Les trames circulent en clair et le client n\u2019est pas authentifi\u00e9',
      'Le serveur exige un certificat mais pas de mot de passe',
      'La s\u00e9curit\u00e9 est d\u00e9l\u00e9gu\u00e9e au r\u00e9seau par d\u00e9faut',
    ],
    answerIndex: 1,
    explanation:
      'Le mode None d\u00e9sactive chiffrement, signature et authentification applicative : n\u2019importe quel client du segment lit et \u00e9crit comme un client l\u00e9gitime.',
  },
  {
    id: 'q-opcua-2',
    moduleId: 'opc-ua',
    prompt: 'Quelle op\u00e9ration r\u00e9v\u00e8le les politiques de s\u00e9curit\u00e9 support\u00e9es par un serveur OPC UA ?',
    options: [
      'Read sur le n\u0153ud Server',
      'GetEndpoints',
      'Browse sur Objects',
      'CreateSession',
    ],
    answerIndex: 1,
    explanation:
      'GetEndpoints renvoie la liste des endpoints (SecurityPolicy, MessageSecurityMode, transports) : une carte d\u2019identit\u00e9 de la configuration, accessible avant toute session.',
  },
  {
    id: 'q-opcua-3',
    moduleId: 'opc-ua',
    prompt: 'Quelle SecurityPolicy choisir pour un serveur OPC UA en production ?',
    options: [
      'Basic128Rsa15, largement compatible',
      'Basic256, pr\u00e9sent sur tous les \u00e9quipements',
      'Basic256Sha256 ou Aes256_Sha256_RsaPss',
      'Aucune : la s\u00e9curit\u00e9 est port\u00e9e par le VPN',
    ],
    answerIndex: 2,
    explanation:
      'Basic128Rsa15 et Basic256 reposent sur des algorithmes cass\u00e9s. Le minimum moderne est Basic256Sha256 ; Aes256_Sha256_RsaPss si les clients le supportent.',
  },
  {
    id: 'q-opcua-4',
    moduleId: 'opc-ua',
    prompt: 'Comment les applications OPC UA (client et serveur) s\u2019authentifient-elles mutuellement ?',
    options: [
      'Par un secret partag\u00e9 configur\u00e9 dans l\u2019URL',
      'Par certificats X.509 \u00e9chang\u00e9s et approuv\u00e9s mutuellement',
      'Par l\u2019adresse MAC de la carte r\u00e9seau',
      'Elles ne s\u2019authentifient pas : seul l\u2019utilisateur est authentifi\u00e9',
    ],
    answerIndex: 1,
    explanation:
      'OPC UA pr\u00e9voit une authentification applicative mutuelle par certificats X.509 : chaque pair doit \u00eatre approuv\u00e9 dans le magasin de certificats de l\u2019autre.',
  },
  {
    id: 'q-opcua-5',
    moduleId: 'opc-ua',
    prompt: 'Un serveur accepte automatiquement tout certificat client qui se pr\u00e9sente. Quel est le probl\u00e8me ?',
    options: [
      'Aucun, tant que les certificats sont auto-sign\u00e9s',
      'C\u2019est le comportement recommand\u00e9 par la norme',
      'L\u2019auto-approbation r\u00e9duit la confiance \u00e0 une formalit\u00e9 : il faut valider manuellement chaque pair',
      'Seuls les clients Windows peuvent se connecter',
    ],
    answerIndex: 2,
    explanation:
      'Accepter automatiquement tout certificat annule l\u2019authentification mutuelle : un attaquant g\u00e9n\u00e8re un certificat auto-sign\u00e9 et est approuv\u00e9 instantan\u00e9ment. Approbation manuelle ou PKI obligatoire.',
  },
  {
    id: 'q-62443-1',
    moduleId: 'iec-62443',
    prompt: 'Que d\u00e9finit la partie 62443-3-2 ?',
    options: [
      'Les exigences techniques des automates',
      'La m\u00e9thodologie de zonage, des conduits et des Security Levels cibles',
      'Le cycle de d\u00e9veloppement s\u00e9curis\u00e9 des fournisseurs',
      'Les protocoles de communication autoris\u00e9s',
    ],
    answerIndex: 1,
    explanation:
      '62443-3-2 est le c\u0153ur m\u00e9thodologique : partitionnement en zones, d\u00e9finition des conduits, \u00e9valuation des menaces et fixation des SL cibles par zone.',
  },
  {
    id: 'q-62443-2',
    moduleId: 'iec-62443',
    prompt: 'Une zone de niveau SL 2 communique avec une zone de niveau SL 4. Que faire du conduit ?',
    options: [
      'Rien : les zones g\u00e8rent chacune leur niveau',
      'Contr\u00f4ler le conduit au niveau exig\u00e9 par la zone la plus sensible (SL 4)',
      'Abaisser la zone SL 4 \u00e0 SL 2 pour homog\u00e9n\u00e9iser',
      'Supprimer le conduit : aucune communication n\u2019est permise',
    ],
    answerIndex: 1,
    explanation:
      'La zone la plus faible ne doit pas devenir la porte d\u2019entr\u00e9e de la plus forte : le conduit vers une zone sensible est contr\u00f4l\u00e9 au niveau de cette zone.',
  },
  {
    id: 'q-62443-3',
    moduleId: 'iec-62443',
    prompt: 'Que signifie viser un Security Level 3 pour une zone ?',
    options: [
      'Prot\u00e9ger contre l\u2019usage accidentel du syst\u00e8me',
      'R\u00e9sister \u00e0 un attaquant intentionnel aux moyens sophistiqu\u00e9s (outils sp\u00e9cialis\u00e9s, ing\u00e9nierie sociale)',
      'Se prot\u00e9ger uniquement d\u2019attaquants ext\u00e9rieurs \u00e0 l\u2019entreprise',
      'Avoir trois pare-feux en cascade',
    ],
    answerIndex: 1,
    explanation:
      'SL 1 = accidentel ; SL 2 = intentionnel simple ; SL 3 = intentionnel et sophistiqu\u00e9 ; SL 4 = adversaire de niveau \u00e9tatique. Chaque SL est un profil de menace, pas un nombre de pare-feux.',
  },
  {
    id: 'q-62443-4',
    moduleId: 'iec-62443',
    prompt: 'Quelles sont les sept familles de contre-mesures (FR) de 62443 ?',
    options: [
      'Antivirus, VPN, IDS, PKI, sauvegarde, audit, formation',
      'FR1 identification/authentification \u00e0 FR7 disponibilit\u00e9 (ID&I, contr\u00f4le d\u2019acc\u00e8s, int\u00e9grit\u00e9, confidentialit\u00e9, restriction des flux, r\u00e9ponse, disponibilit\u00e9)',
      'Les r\u00e8gles CIS Top 20 adapt\u00e9es \u00e0 l\u2019OT',
      'Sept niveaux de maturit\u00e9 du programme de s\u00e9curit\u00e9',
    ],
    answerIndex: 1,
    explanation:
      'Les Foundational Requirements vont de FR1 (identification et authentification) \u00e0 FR7 (disponibilit\u00e9 des ressources), en passant par contr\u00f4le d\u2019acc\u00e8s, int\u00e9grit\u00e9, confidentialit\u00e9, restriction des flux et r\u00e9ponse aux incidents.',
  },
  {
    id: 'q-62443-5',
    moduleId: 'iec-62443',
    prompt: 'Que couvre la partie 62443-4-2, et comment l\u2019exploitant l\u2019utilise-t-il ?',
    options: [
      'Les tests de p\u00e9n\u00e9tration des sites industriels',
      'Les exigences techniques sur les composants (automates, IHM) : l\u2019exploitant les exige de ses fournisseurs',
      'La formation du personnel de maintenance',
      'La r\u00e9daction des proc\u00e9dures de sauvegarde',
    ],
    answerIndex: 1,
    explanation:
      '4-2 d\u00e9finit les exigences techniques (SR/CR) que doit couvrir un composant, par SL. L\u2019exploitant l\u2019utilise dans les cahiers des charges et les d\u00e9clarations de conformit\u00e9 fournisseurs.',
  },
  {
    id: 'q-cra-1',
    moduleId: 'cra',
    prompt: 'Quelle est la différence fondamentale de cible entre le CRA et NIS2 ?',
    options: [
      'Aucune : le CRA est la version 3 de NIS2',
      'Le CRA impose des obligations aux produits comportant des éléments numériques (donc aux fabricants), NIS2 aux exploitants d’entités essentielles et importantes',
      'Le CRA ne concerne que les logiciels grand public, NIS2 l’industrie',
      'Le CRA ne s’applique qu’aux produits fabriqués hors de l’Union européenne',
    ],
    answerIndex: 1,
    explanation:
      'Le CRA (règlement (UE) 2024/2847) est un règlement produits : il vise fabricants, importateurs et distributeurs de produits mis sur le marché européen. NIS2 vise les organisations qui exploitent des services essentiels. Les deux se complètent.',
  },
  {
    id: 'q-cra-2',
    moduleId: 'cra',
    prompt: 'Un fabricant découvre qu’une vulnérabilité de son automate est activement exploitée. Quels délais de signalement le CRA impose-t-il ?',
    options: [
      'Aucun signalement tant que le correctif n’est pas prêt',
      'Un rapport annuel récapitulatif à l’ENISA',
      'Alerte précoce sous 24 h, notification sous 72 h, rapport final au plus tard 14 jours après la disponibilité d’un correctif',
      'Notification sous 30 jours au client concerné uniquement',
    ],
    answerIndex: 2,
    explanation:
      'Depuis le 11 septembre 2026 : alerte précoce sous 24 h, notification sous 72 h, rapport final sous 14 jours après le correctif, via la plateforme unique de l’ENISA au CSIRT coordinateur (CERT-FR en France). Attendre le correctif pour signaler est précisément ce qui est interdit.',
  },
  {
    id: 'q-cra-3',
    moduleId: 'cra',
    prompt: 'Dans quelle catégorie CRA se range un commutateur Ethernet industriel managé ?',
    options: [
      'Hors champ : les équipements industriels sont exclus',
      'Produit important de classe I, car sa fonctionnalité principale est celle d’un commutateur',
      'Produit critique, car il est installé dans une infrastructure critique',
      'Catégorie par défaut, car il ne contient pas de chiffrement',
    ],
    answerIndex: 1,
    explanation:
      'Le classement se fait sur la fonctionnalité principale : les commutateurs figurent à l’annexe III, classe I. L’auto-évaluation n’est alors possible qu’en appliquant intégralement une norme harmonisée ; un pare-feu industriel serait en classe II (tiers obligatoire).',
  },
  {
    id: 'q-cra-4',
    moduleId: 'cra',
    prompt: 'Que doit contenir au minimum le SBOM exigé par le CRA, et à quoi sert-il à l’exploitant ?',
    options: [
      'La liste des clients ayant acheté le produit',
      'Le code source complet du firmware',
      'Les dépendances logicielles (au moins de premier niveau) dans un format lisible par machine ; il permet de savoir vite si une CVE touche le parc',
      'Les schémas électriques de l’équipement',
    ],
    answerIndex: 2,
    explanation:
      'Le SBOM (nomenclature logicielle, CycloneDX ou SPDX) recense les composants du produit. Croisé avec l’inventaire OT, il répond en minutes à « sommes-nous exposés à cette CVE ? » au lieu de semaines d’échanges avec les fournisseurs.',
  },
  {
    id: 'q-cra-5',
    moduleId: 'cra',
    prompt: 'Un intégrateur modifie le firmware d’un automate pour désactiver l’authentification, puis livre l’armoire sous sa propre marque. Que dit le CRA ?',
    options: [
      'Rien : seul le fabricant d’origine est responsable',
      'L’intégrateur a réalisé une modification substantielle : il devient fabricant et en assume toutes les obligations',
      'Le CRA interdit toute intégration de produits tiers',
      'C’est autorisé si l’exploitant donne son accord écrit',
    ],
    answerIndex: 1,
    explanation:
      'Modifier substantiellement un produit ou le commercialiser sous son nom fait endosser les obligations de fabricant : évaluation de conformité, marquage CE, gestion des vulnérabilités, période de support et signalement 24 h.',
  },

  {
    id: 'q-s7-1',
    moduleId: 's7comm-profinet',
    prompt: 'Sur quel port TCP communique le protocole S7comm des automates Siemens ?',
    options: ['502', '102', '2404', '44818'],
    answerIndex: 1,
    explanation:
      'Le port 102 (ISO-on-TCP puis COTP/S7comm) est le canal d\u2019ingénierie et de supervision des automates Siemens. Modbus/TCP = 502, IEC 104 = 2404, EtherNet/IP = 44818.',
  },
  {
    id: 'q-s7-2',
    moduleId: 's7comm-profinet',
    prompt: 'Que signifie un automate S7-1500 configuré au niveau de protection 1 ?',
    options: [
      'Lecture seule sans identifiants',
      'Accès complet sans authentification (réglage par défaut)',
      'Authentification requise pour toute écriture',
      'Protection contre la copie des blocs',
    ],
    answerIndex: 1,
    explanation:
      'Le niveau 1 est celui d\u2019un automate livré sans configuration de protection : lecture, écriture et fonctions d\u2019ingénierie sans identifiants. Les niveaux supérieurs introduisent l\u2019authentification et l\u2019intégrité.',
  },
  {
    id: 'q-s7-3',
    moduleId: 's7comm-profinet',
    prompt: 'Quelle commande S7comm/s7comm-plus arrête un CPU sans erreur ni crash ?',
    options: ['PLC Stop', 'DB_WRITE', 'SZL_READ', 'WarmRestart'],
    answerIndex: 0,
    explanation:
      'La fonction d\u2019arrêt (PLC Stop) met le CPU en STOP proprement : la ligne s\u2019arrête net, sans alarme réseau — démonstration classique de l\u2019arrêt non authentifié.',
  },
  {
    id: 'q-s7-4',
    moduleId: 's7comm-profinet',
    prompt: 'Dans TIA Portal, quelles protections empêchent concrètement un arrêt ou un téléchargement non authentifié ?',
    options: [
      'Renommer les DB et masquer les blocs',
      'Désactiver le serveur web intégré',
      'Niveau de protection avec authentification, intégrité de connexion, PUT/GET restreint',
      'Un pare-feu applicatif entre la supervision et l\u2019automate',
    ],
    answerIndex: 2,
    explanation:
      'La protection vit côté automate : niveau exigeant une authentification, intégrité de la connexion qui rejette les clients non légitimes, et restriction PUT/GET. Le reste est complémentaire, pas suffisant.',
  },
  {
    id: 'q-s7-5',
    moduleId: 's7comm-profinet',
    prompt: 'Quelle règle de pare-feu structure la défense autour du port 102 ?',
    options: [
      'Rate-limit le port 102',
      'Autoriser le 102 uniquement depuis le poste d\u2019ingénierie déclaré, refuser le reste et journaliser',
      'Ouvrir le 102 à tout le VLAN de maintenance',
      'Bloquer le 102 uniquement depuis Internet',
    ],
    answerIndex: 1,
    explanation:
      'Un rate-limit ralentit sans empêcher un STOP ; le VLAN de maintenance complet est la faille rejouée dans le lab. Seul le canal d\u2019ingénierie déclaré doit joindre le 102, chaque refus étant journalisé.',
  },
  {
    id: 'q-dnp3-1',
    moduleId: 'dnp3-iec104',
    prompt: 'Quels sont les ports TCP par défaut de DNP3 et IEC 60870-5-104 ?',
    options: ['20000 et 2404', '102 et 502', '47808 et 44818', '20000 et 44818'],
    answerIndex: 0,
    explanation:
      'DNP3 utilise TCP/20000, IEC 60870-5-104 utilise TCP/2404. Les retenir aide à lire les captures et les règles de pare-feu des réseaux électriques.',
  },
  {
    id: 'q-dnp3-2',
    moduleId: 'dnp3-iec104',
    prompt: 'Que couvrent les classes de données DNP3 (0, 1, 2, 3) ?',
    options: [
      'Classe 0 : données statiques ; classes 1-3 : évènements horodatés par priorité',
      'Classe 0 : commandes ; classes 1-3 : alarmes',
      'Quatre niveaux de chiffrement',
      'Quatre profils d\u2019attaquant selon IEC 62443',
    ],
    answerIndex: 0,
    explanation:
      'La classe 0 porte l\u2019état statique interrogé en polling ; les classes 1 à 3 portent les évènements horodatés, remontés par priorité, éventuellement en réponses spontanées (unsolicited).',
  },
  {
    id: 'q-dnp3-3',
    moduleId: 'dnp3-iec104',
    prompt: 'Quelle extension de sécurité normalisée existe pour IEC 60870-5-104 ?',
    options: ['IEC 62351 (104 via TLS)', 'DNP3 Secure Authentication', 'WPA3-Entreprise', 'NIST 800-82 rev. 3'],
    answerIndex: 0,
    explanation:
      'IEC 62351 protège 104 par TLS (partie 3) et authentifie les échanges (partie 5). DNP3-SA est son équivalent côté DNP3 ; WPA3 et le NIST 800-82 ne normalisent pas le protocole lui-même.',
  },
  {
    id: 'q-dnp3-4',
    moduleId: 'dnp3-iec104',
    prompt: 'Comment Industroyer (Ukraine, 2016) a-t-il combiné IEC 104 et IEC 101 ?',
    options: [
      'Le 104 pour chiffrer le SCADA, le 101 pour voler les journaux',
      'Le 104 pour ouvrir des disjoncteurs, le 101 sur les liaisons série pour empêcher la refermeture',
      'Le 101 pour lancer le malware, le 104 pour le propager',
      'Les deux protocoles ont servi à injecter des mesures fausses',
    ],
    answerIndex: 1,
    explanation:
      'Le malware a parlé IEC 104 vers les sous-stations pour ouvrir des disjoncteurs, puis IEC 101 sur les liaisons descendantes pour empêcher les télé-relais de refermer : une attaque orchestrée sur deux couches du même standard.',
  },
  {
    id: 'q-dnp3-5',
    moduleId: 'dnp3-iec104',
    prompt: 'Sur un parc hérité qui ne supporte ni 104 TLS ni DNP3-SA, quelle compensation structurelle s\u2019impose ?',
    options: [
      'Filtrage strict par liste blanche de sources + détection des télécommandes anormales',
      'Rate-limit des trames ASDU',
      'Changement des IOA pour obscurcir la cartographie',
      'Migration complète du SCADA',
    ],
    answerIndex: 0,
    explanation:
      'Sans sécurité protocolaire, la défense est architecturale : seul le maître légitime parle aux outstations (liste blanche, rogue master refusé et alerté), avec détection des commandes hors fenêtre ou hors procédure.',
  },
  {
    id: 'q-bac-1',
    moduleId: 'bacnet-mqtt',
    prompt: 'Sur quel port UDP fonctionne BACnet/IP ?',
    options: ['47808', '502', '8883', '20000'],
    answerIndex: 0,
    explanation:
      'BACnet/IP utilise UDP/47808 avec des broadcasts (Who-Is/I-Am) pour la découverte — un réseau plat par construction, donc à segmenter.',
  },
  {
    id: 'q-bac-2',
    moduleId: 'bacnet-mqtt',
    prompt: 'Quel mécanisme BACnet peut relier involontairement la GTB à d\u2019autres réseaux ?',
    options: ['BBMD (propagation des broadcasts entre sous-réseaux)', 'ASDU', 'Select-before-operate', 'QoS 2'],
    answerIndex: 0,
    explanation:
      'Le BBMD propage les broadcasts BACnet entre sous-réseaux, et le mode Foreign Device permet de rejoindre une GTB à distance : deux mécanismes à cartographier et restreindre strictement.',
  },
  {
    id: 'q-bac-3',
    moduleId: 'bacnet-mqtt',
    prompt: 'En MQTT, quel rôle joue le broker ?',
    options: [
      'Il chiffre automatiquement tous les messages',
      'Il centralise les publications et les distribue aux abonnés par topic',
      'Il découvre les équipements par broadcast',
      'Il signe les firmwares des passerelles',
    ],
    answerIndex: 1,
    explanation:
      'Le broker est le point central du modèle publish/subscribe : quiconque contrôle le broker (ou s\u2019y abonne sans ACL) voit tout le flux — d\u2019où l\u2019importance de l\u2019authentification, du TLS et des ACL par topic.',
  },
  {
    id: 'q-bac-4',
    moduleId: 'bacnet-mqtt',
    prompt: 'Quelle qualité de service MQTT garantit la livraison « exactement une fois » ?',
    options: ['QoS 0', 'QoS 1', 'QoS 2', 'Retained'],
    answerIndex: 2,
    explanation:
      'QoS 2 = exactement une fois (handshake complet), QoS 1 = au moins une fois (risque de doublons), QoS 0 = au plus une fois (sans garantie). Retained est un flag de message, pas un QoS.',
  },
  {
    id: 'q-bac-5',
    moduleId: 'bacnet-mqtt',
    prompt: 'Une passerelle IIoT publie des données de procédé vers un cloud avec un mot de passe partagé stocké dans le firmware. Quel est le risque principal ?',
    options: [
      'Une latence accrue du procédé',
      'Une exfiltration permanente et un compte réutilisable si le firmware fuite',
      'Un échec de restauration des sauvegardes',
      'Rien : la télémétrie est toujours inoffensive',
    ],
    answerIndex: 1,
    explanation:
      'Secret partagé dans le firmware + flux sortant permanent = exfiltration de données et point d\u2019entrée potentiel. La règle : flux déclaré, TLS, compte nominatif, contenu limité, secrets hors firmware.',
  },
  {
    id: 'q-plc-1',
    moduleId: 'plc-ihm-durcissement',
    prompt: 'Sur un automate, que bloque la clé physique en position RUN ?',
    options: [
      'Toute communication réseau',
      'La reprogrammation et le forçage depuis l\u2019extérieur',
      'La lecture des données de process',
      'Le redémarrage du CPU',
    ],
    answerIndex: 1,
    explanation:
      'En RUN, l\u2019automate exécute son programme sans accepter de reprogrammation ni de forçage ; en PROGRAM, tout est possible. C\u2019est un contrôle gratuit, à combiner avec la protection logicielle du projet.',
  },
  {
    id: 'q-plc-2',
    moduleId: 'plc-ihm-durcissement',
    prompt: 'Qu\u2019est-ce qu\u2019un « kiosk breakout » sur une IHM ?',
    options: [
      'Une mise à jour du mode kiosque',
      'Le contournement du mode application unique pour obtenir un bureau Windows complet',
      'Un redémarrage automatique de l\u2019IHM',
      'Le verrouillage du clavier tactile',
    ],
    answerIndex: 1,
    explanation:
      'Via clavier virtuel, boîtes de dialogue « Ouvrir » ou raccourcis oubliés, on quitte l\u2019application unique et on obtient un Windows complet sur le réseau OT. À tester, pas à supposer impossible.',
  },
  {
    id: 'q-plc-3',
    moduleId: 'plc-ihm-durcissement',
    prompt: 'Quelle mesure limite le risque USB sur les postes OT ?',
    options: [
      'Une affiche interdisant les clés personnelles',
      'Une liste blanche USB (device control) avec clés chiffrées répertoriées',
      'Désactiver l\u2019antivirus pour accélérer les transferts',
      'Autoriser uniquement les clés du salon professionnel',
    ],
    answerIndex: 1,
    explanation:
      'Le device control en liste blanche avec clés chiffrées répertoriées est le seul contrôle vérifiable ; une affiche n\u2019empêche pas le branchement, et l\u2019origine d\u2019une clé ne garantit rien (salons inclus).',
  },
  {
    id: 'q-plc-4',
    moduleId: 'plc-ihm-durcissement',
    prompt: 'Quel usage convient aux capteurs LoRaWAN en environnement industriel ?',
    options: [
      'Piloter les vannes critiques du procédé',
      'Transmettre des mesures non critiques, avec serveur réseau isolé',
      'Remplacer le Wi-Fi d\u2019ingénierie',
      'Journaliser les accès opérateurs',
    ],
    answerIndex: 1,
    explanation:
      'LoRaWAN chiffre nativement, mais sa sécurité dépend d’une gestion des clés souvent faible (clés identiques sur le parc, activation ABP) : réservé aux mesures non sensibles, serveur isolé, jamais de commande d\u2019actionneur sans authentification forte.',
  },
  {
    id: 'q-plc-5',
    moduleId: 'plc-ihm-durcissement',
    prompt: 'Pourquoi consigner et fermer les armoires d\u2019automates ?',
    options: [
      'Pour l\u2019étanchéité IP des armoires',
      'Parce qu\u2019un port console ou un port USB accessible à une porte ouverte est un accès d\u2019administration physique',
      'Pour limiter le bruit des ventilateurs',
      'Parce que le firmware exige une fermeture',
    ],
    answerIndex: 1,
    explanation:
      'L\u2019accès physique est un accès administrateur : port console, USB de service, carte mémoire, clé physique. Une armoire fermée et consignée transforme deux minutes de mainmise en tentative visible.',
  },
  {
    id: 'q-tele-1',
    moduleId: 'telemaintenance',
    prompt: 'Quel incident célèbre est passé par un accès de télémaintenance avec mot de passe partagé ?',
    options: [
      'Stuxnet (Natanz, 2010)',
      'Oldsmar — traitement d\u2019eau (2021)',
      'Industroyer (Ukraine, 2016)',
      'Triton (Arabie saoudite, 2017)',
    ],
    answerIndex: 1,
    explanation:
      'Oldsmar (2021) : un attaquant a utilisé un logiciel de partage d\u2019écran de télémaintenance avec un mot de passe partagé pour tenter de modifier le dosage chimique. Stuxnet est passé par USB, Industroyer et Triton par des réseaux internes.',
  },
  {
    id: 'q-tele-2',
    moduleId: 'telemaintenance',
    prompt: 'Quelles sont les trois questions clés d\u2019un audit des accès distants OT ?',
    options: [
      'Compte nominatif ou partagé ? MFA ? Accès permanent ou fenêtre ?',
      'Bande passante ? IPv4 ou IPv6 ? Chaîne de certificats ?',
      'Windows ou Linux ? VPN ou MPLS ? WPA2 ou WPA3 ?',
      'Antivirus présent ? Sauvegardes ? Journalisation locale ?',
    ],
    answerIndex: 0,
    explanation:
      'Identité (nominatif ?), authentification (MFA ?), fenêtre d\u2019ouverture (permanence ?). Trois réponses « partagé / mot de passe seul / permanent » décrivent la vulnérabilité la plus rentable du site.',
  },
  {
    id: 'q-tele-3',
    moduleId: 'telemaintenance',
    prompt: 'Quelle architecture d\u2019accès distant OT est correcte ?',
    options: [
      'VPN permanent du prestataire vers le VLAN des automates',
      'Bastion OT en DMZ industrielle avec MFA, comptes temporaires nominatifs et enregistrement de session',
      'TeamViewer installé directement sur les IHM',
      'Modem 4G dédié dans l\u2019armoire électrique',
    ],
    answerIndex: 1,
    explanation:
      'Le prestataire passe par un bastion durci (MFA, compte créé pour l\u2019intervention, session enregistrée) et n\u2019accède qu\u2019au périmètre nécessaire. VPN permanent, outils grand public directs et modems oubliés sont les anti-patterns classiques.',
  },
  {
    id: 'q-tele-4',
    moduleId: 'telemaintenance',
    prompt: 'Que doit prévoir le contrat d\u2019un prestataire qui intervient sur le réseau OT ?',
    options: [
      'Rien, tant que le VPN est chiffré',
      'Matériel déclaré et scanné à l\u2019entrée, comptes nominatifs, fenêtres de maintenance, journalisation des sessions',
      'Un accès administrateur permanent pour les urgences',
      'L\u2019installation d\u2019un outil de prise en main de son choix',
    ],
    answerIndex: 1,
    explanation:
      'La règle s\u2019écrit contractuellement : matériel scanné à l\u2019entrée/sortie, identités nominatives, interventions sur fenêtres déclarées, sessions journalisées. Un accès permanent « pour les urgences » est un piège.',
  },
  {
    id: 'q-tele-5',
    moduleId: 'telemaintenance',
    prompt: 'Où doivent transiter les projets d\u2019automates et d\u2019IHM mis à jour ?',
    options: [
      'Par mail au format compressé',
      'Par un circuit contrôlé : PC de maintenance dédié, clés chiffrées en liste blanche, scan avant/après',
      'Par un partage bureautique communal',
      'Par une clé USB quelconque, le poste d\u2019ingénierie est protégé',
    ],
    answerIndex: 1,
    explanation:
      'Le poste d\u2019ingénierie non géré sans EDR reste une cible (Stuxnet l\u2019a prouvé) : PC de maintenance dédiés et gérés, clés chiffrées en liste blanche, scans avant/après intervention.',
  },
  {
    id: 'q-detec-6',
    moduleId: 'detection-reponse',
    prompt: 'Quelle sauvegarde est indispensable pour restaurer un automate après un ransomware ?',
    options: [
      'Une sauvegarde du serveur de messagerie',
      'Une copie hors ligne des programmes automates, projets IHM et configurations réseau',
      'Un export CSV des données de production',
      'Une image du poste bureautique du chef d\u2019atelier',
    ],
    answerIndex: 1,
    explanation:
      'Un PRA OT couvre les programmes des automates, les projets d\u2019IHM et les configurations des équipements réseau — avec une copie hors ligne inaccessible depuis le réseau, donc inchiffrable.',
  },
  {
    id: 'q-ref-6',
    moduleId: 'referentiels',
    prompt: 'Quels sont les délais de notification NIS2 pour un incident significatif ?',
    options: [
      '7 jours puis 30 jours',
      '24 h (alerte précoce), 72 h (notification détaillée), 1 mois (rapport final)',
      '48 h puis 2 semaines',
      'Aucun délai : la notification est facultative',
    ],
    answerIndex: 1,
    explanation:
      'NIS2 impose une alerte précoce sous 24 h, une notification d\u2019incident détaillée sous 72 h et un rapport final sous un mois, auprès de l\u2019autorité nationale (l\u2019ANSSI en France).',
  },
  {
    id: 'q-risk-1',
    moduleId: 'analyse-risque',
    prompt: 'Qu’apporte le CyberPHA par rapport à un HAZOP classique ?',
    options: [
      'Il remplace entièrement l’analyse des dangers procédé',
      'Il ajoute l’attaque délibérée comme cause initiatrice, capable de défaillances multiples simultanées',
      'Il ne concerne que les systèmes bureautiques',
      'Il supprime le besoin de barrières physiques',
    ],
    answerIndex: 1,
    explanation:
      'Le CyberPHA reprend la logique HAZOP/LOPA en y ajoutant la cause cyber : un attaquant peut provoquer plusieurs défaillances à la fois et masquer les alarmes.',
  },
  {
    id: 'q-risk-2',
    moduleId: 'analyse-risque',
    prompt: 'Quelle barrière reste efficace même si tout le réseau de l’usine est compromis ?',
    options: [
      'L’alarme logicielle de l’IHM',
      'Le SIS programmable',
      'Un disque de rupture ou une soupape de sûreté mécanique',
      'La règle de détection du SIEM',
    ],
    answerIndex: 2,
    explanation:
      'Les barrières physiques non programmables ne dépendent d’aucun logiciel : elles agissent quel que soit l’état des systèmes numériques.',
  },
  {
    id: 'q-risk-3',
    moduleId: 'analyse-risque',
    prompt: 'Dans l’IEC 62443-3-2, que produit l’évaluation détaillée du risque pour chaque zone ?',
    options: [
      'Un Security Level cible (SL-T)',
      'Un score CVSS',
      'Un plan de continuité d’activité',
      'Une liste de mots de passe',
    ],
    answerIndex: 0,
    explanation:
      'L’évaluation détaillée (ZCR 5) fixe un SL-T par zone, consigné ensuite dans les exigences de cybersécurité (CRS).',
  },
  {
    id: 'q-risk-4',
    moduleId: 'analyse-risque',
    prompt: 'Qui approuve les exigences de cybersécurité (ZCR 7) et porte le risque résiduel ?',
    options: [
      'L’intégrateur',
      'Le fabricant de l’automate',
      'L’autorité nationale',
      'Le propriétaire de l’actif (exploitant)',
    ],
    answerIndex: 3,
    explanation:
      'L’IEC 62443-3-2 confie l’approbation au propriétaire de l’actif, responsable du risque résiduel.',
  },
  {
    id: 'q-risk-5',
    moduleId: 'analyse-risque',
    prompt: 'Quel atelier d’EBIOS Risk Manager met en évidence les tiers (mainteneurs, intégrateurs) comme vecteurs ?',
    options: [
      'Atelier 1 : socle de sécurité',
      'Atelier 3 : scénarios stratégiques',
      'Atelier 5 : traitement du risque',
      'Aucun, EBIOS RM ignore l’écosystème',
    ],
    answerIndex: 1,
    explanation:
      'L’atelier 3 cartographie l’écosystème et ses parties prenantes, souvent chemin d’accès privilégié vers l’OT.',
  },
  {
    id: 'q-vuln-1',
    moduleId: 'vulnerabilites-ot',
    prompt: 'Que mesure le score CVSS de base ?',
    options: [
      'La gravité intrinsèque d’une vulnérabilité, indépendamment de votre contexte',
      'La probabilité d’exploitation dans les 30 jours',
      'Le coût de correction',
      'L’exposition de votre site à Internet',
    ],
    answerIndex: 0,
    explanation:
      'Le score de base ignore votre architecture : il faut le compléter par l’exposition, l’exploitation avérée et la conséquence procédé.',
  },
  {
    id: 'q-vuln-2',
    moduleId: 'vulnerabilites-ot',
    prompt: 'Que signale la présence d’une vulnérabilité dans le catalogue KEV de la CISA ?',
    options: [
      'Qu’aucun correctif n’existe',
      'Que le fabricant a abandonné le produit',
      'Que son exploitation réelle est avérée',
      'Qu’elle ne concerne que l’IT',
    ],
    answerIndex: 2,
    explanation:
      'KEV recense les vulnérabilités effectivement exploitées : sur un actif exposé, c’est une priorité absolue.',
  },
  {
    id: 'q-vuln-3',
    moduleId: 'vulnerabilites-ot',
    prompt: 'Quelles sont les quatre décisions possibles de la méthode SSVC ?',
    options: [
      'Faible, moyen, élevé, critique',
      'Ignorer, reporter, corriger, remplacer',
      'P1, P2, P3, P4',
      'Track, Track*, Attend, Act',
    ],
    answerIndex: 3,
    explanation:
      'SSVC remplace un score par un arbre de décision aboutissant à Track, Track*, Attend ou Act.',
  },
  {
    id: 'q-vuln-4',
    moduleId: 'vulnerabilites-ot',
    prompt: 'Aucun correctif qualifié n’est disponible pour une faille exploitable à distance sur un automate. Que faire ?',
    options: [
      'Installer un correctif non qualifié en production immédiatement',
      'Mettre en place des mesures compensatoires (patch virtuel IPS, segmentation, désactivation du service) et tracer une dérogation',
      'Ne rien faire tant que le fabricant n’a pas publié de correctif',
      'Débrancher définitivement l’automate',
    ],
    answerIndex: 1,
    explanation:
      'Les mesures compensatoires réduisent le risque en attendant une correction qualifiée, avec une dérogation datée et réexaminée.',
  },
  {
    id: 'q-vuln-5',
    moduleId: 'vulnerabilites-ot',
    prompt: 'Pourquoi l’inventaire des versions de firmware est-il indispensable à la gestion des vulnérabilités ?',
    options: [
      'Pour savoir si un avis de sécurité concerne réellement vos équipements',
      'Pour calculer le score CVSS',
      'Pour obtenir la garantie fabricant',
      'Il n’est pas nécessaire en OT',
    ],
    answerIndex: 0,
    explanation:
      'Sans inventaire précis des produits et versions, impossible de savoir quels avis vous concernent.',
  },
  {
    id: 'q-menace-1',
    moduleId: 'menaces-actuelles',
    prompt: 'Quel protocole Industroyer2 utilisait-il pour agir sur les disjoncteurs (2022) ?',
    options: [
      'Modbus TCP',
      'BACnet',
      'IEC 60870-5-104',
      'MQTT',
    ],
    answerIndex: 2,
    explanation:
      'Industroyer2 envoyait des commandes IEC-104 avec une configuration propre à la cible, accompagnées de l’effaceur CaddyWiper.',
  },
  {
    id: 'q-menace-2',
    moduleId: 'menaces-actuelles',
    prompt: 'Quelle particularité distingue la boîte à outils Pipedream (Incontroller) ?',
    options: [
      'Elle visait uniquement des postes Windows',
      'Elle a été découverte avant d’avoir été employée contre une cible',
      'Elle a provoqué un black-out en Europe',
      'Elle chiffrait les données contre rançon',
    ],
    answerIndex: 1,
    explanation:
      'L’avis conjoint d’avril 2022 a révélé Pipedream avant son emploi ; elle visait notamment Modicon, Omron Sysmac NX et des serveurs OPC UA.',
  },
  {
    id: 'q-menace-3',
    moduleId: 'menaces-actuelles',
    prompt: 'Comment CyberAv3ngers a-t-il compromis des automates Unitronics fin 2023 ?',
    options: [
      'Par une faille zero-day très sophistiquée',
      'Par une clé USB infectée',
      'Par la chaîne d’approvisionnement du fabricant',
      'Équipements exposés sur Internet avec mot de passe par défaut',
    ],
    answerIndex: 3,
    explanation:
      'Aucune sophistication : exposition directe et mot de passe par défaut, d’où les recommandations de l’avis CISA AA23-335A.',
  },
  {
    id: 'q-menace-4',
    moduleId: 'menaces-actuelles',
    prompt: 'Que faisait FrostyGoop lors de l’attaque de janvier 2024 à Lviv ?',
    options: [
      'Il envoyait des commandes Modbus TCP à des contrôleurs de chauffage ENCO',
      'Il chiffrait les serveurs de facturation',
      'Il volait des plans industriels',
      'Il attaquait les réseaux Wi-Fi des immeubles',
    ],
    answerIndex: 0,
    explanation:
      'FrostyGoop utilisait Modbus TCP pour agir sur des contrôleurs ENCO : plus de 600 immeubles privés de chauffage environ 48 heures.',
  },
  {
    id: 'q-menace-5',
    moduleId: 'menaces-actuelles',
    prompt: 'Qu’est-ce qui caractérise le mode opératoire de Volt Typhoon ?',
    options: [
      'Des rançongiciels très bruyants',
      'Des défacements de sites web',
      'Le living off the land avec des outils légitimes et des comptes valides, pour un pré-positionnement durable',
      'L’attaque exclusive des automates Siemens',
    ],
    answerIndex: 2,
    explanation:
      'Volt Typhoon utilise les outils présents et des routeurs SOHO compromis pour rester discret et pré-positionné, ce qui impose une détection comportementale.',
  },
];

/** Banque de questions de tous les modules, rattachées par `moduleId`. */
export const QUIZ_QUESTIONS: QuizQuestion[] = [...CORE_QUESTIONS, ...EXTRA_QUESTIONS];
