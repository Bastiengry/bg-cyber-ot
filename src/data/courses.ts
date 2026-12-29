import {
  EXIGENCES_62443_MODULE,
  PROGRAMME_62443_MODULE,
  SANS_FIL_CAPTEURS_MODULE,
  WINDOWS_LINUX_MODULE,
} from './courses-certif';
import { DMZ_MODULE } from './courses-dmz';
import { PROFESSIONAL_MODULES } from './courses-metier';
import { TECHNICAL_MODULES } from './courses-technique';

/** Schéma en couches : `links[i]` décrit le passage entre les couches i et i + 1. */
export type LessonDiagram = {
  caption: string;
  layers: { title: string; detail: string; tone: 'accent' | 'amber' | 'blue' | 'red' }[];
  links: string[];
};

/** Leçon : paragraphes à lire puis points clés « À retenir ». */
export type Lesson = {
  id: string;
  title: string;
  duration: string;
  diagram?: LessonDiagram;
  body: string[];
  keyPoints: string[];
};

/** Module de cours : suite de leçons validée par un quiz (même `id`). */
export type CourseModule = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  level: 'Débutant' | 'Intermédiaire' | 'Avancé';
  lessons: Lesson[];
};

const CORE_MODULES: CourseModule[] = [
  {
    id: 'fondamentaux-ot',
    title: 'Fondamentaux des environnements OT',
    subtitle: 'Ce qui distingue un site industriel d\u2019un SI classique',
    emoji: '🏭',
    level: 'Débutant',
    lessons: [
      {
        id: 'it-vs-ot',
        title: 'IT vs OT : deux mondes, deux priorités',
        duration: '8 min',
        body: [
          'L\u2019OT (Operational Technology) désigne l\u2019ensemble des systèmes qui pilotent le monde physique : automates (PLC/RTU), SCADA, IHM, instruments de mesure. L\u2019IT protège les données ; l\u2019OT protège des procédés dont un dysfonctionnement peut casser une machine, couper l’eau potable, voire blesser des personnes.',
          'Cette différence inverse la triade classique de la sécurité. En IT, on raisonne CIA : confidentialité, intégrité, disponibilité. En OT, l\u2019ordre devient AIC : d\u2019abord la disponibilité et la sûreté de fonctionnement, puis l\u2019intégrité des commandes, et enfin la confidentialité. Un chiffrement qui retarde une commande de soupape de 40 ms est un échec, pas une victoire.',
          'Conséquence pratique : impossible d\u2019arrêter un four verrier pour patcher un serveur Windows 2012 ; un redémarrage peut coûter des centaines de milliers d\u2019euros et des semaines de remise en qualité. Toute la discipline de la cyber-OT consiste à sécuriser sans casser l\u2019exploitation : fenêtres d\u2019arrêt planifiées, bascules en mode manuel, environnement de test.',
          'Dernier point souvent sous-estimé : la durée de vie. Un SI bureautique se renouvelle en 3 à 5 ans ; une cuve, un automate ou une IHM reste en service 20 ou 30 ans. Vous serez forcément amenés à protéger des machines conçues avant que la cybersécurité n\u2019existe.',
        ],
        keyPoints: [
          'OT = bien physique : un incident peut causer des dégâts matériels ou humains.',
          'Priorités OT : Dispo > Intégrité > Confidentialité (AIC).',
          'Les correctifs ne s\u2019appliquent que sur fenêtres d\u2019arrêt, jamais à chaud sans justification.',
          'Durée de vie des équipements : 20-30 ans, équipements anciens inévitables.',
        ],
      },
      {
        id: 'composants',
        title: 'La chaîne d\u2019automatisation et ses composants',
        duration: '10 min',
        body: [
          'Au niveau 0, les capteurs et actionneurs : sondes de température, vannes, variateurs, moteurs. Ils parlent en boucles électriques 4-20 mA, Modbus RTU sur RS-485, IO-Link, HART, ou PROFINET.',
          'Au niveau 1, les automates : PLC (Siemens S7, Schneider M340/M580, Allen-Bradley ControlLogix) et RTU pour les sites distants (postes de transformation, stations de pompage). L\u2019automate exécute une boucle cyclique déterministe : lecture des entrées, exécution du programme (ladder, ST, FBD), écriture des sorties, quelques millisecondes, indépendamment du réseau.',
          'Au niveau 2, la supervision : IHM locales, postes SCADA (WinCC, Citect, iFix, Ignition) et les objets connectés aux automates en polling. Au niveau 3, l\u2019historian (base de données de mesures, souvent Wonderware ou PI System), le MES qui fait le lien avec la production, le serveur d\u2019ingénierie qui déploie les projets automates.',
          'Ce vocabulaire n\u2019est pas décoratif : c\u2019est la langue des rapports d\u2019incident et des cahiers des charges. « Un attaquant a compromis le jump server de la DMZ et poussé un projet d\u2019ingénierie vers le PLC via le port 102 » signifie précisément que le serveur qui déploie les programmes a été utilisé comme relais pour reprogrammer les automates.',
        ],
        keyPoints: [
          'Niveau 0 : capteurs/actionneurs. Niveau 1 : PLC/RTU. Niveau 2 : IHM/SCADA. Niveau 3 : historian/MES.',
          'L\u2019automate exécute sa logique en local : couper le réseau ne l\u2019arrête pas, mais aveugle la supervision.',
          'Le serveur d\u2019ingénierie est l\u2019équipement le plus critique pour la maîtrise des programmes.',
        ],
      },
      {
        id: 'contraintes',
        title: 'Temps réel, safety et cyber-sécurité',
        duration: '7 min',
        body: [
          'Un automate est déterministe : il répond en millisecondes. Beaucoup de protocoles OT n\u2019ont donc ni chiffrement ni retransmission type TCP complexe ; on privilégie la latence contrôlée. Ajouter un pare-feu applicatif profond au milieu d\u2019une boucle de régulation peut la désynchroniser  : on place ses filtres avec mesure, sur les flux inter-zones, pas entre un capteur et son automate.',
          'La sécurité fonctionnelle (safety) est un domaine distinct mais connexe : arrêts d\u2019urgence, soupapes de sécurité, SIS (Safety Instrumented System) certifiés SIL selon l\u2019IEC 61511. La cyber-sécurité doit préserver la safety : c\u2019est exactement la leçon de TRITON, qui a visé des contrôleurs de sécurité pour les rendre muets avant une attaque du procédé.',
          'Retenez aussi le concept de mode manuel et de mode dégradé : en cas d\u2019incident cyber, les équipes doivent pouvoir revenir à un pilotage local, hors réseau. Ça se prépare et se répète, comme un exercice incendie.',
        ],
        keyPoints: [
          'Le temps réel contraint le placement des équipements de sécurité.',
          'Safety (IEC 61511, SIL) ≠ sécurité cyber, mais la cyber doit défendre la safety.',
          'Le mode manuel est le plan B de dernière défense : connaître les procédures locales.',
        ],
      },
    ],
  },
  {
    id: 'protocoles-industriels',
    title: 'Protocoles industriels',
    subtitle: 'Modbus, DNP3, S7comm, OPC UA : le langage des automates',
    emoji: '🔌',
    level: 'Débutant',
    lessons: [
      {
        id: 'modbus',
        title: 'Modbus : le protocole que tout attaquant connaît',
        duration: '10 min',
        body: [
          'Modbus date de 1979. C\u2019est un client-serveur rudimentaire : un maître (SCADA, IHM) interroge des esclaves (automates) par des codes fonctions. FC1 lit les bobines, FC3 lit les registres de tenue, FC5 écrit une bobine, FC6 écrit un registre, FC15/16 écrit par groupes. Simple, universel, et totalement dépourvu d\u2019authentification : n\u2019importe qui sur un segment peut lire… et écrire.',
          'Sur TCP, Modbus occupe le port 502. Une trame tient en une poignée d\u2019octets : identifiant d\u2019unité, code fonction, adresse, valeur. Un seul paquet suffit à arrêter une pompe : FC5, bobine numéro 4000, valeur 0. C\u2019est pourquoi tout analyseur de trafic OT commence par tracer les codes fonctions d\u2019écriture par adresse source.',
          'Ce que ça implique pour vous : segmentation et filtrage strict. Le maître Modbus vit dans la salle de contrôle seulement ; personne ne doit pouvoir écrire dans un automate depuis le réseau bureautique, ni depuis un PC portable de maintenance non déclaré.',
        ],
        keyPoints: [
          'Modbus est non authentifié : lecture ET écriture ouverts à tous sur le segment.',
          'FC5/FC6/FC15/FC16 = écritures : les surveiller en priorité.',
          'Port TCP 502, trames minuscules, identification par IP source.',
        ],
      },
      {
        id: 'dnp3-s7',
        title: 'DNP3, S7comm et EtherNet/IP',
        duration: '9 min',
        body: [
          'DNP3 est le standard des utilities (électricité, eau). Plus riche que Modbus : horodatage des événements, file d\u2019attente, contre-appels. Il prévoit une sécurisation optionnelle (DNP3-SA : authentification des commandes, sans chiffrement), encore rarement déployée dans les réseaux réels.',
          'S7comm est le protocole propriétaire de Siemens (port TCP 102). Il permet, outre la lecture/écriture de variables, le téléchargement de programmes et de blocs de données (DB). C’est ce canal que Stuxnet a détourné pour injecter ses blocs dans des S7-300 et S7-400 : le protocole n’a pas été « cassé », il a été employé normalement depuis un poste d’ingénierie déjà compromis.',
          'EtherNet/IP (Rockwell, ports 44818 et 2222) et PROFINET dominent les usines. CIP, la couche applicative, embarque une authentification optionnelle (CIP Security) : encore une fois, standard prévu, déploiement rare.',
        'Le pattern à retenir : les protocoles modernes offrent des mécanismes de sécurité, mais la base installée — des années de fenêtres de maintenance manquées — les a très rarement activés. En audit, « le protocole le supporte » n\u2019est pas, en soi, une conclusion.',
        ],
        keyPoints: [
          'DNP3 : utilities, événements horodatés, sécurisation optionnelle rarement active.',
          'S7comm (port 102) permet le rechargement de programmes : cible de choix.',
          'Les standards prévoient la sécurité ; les installations réelles rarement.',
        ],
      },
      {
        id: 'opc-ua',
        title: 'OPC UA et la convergence IT/OT',
        duration: '7 min',
        body: [
          'OPC UA est le protocole de passage entre l\u2019OT et le monde IT : historians, MES, analytics. Il est authentifié et chiffrable (certificats X.509, signatures de messages), modélise les données en arborescence d\u2019objets et devient le standard d\u2019interopérabilité jusqu\u2019au temps réel (OPC UA over TSN).',
          'C\u2019est aussi la porte d\u2019entrée favorite des flux OT vers l\u2019extérieur : cloud, télémaintenance, data lakes. Chaque lien OPC UA sortant de la DMZ doit être explicité : qui parle à qui, avec quels certificats, au bénéfice de quel usage métier. La règle de contrôle : un flux inconnu est un flux interdit.',
          'En parallèle, la convergence IT/OT réduit les différences technologiques : Linux embarqué, containers, TLS… Cela attire des attaquants classiques avec des techniques bureautiques (phishing, VPN, RDP dump). Vos défenses OT doivent donc couvrir tout le cycle d\u2019attaque, pas seulement les automates.',
        ],
        keyPoints: [
          'OPC UA : sécurisable, mais multiplicant les flux vers l\u2019IT et le cloud.',
          'Chaque flux OT → extérieur est un risque à justifier.',
          'La convergence IT/OT étend la surface d\u2019attaque au-delà des protocoles industriels.',
        ],
      },
    ],
  },
  {
    id: 'attaques-marquantes',
    title: 'Attaques marquantes',
    subtitle: 'Stuxnet, Industroyer, TRITON : ce qu\u2019elles nous ont appris',
    emoji: '💥',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'stuxnet',
        title: 'Stuxnet (2010) : le sabotage ciblé',
        duration: '9 min',
        body: [
          'Stuxnet est la première arme cyber connue qui a détruit du matériel physique : environ 1000 centrifugeuses iraniennes, en les sur-régulant par à-coups tout en affichant des valeurs normales aux opérateurs. Cible : automates Siemens S7-417 et S7-315, via un projet d\u2019ingénierie infecté sur les postes Step 7.',
          'Trois enseignements. Un : un attaquant patient et bien financé franchira l\u2019air gap — ici par clé USB, dans un contexte de maintenance. Deux : le mensonge des capteurs (fausses données en retour) est la marque du sabotage avancé ; la supervision ne voyait rien. Trois : l\u2019hygiène de base aurait détecté la propagation longtemps avant l\u2019effet : un ver qui se réplique sur XP via un partage réseau, ça se repère.',
          'Pour la détection : surveillez les écritures dans les programmes d\u2019automates (téléchargements de blocs), les accès anormaux aux serveurs d\u2019ingénierie, et les incohérences entre capteurs physiques redondants.',
        ],
        keyPoints: [
          'L\u2019air gap ne protège pas d\u2019un attaquant déterminé (USB, maintenance).',
          'Fausses mesures = signature du sabotage sophistiqué (mimicry).',
          'Les téléchargements d\u2019ingénierie vers les PLC sont des événements à alerter.',
        ],
      },
      {
        id: 'industroyer',
        title: 'Industroyer (2016) : le kill switch du réseau électrique',
        duration: '8 min',
        body: [
          'Le 17 décembre 2016, un poste de transport électrique au nord de Kiev perd le contrôle de ses disjoncteurs : une partie de la capitale est privée de courant pendant environ une heure. Le malware Industroyer (CrashOverride) implémente nativement IEC 101, IEC 104, IEC 61850 et OPC DA — les protocoles électriques standards. Il envoie des commandes d\u2019ouverture, puis s\u2019efface et brouille l\u2019infrastructure.',
          'Point décisif : contrairement à Stuxnet, Industroyer n\u2019est pas spécifique à un site. C\u2019est un cadre réutilisable : donner la bonne adresse IEC 104 à un nouveau malware et il s\u2019adapte. La défense passe par le filtrage inter-zones (seuls les SCADA désignés parlent aux RTU), l\u2019alerte sur des commandes d\u2019ouverture hors horaires de maintenance, et surtout la maîtrise des accès distants.',
          'Le retour d\u2019expérience ukrainien (2015 et 2016) montre aussi la chaîne complète : phishing → vol de mots de passe → VPN d\u2019accès distant compromis → traversée de la DMZ → commandes. Chaque maillon isolé était corrigeable.',
        ],
        keyPoints: [
          'Industroyer est un cadre attaqueur multi-protocoles, réutilisable.',
          'Filtrer strictement qui parle aux RTU et alerter sur les commandes anormales.',
          'La chaîne d\u2019attaque classique : phishing → VPN → DMZ → protocole.',
        ],
      },
      {
        id: 'triton',
        title: 'TRITON et Oldsmar : viser la sécurité et les citoyens',
        duration: '8 min',
        body: [
          'TRITON/TRISIS (2017, usine pétrochimique saoudienne) a visé des contrôleurs de sécurité Schneider (SIS) pour les faire échouer (fail-safe critique), ouvrant la voie à un sabotage du procédé. C\u2019est l\u2019attaque de référence contre la couche safety : la cyber-sécurité doit couvrir les systèmes d\u2019arrêt d\u2019urgence, pas seulement la régulation.',
          'L\u2019incident d\u2019Oldsmar (Floride, 2021) illustre la menace sur les infrastructures civiles : un opérateur voit, en direct, une session d\u2019accès distant modifier un réglage (soude, passage à un niveau dangereux). L\u2019équipe a annulé l\u2019action ; pas de dommage. Mais les conditions : mot de passe partagé, accès distant TeamViewer exposé, absence de verrouillage à double personne (règle des quatre yeux sur les modifications sensibles).',
          'Ces cas font émerger les réflexes de base : MFA sur tout accès distant OT, principe du quatre yeux pour les écritures sensibles, alerting temps réel sur les modifications de paramètres de procédé, et plans de secours manuels testés.',
        ],
        keyPoints: [
          'Les systèmes de sécurité (SIS) sont des cibles : TRITON les a rendus indisponibles.',
          'Oldsmar : accès distant mal sécurisé + modifications sans double validation.',
          'Contre-mesures : MFA, règle des quatre yeux, alerting temps réel, procédures manuelles.',
        ],
      },
    ],
  },
  {
    id: 'architecture-securisee',
    title: 'Architecture sécurisée',
    subtitle: 'Purdue, zones et conduits, DMZ industrielle',
    emoji: '🏗️',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'purdue',
        title: 'Le modèle de Purdue et la segmentation',
        duration: '9 min',
        body: [
          'Le modèle de Purdue (repris par le modèle de référence de l’IEC 62443-1-1, niveaux 0 à 5) structure un site industriel en étages cloisonnés : niveau 0/1 (procédé et automates), niveau 2 (supervision), niveau 3 (exploitation : historian, MES, domaine AD industriel), puis la DMZ industrielle (niveau 3.5) et enfin IT (niveaux 4/5).',
          'Chaque passage entre niveaux traverse un point de contrôle unique : pare-feu. Le flux est toujours explicite : un SCADA parle à ses automates, pas l\u2019inverse ; l\u2019historian collecte, mais ne commande pas. En audit, la première question est « qui parle à qui, sur quel port, dans quel sens ? ». Si personne ne le sait, c\u2019est un plan d\u2019action instantané.',
          'La segmentation ne s\u2019arrête pas au pare-feu : VLANs par cellule de production, routes inter-VLAN interdites par défaut, pas d\u2019interface directe entre les postes opérateurs et Internet. Un attaquant qui gagne un poste bureautique doit buter sur une frontière marquée et journalisée.',
        ],
        keyPoints: [
          'Purdue 0-1-2-3 + DMZ 3.5 + IT 4-5, flux nommés et unidirectionnels au besoin.',
          'Un seul point de contrôle entre niveaux ; pas de flux implicites.',
          'La segmentation s\u2019appuie sur VLANs, ACLs et pare-feu, jamais sur un seul équipement.',
        ],
      },
      {
        id: 'dmz-industrielle',
        title: 'DMZ industrielle, jump hosts et diodes',
        duration: '8 min',
        body: [
          'La DMZ industrielle est la zone tampon entre IT et OT. Elle héberge les services d\u2019échange : miroirs de mise à jour antivirus/Windows Update, broker de fichiers, réplication d\u2019historian à sens unique, serveur d\u2019accès distant (jump host) avec MFA et enregistrement de session.',
          'Le jump host est un point de passage unique, durci, avec un compte nominatif et un enregistrement (RDP/SSH proxyisé, webcam si besoin). Cette seule mesure éradique une typologie entière d\u2019attaques : sans MFA et sans enregistrement, un mot de passe volé dans l\u2019IT traverse librement.',
          'Pour la donnée qui doit sortir (mesures vers le cloud, reporting), la diode de données est l\u2019option forte : unidirectionnelle côté physique (pas de chemin retour), c\u2019est la réponse la plus robuste. Sinon, proxy applicatif avec inspection approfondie des protocoles, et jamais de flux direct Internet ↔ automates.',
        ],
        keyPoints: [
          'DMZ industrielle : services d\u2019échange uniquement, aucun utilisateur final.',
          'Jump host : unique, MFA, session enregistrée, compte nominatif.',
          'Diode de données pour l\u2019export unidirectionnel ; sinon proxy applicatif strict.',
        ],
      },
      {
        id: 'ids-ot',
        title: 'Détection réseau en environnement OT',
        duration: '8 min',
        body: [
          'Les IDS classiques (Snort, Suricata) s\u2019appuient sur des signatures IT ; en OT, ils génèrent du bruit et peinent à analyser un trafic déterministe. Des outils dédiés (Nozomi, Claroty, Dragos) apprennent la topologie, cartographient les automates et alertent sur les déviations du trafic industriel : code fonction d\u2019écriture inattendu, nouvel esclave Modbus, changement de programme.',
          'Deux réflexes de déploiement : capturer aux frontières de zones (SPAN sur les ports des pare-feux, avant les VLANs), et construire des règles d\u2019alerte avec le métier (bassin de sécurité, « une écriture dans l\u2019automate du compteur d\u2019eau = alerte critique »).',
          'Enfin, captez aussi la partie basse (niveau 0/1) : beaucoup d\u2019attaques en environnement OT se passent au niveau des trames série ou de PROFINET ; les pièges (honeypots) soigneusement placés, comme une IHM bidon, dressent la liste des scans et des connexions indiscrètes.',
        ],
        keyPoints: [
          'IDS OT : cartographie automatique + détection de déviations de protocoles.',
          'Capturer aux frontières de zones ; alerter en vocabulaire métier.',
          'Surveiller aussi le niveau 0/1 (trames série, PROFINET).',
        ],
      },
    ],
  },
  {
    id: 'durcissement',
    title: 'Durcissement des composants',
    subtitle: 'Automates, IHM, postes : réduire la surface, gérer le cycle de vie',
    emoji: '🔒',
    level: 'Avancé',
    lessons: [
      {
        id: 'inventaire',
        title: 'Inventaire et cartographie : on ne protège pas l\u2019inconnu',
        duration: '6 min',
        body: [
          'Le premier livrable d\u2019un programme cyber-OT est un inventaire exact : automates, RTU, IHM, serveurs, commutateurs, avec modèle, firmware, VLAN, localisation, criticité, propriétaire métier. Les outils IDS OT et des scans passifs (pas de scan actif agressif sur des automates, plusieurs modèles crashent lors d\u2019un scan nmap classique).',
          'Cet inventaire nourrit le reste : matrice de flux, durée de vie, confrontation des firmwares aux CVE (CISA ICS Advisories), plan de segmentation. Il doit être maintenu à jour à chaque évolution projet — c\u2019est un processus, pas un document.',
        ],
        keyPoints: [
          'Inventaire sans actif oublié : capteurs IIoT, impression 3D, automates temporaires.',
          'Scan passif ou manuel : jamais de scan actif agressif sur le cœur du procédé.',
          'Source de vérité vivante, alignée sur les évolutions de production.',
        ],
      },
      {
        id: 'comptes-acces',
        title: 'Comptes, mots de passe et authentification',
        duration: '8 min',
        body: [
          'Le constat d\u2019audit le plus fréquent : des comptes d\u2019automates en défaut usine, des mots de passe communs sur tout le parc, des sessions partagées entre équipes de quart. Or les automates modernes (S7-1500, M580 avec module de cybersécurité) supportent l\u2019authentification des clients, la protection des blocs et la limite des commandes de maintenance.',
          'Bonne pratique : comptes nominatifs pour l\u2019ingénierie, comptes de service documentés, suppression des accès anonymes, rotation des secrets à chaque départ, coffre-fort partagé supervisé pour les secrets d\u2019urgence. Sans oublier la règle des quatre yeux sur toute modification de programme ou de consigne sensible.',
          'Côté postes : IHM durcies (pas d\u2019applicatifs bureautiques, pas de comptes admin), AppLocker ou équivalent, et les PC portables de maintenance traités comme des vecteurs : antivirus, scan avant et après intervention, station dédiée pour les mises à jour.',
        ],
        keyPoints: [
          'Constater et éradiquer les comptes défaut/usine et le tout-partagé.',
          'Activer les protections natives des automates (authentification, protection des blocs).',
          'Les PC de maintenance sont un vecteur d\u2019attaque majeur : les encadrer.',
        ],
      },
      {
        id: 'patchs-sauvegardes',
        title: 'Correctifs, sauvegardes et gestion de crise',
        duration: '8 min',
        body: [
          'Impossible de patcher comme en IT. La stratégie : classer les équipements par criticité, suivre les advisories ICS de CISA et les CVE des éditeurs, prioriser les correctifs exploitables dans le monde physique des fenêtres d\u2019arrêt, et documenter les compensations quand on ne peut pas patcher (filtrage strict, retrait du flux, IDS focalisé).',
          'Les sauvegardes doivent couvrir tout le cycle : firmwares, projets d\u2019ingénierie (les sources ladder/ST !), configurations d\u2019appareils réseau, images des IHM, bases d\u2019historian. Testez la restauration : un projet d\u2019ingénierie sans source est un projet perdu. Et gardez une copie hors du site, protégée par la sauvegarde 3-2-1.',
          'Enfin, la gestion de crise : qui décide de quelle bascule, comment on isole une zone sans casser le procédé, comment on revient en mode manuel. Ces décisions ne s\u2019improvisent pas : elles se scénarisent (exercices annuels, « Storm » game days) avec exploitation et IT.',
        ],
        keyPoints: [
          'Priorisation par criticité + CVE réellement exploitables, compensations assumées.',
          'Sauvegarder firmwares, projets, configurations ; tester la restauration.',
          'Exercer la gestion de crise avec bascule manuelle et isolement de zones.',
        ],
      },
    ],
  },
  {
    id: 'detection-reponse',
    title: 'Détection et réponse',
    subtitle: 'Voir tôt, comprendre vite, agir sans casser le procédé',
    emoji: '🎯',
    level: 'Avancé',
    lessons: [
      {
        id: 'cas-usage-alertes',
        title: 'Cas d\u2019usage d\u2019alertes qui comptent',
        duration: '8 min',
        body: [
          'Le SOC d\u2019un site OT doit vivre avec des règles simples et déterminantes : écriture Modbus/s7comm depuis une source non répertoriée ; téléchargement d\u2019un programme vers un automate hors fenêtre de maintenance ; nouvelle adresse MAC industrielle (nouveaux équipements auto-déclarés ou spoof) ; session d\u2019accès distant depuis un pays ou un réseau jamais vu ; arrêt d\u2019un agent EDR sur un poste opérateur ; incohérence entre mesures redondantes.',
          'Chaque alerte doit déclencher une procédure : qui appeler, quel premier geste technique, à partir de quand isoler. Une alerte sans réponse opérable n\u2019a aucune valeur : on privilégie la précision plutôt que le volume.',
        ],
        keyPoints: [
          'Écritures non déclarées, changements de programme, MAC inconnues : alertes de base.',
          'Chaque alerte = procédure nommée (qui, quoi, seuil d\u2019escalade).',
          'Précision > volume : une alerte ignorée est plus dangereuse que pas d\u2019alerte.',
        ],
      },
      {
        id: 'journaux-siem',
        title: 'Journaux et SIEM en environnement OT',
        duration: '7 min',
        body: [
          'Les automates ne journalisent presque rien de natif ; il faut collecter côté superviseur, pare-feux, jump hosts, serveurs Windows (Sysmon), et les flux réseau à l\u2019aide de sondes passives. Les journaux partent vers un SIEM — idéalement un SIEM dédié par zone ou une architecture en deux étages (collecte OT locale, centralisation DMZ) pour ne pas ouvrir de flux continu vers l\u2019IT.',
          'Attention à la conservation : beaucoup d\u2019appareils OT limitent les logs (flux rotatifs à 1000 entrées) et tolèrent mal un agent lourd. On agrège en local via des collecteurs légers (rsyslog, syslog-ng) plutôt que d\u2019instrumenter directement les machines.',
        ],
        keyPoints: [
          'Collecter là où les logs existent (pare-feux, Windows, superviseurs), sonder le réseau.',
          'Architecture en deux étages pour éviter les flux continus IT → OT.',
          'Agents légers et collecteurs : ne jamais instrumenter lourdement un automate.',
        ],
      },
      {
        id: 'playbook',
        title: 'Réponse à incident : agir sans casser le procédé',
        duration: '9 min',
        body: [
          'Un playbook OT assume la contrainte dominante : le procédé continue de tourner. On ne « coupe tout » pas par défaut. Isoler une cellule, basculer un poste en manuel, couper un flux DMZ : tout cela s\u2019organise en amont, avec l\u2019exploitant, dans un vocabulaire commun (RACI, critères de décision, seuils).',
          'Un bon playbook comporte : déclencheur, rôles (coordinateur cyber, responsable production, soutien IT), gestes immédiats (bloquer l\u2019IP source au pare-feu, déconnecter le portable, geler les comptes d\u2019ingénierie), preuves à préserver (captures réseau, images disque), et décision de sortie de crise. Il se teste au moins une fois par an sur le réel, pas sur une diapositive.',
          'Enfin, la confrontation : un jeu de rôle (tabletop) simple avec les opérateurs révèle, en deux heures, tous les trous de l\u2019organisation. C\u2019est l\u2019exercice au meilleur ROI de toute la discipline.',
        ],
        keyPoints: [
          'Ne pas tout couper par défaut : isoler de façon ciblée, avec l’exploitant.',
          'Un playbook = déclencheur, rôles, gestes immédiats, preuves à préserver, critères de sortie.',
          'Tester chaque année : un tabletop de deux heures révèle les trous d’organisation.',
        ],
      },
      {
        id: 'pra-pca-ot',
        title: 'Ransomware en OT : reprendre la main (PRA/PCA)',
        duration: '10 min',
        body: [
          'Un PRA OT ne se r\u00e9sume pas \u00e0 des sauvegardes de serveurs : il faut aussi les programmes des automates (projets TIA Portal, Unity Pro, Studio 5000), les projets d\u2019IHM, les configurations des switches et pare-feux, et les firmwares r\u00e9f\u00e9renc\u00e9s. R\u00e8gle 3-2-1-1-0 adapt\u00e9e \u00e0 l\u2019OT : trois copies, deux supports, une hors site, une hors ligne (inaccessible depuis le r\u00e9seau, donc inchiffrable par un ransomware), z\u00e9ro erreur v\u00e9rifi\u00e9e par des tests de restauration r\u00e9els sur environnement propre.',
          'La reprise s\u2019organise par proc\u00e9d\u00e9, pas par serveur : identifier les lignes critiques, pr\u00e9voir leur red\u00e9marrage s\u00e9quentiel avec v\u00e9rification d\u2019int\u00e9grit\u00e9 des programmes (checksums, comparaison au projet de r\u00e9f\u00e9rence), et assumer un fonctionnement en mode d\u00e9grad\u00e9 ou manuel le temps de la remise en conformit\u00e9. Rebrancher un poste infect\u00e9 \u00ab pour voir \u00bb est le meilleur moyen de rechiffrer le parc d\u00e9j\u00e0 restaur\u00e9 : on ne restaure que depuis des m\u00e9dias valid\u00e9s et des machines reconstruites.',
          'Le PCA (continuit\u00e9) se distingue du PRA (retour \u00e0 la normale) : pouvez-vous piloter la ligne en manuel, consigner par papier, contr\u00f4ler localement sans SCADA ? \u00c7a se r\u00e9p\u00e8te comme un exercice incendie. Danfoss et Colonial Pipeline l\u2019ont montr\u00e9 : ceux qui s\u2019en sortent le mieux sont ceux qui ont pr\u00e9par\u00e9 et test\u00e9 leur mode d\u00e9grad\u00e9, pas ceux qui ont le meilleur antivirus.',
        ],
        keyPoints: [
          'Sauvegarder aussi les programmes automates, IHM et configurations r\u00e9seau : une copie hors ligne.',
          'Reprise par proc\u00e9d\u00e9 critique, int\u00e9grit\u00e9 v\u00e9rifi\u00e9e, restauration uniquement depuis des m\u00e9dias valid\u00e9s.',
          'Mode d\u00e9grad\u00e9 et pilotage manuel test\u00e9s r\u00e9guli\u00e8rement : le vrai PCA.',
        ],
      },
    ],
  },
  {
    id: 'referentiels',
    title: 'Référentiels et normes',
    subtitle: 'IEC 62443, NIST 800-82, MITRE ATT&CK for ICS',
    emoji: '📚',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'iec-62443',
        title: 'IEC 62443 : le référentiel pivot',
        duration: '8 min',
        body: [
          'L\u2019IEC 62443 est LE référentiel international de la cyber-sécurité industrielle. Sa logique en couches : acteurs (propriétaire d\u2019actif, intégrateur, fournisseur), zones et conduits, et des niveaux de sécurité (SL 1 à SL 4) par zone, définis face à des profils d\u2019attaquant (SL2 = attaquant simple à distance, SL3 = attaquant compétent et motivé, SL4 = acteur étatique).',
          'Ce découpage évite l\u2019imprécision : au lieu de dire « sécurisé », on écrit « la zone supervision atteint SL2, avec ces exigences (FR1-FR7) ». Les exigences fonctionnelles FR (identification, contrôle d\u2019accès, intégrité système…) donnent un vocabulaire commun entre exploitation, intégrateur et DSI.',
          'En pratique : tout périmètre nouveau (ligne de production, retrofit) s\u2019appuie sur un cahier des charges 62443 avec SL cible par zone. C\u2019est aussi la référence attendue dans les appels d\u2019offres industriels.',
        ],
        keyPoints: [
          'Zones, conduits et Security Levels (SL1-SL4) : vocabulaire universel.',
          'SL cible par zone, face à un profil d\u2019attaquant explicite.',
          'FR1-FR7 structurent les exigences à obtenir auprès des fournisseurs.',
        ],
      },
      {
        id: 'nist-800-82',
        title: 'NIST SP 800-82 et MITRE ATT&CK for ICS',
        duration: '7 min',
        body: [
          'Le NIST SP 800-82 (rev. 3) est le guide de référence de l\u2019OT au sens large : il transpose le NIST Cybersecurity Framework à l\u2019industriel (Identifier, Protect, Detect, Respond, Recover) avec des architectures types et des cas sectoriels (électricité, eau, pétrochimie).',
          'MITRE ATT&CK for ICS complète la boîte à outils : il catégorise les techniques observées en environnement industriel (commandes autorisées envoyées hors fenêtre, altération des données de supervision, rechargement de blocs…) avec des études de cas réels. Utile pour écrire des règles de détection à partir de techniques réellement observées.',
        ],
        keyPoints: [
          '800-82 : déclinaison opérationnelle du NIST CSF pour l\u2019OT.',
          'ATT&CK for ICS : catalogue de techniques + études de cas réels.',
          'Combiner référentiel (objectifs) et ATT&CK (techniques) pour un programme complet.',
        ],
      },
      {
        id: 'nis2-gouvernance',
        title: 'NIS2 et la gouvernance',
        duration: '6 min',
        body: [
          'La directive NIS2 impose, pour les entités essentielles et importantes (énergie, eau, santé, transport, chimie…), une gestion des risques cyber formalisée : politiques approuvées par la direction, gestion des incidents avec notification sous 24 h (alerte précoce) et 72 h (rapport), gestion de la chaîne d\u2019approvisionnement (fournisseurs de maintenance inclus), et responsabilisation personnelle des dirigeants.',
          'Pour un exploitant industriel, NIS2 se concrétise souvent par : cartographie OT à jour, registre des incidents, plan de réponse testé (les exercices sont exigés), et clauses cyber dans les contrats intégrateurs et de maintenance. La conformité n\u2019est pas la sécurité, mais elle force la structure qui la rend possible.',
        ],
        keyPoints: [
          'NIS2 : gouvernance formelle, notification 24 h / 72 h, supply chain.',
          'Exercices de crise exigés ; responsabilité de la direction.',
          'La conformité ne remplace pas la sécurité : elle l\u2019encadre.',
        ],
      },
      {
        id: 'nis2-notification',
        title: 'NIS2 : entités, obligations et notification',
        duration: '8 min',
        body: [
          'NIS2 distingue deux populations : les entités essentielles (EE) et les entités importantes (EI), classées par secteur et par taille. Énergie, eau, santé, transport, chimie, déchets, agroalimentaire, fabrication de produits critiques, mais aussi fournisseurs numériques. En France, la loi n° 2026-1234 du 23 décembre 2026 transpose la directive, avec l\u2019ANSSI comme autorité nationale ; ses décrets d\u2019application restent à paraître (voir le module « Cadre français »). Un site industriel de taille moyenne dans l\u2019énergie, l\u2019eau ou la chimie a de fortes chances d\u2019être concerné.',
          'Les obligations tiennent en deux piliers : d\u2019une part des mesures de gestion des risques proportionnées (analyse de risques, politique de sécurité approuvée par la direction, gestion des incidents, continuité, chaîne d\u2019approvisionnement, sécurité des réseaux et de l\u2019information) ; d\u2019autre part la notification des incidents significatifs à l\u2019autorité nationale (l\u2019ANSSI, via le CERT-FR en France) : alerte précoce sous 24 heures, notification détaillée sous 72 heures, rapport final sous un mois. La direction est personnellement responsable.',
          'Les sanctions sont dissuasives : jusqu\u2019à 10 M€ ou 2 % du chiffre d\u2019affaires mondial pour les entités essentielles (7 M€ ou 1,4 % pour les importantes), plus les audits et injonctions de l\u2019autorité. Concrètement pour un ingénieur OT : tenir la cartographie à jour, documenter les incidents même mineurs, connaître la procédure de notification de son entreprise et participer aux exercices de crise que NIS2 exige des entités essentielles.',
        ],
        keyPoints: [
          'EE/EI par secteur et taille : la majorité des sites industriels importants sont visés.',
          'Notification ANSSI : 24 h alerte précoce, 72 h notification détaillée, 1 mois rapport final.',
          'Sanctions jusqu\u2019à 10 M€ ou 2 % du CA mondial ; responsabilité personnelle des dirigeants.',
        ],
      },
    ],
  },

  {
    id: 'modbus-tcp',
    title: 'Modbus/TCP en profondeur',
    subtitle: 'Trames, registres, absence de sécurité et durcissement du protocole le plus répandu',
    emoji: '🔌',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'modbus-fil-trame',
        title: 'Sur le fil : MBAP, codes fonction et registres',
        duration: '9 min',
        body: [
          'Une trame Modbus/TCP commence par un en-tête MBAP de 7 octets : identifiant de transaction (2), identifiant de protocole (2, toujours 0), longueur (2) et identifiant d’unité (1). Suit la PDU : un code fonction (FC) sur 1 octet puis les données. FC 1/2 lisent des bits (bobines, entrées discrètes), FC 3/4 lisent des mots (registres holding, registres d’entrée), FC 5/6 écrivent un bit ou un mot, FC 15/16 écrivent en bloc. Les réponses d’erreur portent le FC + 0x80 et un code d’exception : 01 fonction illégale, 02 adresse illégale, 06 esclave occupé.',
          'La numérotation des registres est un piège classique : l’adresse « 40001 » de la documentation est une convention humaine (bloc 4xxxx = registres holding), la vraie adresse sur le fil est l’offset 0. De nombreux incidents de debug — et de nombreuses erreurs d’attaque — viennent de ce décalage d’un. Lire le registre 100 en FC3, c’est demander offset 100, soit le « 40101 » de la doc.',
          'Sur le réseau, une session Modbus se réduit souvent à du polling : le maître (superviseur) interroge en boucle quelques dizaines de registres toutes les 100 à 1000 ms. Cette régularité est une mine d’or pour la détection : toute rupture du rythme, tout FC jamais vu, toute écriture hors fenêtre planifiée saute aux yeux d’un parseur passif.',
        ],
        keyPoints: [
          'MBAP 7 octets + PDU (FC + données) : la trame tient en quelques lignes.',
          'FC 3/4 = lecture, FC 5/6/15/16 = écriture ; exceptions 01/02/06 à connaître.',
          '« 40001 » de la doc = offset 0 sur le fil : attention au décalage.',
        ],
      },
      {
        id: 'modbus-sans-auth',
        title: 'Aucune authentification : ce que cela implique',
        duration: '8 min',
        body: [
          'Modbus/TCP de base n’embarque ni authentification, ni chiffrement, ni contrôle d’intégrité : pas de mot de passe, pas de certificat, pas de compteur anti-rejeu. Quiconque peut ouvrir une session TCP sur le port 502 d’un automate peut lire tous les registres (mémoire vive du procédé) et écrire partout où l’application l’autorise, avec un simple client open source.',
          'Côté attaque, la chaîne est courte : découverte du port 502 (nmap, scripts modbus-discover), lecture massive des registres pour reconstruire le procédé, puis écriture ciblée par FC 6 ou FC 16 — une consigne, un compteur, un bit de défaut. Le rejeu est trivial : les trames ne comportent ni horodatage ni nonce. Le seul garde-fou possible est ailleurs : le réseau et l’application.',
          'Pour le défenseur, cela fixe la doctrine : le port 502 ne doit jamais être joignable depuis l’IT ni depuis Internet ; la lecture des registres constitue la baseline de référence ; toute écriture Modbus doit être exception, planifiée et traçable. MITRE ATT&CK for ICS documente ces techniques (T0855 : message de commande non autorisé, T0843 : téléchargement de programme…).',
        ],
        keyPoints: [
          'Zéro auth, zéro chiffrement dans Modbus/TCP : 502 ouvert = lecture + écriture.',
          'Rejeu trivial (pas d’horodatage ni de nonce) : la protection est réseau, pas protocole.',
          'Baseline des registres + fenêtres d’écriture = socle de la détection.',
        ],
      },
      {
        id: 'modbus-durcir',
        title: 'Durcir Modbus : défense en profondeur',
        duration: '9 min',
        body: [
          'On chiffrera rarement Modbus : une variante normalisée existe (Modbus/TCP Security, TLS sur le port 802), mais les équipements installés la supportent très peu. La défense se joue donc en couches : segmentation d’abord — un VLAN dédié par cellule ou ligne, des ACL qui n’autorisent le 502 que depuis le superviseur et l’historian, et l’interdiction absolue de routage IT → 502.',
          'Ensuite, interposer : un proxy Modbus (ou une règle de pare-feu applicatif) qui filtre par code fonction et par registre — par exemple, n’autoriser la lecture (FC 3/4) que depuis le niveau 2/3, et ne tolérer les écritures (FC 6/16) que depuis le serveur d’ingénierie, pendant les fenêtres de maintenance. Pour l’export de données vers l’IT (MES, ERP), une diode de données garantit l’absence de chemin de retour.',
          'Enfin, surveiller : un parseur passif qui apprend la baseline (quels registres, quels FC, quelles adresses sources, quel rythme) et alerte sur toute déviation — écriture hors fenêtre, FC jamais observé, requête d’une IP inconnue. Modbus est si prévisible qu’un comportement anormal est un signal très fort.',
        ],
        keyPoints: [
          'VLAN dédié + ACL stricte sur le 502 : seuls superviseur et historien y accèdent.',
          'Proxy filtrant par FC et registre ; diode de données pour l’export OT → IT.',
          'Parseur passif : baseline + écritures hors fenêtre = alertes de premier rang.',
        ],
      },
    ],
  },
  {
    id: 'opc-ua',
    title: 'OPC UA et sa sécurité',
    subtitle: 'Le protocole moderne de l’industrie : bien conçu, souvent mal configuré',
    emoji: '🔐',
    level: 'Avancé',
    lessons: [
      {
        id: 'opcua-modele',
        title: 'Un protocole pensé avec la sécurité',
        duration: '8 min',
        body: [
          'OPC UA (IEC 62541) succède à l’OPC classique fondé sur COM/DCOM, dont la traversée de pare-feu était un cauchemar. Il apporte un modèle de données objet (nœuds, variables, méthodes, événements), des sessions avec abonnements (le serveur pousse les changements de valeur au lieu du polling), et un empilement de sécurité natif — une nouveauté majeure face à Modbus ou S7comm.',
          'La sécurité s’exprime par deux paramètres, négociés à chaque connexion via l’opération GetEndpoints : la SecurityPolicy (None, Basic256Sha256, Aes256_Sha256_RsaPss…) qui définit les algorithmes, et le MessageSecurityMode (None, Sign, SignAndEncrypt) qui dit si les messages sont signés et/ou chiffrés. Les applications (client et serveur) s’authentifient mutuellement par des certificats X.509 qu’elles échangent et approuvent.',
          'Les utilisateurs, eux, s’authentifient de trois façons possibles : anonyme, par identifiant/mot de passe (éventuellement adossé à l’Active Directory), ou par certificat utilisateur. Le serveur applique ensuite son modèle de rôles (RoleSet) pour autoriser lecture, écriture ou exécution de méthodes.',
        ],
        keyPoints: [
          'Port binaire 4840 ; sessions + abonnements remplacent le polling.',
          'GetEndpoints révèle SecurityPolicy et MessageSecurityMode supportés.',
          'Auth applicative par certificats X.509 ; auth utilisateur anonyme / login / certificat.',
        ],
      },
      {
        id: 'opcua-none',
        title: 'Le piège du mode None',
        duration: '8 min',
        body: [
          'Par facilité d’intégration — compatibilité avec les vieux clients, débogage, « ce n’est qu’un réseau interne » — de très nombreux serveurs OPC UA sont déployés avec SecurityPolicy=None et MessageSecurityMode=None. Conséquence : les trames sont lisibles en clair (valeurs, noms de variables, topologie du procédé) et le serveur n’exige aucune preuve d’identité du client.',
          'Un attaquant positionné sur le réseau découvre le serveur (port 4840, nmap ou client UA), interroge GetEndpoints pour obtenir la carte d’identité de la configuration, puis se comporte comme n’importe quel client légitime : lecture des variables, écriture des consignes, appel de méthodes. Tout ce que Modbus offre à l’attaquant, OPC UA en mode None le lui offre aussi — avec en bonus une vision structurée du procédé.',
          'Les chercheurs (Claroty Team82, entre autres) ont recensé des serveurs OPC UA exposés directement sur Internet, et plusieurs incidents industriels ont impliqué des canaux OPC UA mal sécurisés. Le mode None n’est pas toujours une faute : sur un VLAN cellulaire fermé, derrière un pare-feu, le compromis peut être assumé. Sur un réseau partagé avec l’IT, c’est une impasse.',
        ],
        keyPoints: [
          'None = ni chiffrement, ni signature, ni authentification du client.',
          'GetEndpoints = carte d’identité du serveur, interrogée par n’importe qui.',
          'None acceptable uniquement sur un segment fermé et documenté comme tel.',
        ],
      },
      {
        id: 'opcua-certificat',
        title: 'Le certificat : quelle application a le droit d’entrer ?',
        duration: '11 min',
        body: [
          'Dans la norme OPC UA (IEC 62541), donc chez tous les fabricants, le certificat d’instance est la carte d’identité d’une application, pas d’une personne. Il contient son nom, son adresse d’application (ApplicationUri), sa clé publique et ses dates de validité. La clé privée correspondante reste sur la machine : c’est en prouvant qu’elle la possède que l’application démontre son identité. Copier le fichier du certificat seul ne sert donc à rien ; voler la clé privée permet de se faire passer pour l’application.',
          'La confiance va dans les deux sens. Le serveur approuve le certificat du client, sinon un inconnu pourrait se connecter ; le client approuve celui du serveur, sinon un faux serveur pourrait lui fournir de fausses mesures et recueillir ses identifiants. Le certificat remplit trois rôles : identifier l’application, établir le canal chiffré et signé, et permettre de refuser une application précise sans toucher aux autres.',
          'Chaque produit présente cette liste de confiance à sa façon. Exemple avec KEPServerEX, dans l’OPC UA Configuration Manager. Un client inconnu est refusé à sa première tentative, puis apparaît dans l’onglet Trusted Clients avec une croix rouge. L’administrateur compare l’empreinte avec celle affichée côté client, puis clique sur Trust. Reject retire la confiance. Approuver sans vérifier l’empreinte revient à ouvrir la porte à celui qui a frappé le premier.',
          'Deux pièges valent partout : l’expiration oubliée, qui coupe la communication, et le remplacement du certificat, qui oblige à refaire les approbations. Dans KEPServerEX, les certificats auto-signés de l’outil expirent au bout de trois ans, et Reissue certificate annule les relations de confiance existantes : chaque client doit approuver le nouveau. Le guide de Kepware réserve le certificat auto-signé préinstallé aux essais et conseille, en production, un certificat signé par une autorité de certification. Enfin, la politique None retire au certificat son rôle de protection.',
        ],
        keyPoints: [
          'Le certificat identifie l’application ; la clé privée, jamais partagée, en est la preuve.',
          'La confiance est mutuelle : le serveur approuve le client et le client approuve le serveur.',
          'Comparer l’empreinte avant d’approuver (dans KEPServerEX : Trusted Clients, puis Trust).',
          'Surveiller l’expiration ; réémettre un certificat oblige à refaire les approbations.',
        ],
      },
      {
        id: 'opcua-mot-de-passe',
        title: 'Le mot de passe : qui êtes-vous et que pouvez-vous faire ?',
        duration: '11 min',
        body: [
          'Une fois l’application acceptée grâce à son certificat, le serveur demande : au nom de quel utilisateur ? La norme prévoit un jeton d’identité, transmis à l’activation de la session : anonyme, nom et mot de passe, certificat d’utilisateur ou jeton émis par un service d’identité. Le mot de passe prouve l’identité ; les droits viennent ensuite des rôles ou des groupes de l’utilisateur. Ce principe est commun à OPC UA et n’est pas propre à un éditeur.',
          'Retenez l’ordre des contrôles : 1. réseau, le client peut-il joindre le port ? 2. certificat, cette application est-elle approuvée ? 3. compte et mot de passe, l’utilisateur est-il reconnu ? 4. rôle ou groupe, a-t-il le droit de parcourir, lire ou écrire ? Un certificat approuvé ne dit donc pas à lui seul ce que l’on peut faire, même si la norme permet aussi de restreindre un rôle à certaines applications ; et un bon mot de passe ne suffit pas si l’application n’est pas approuvée.',
          'Exemple de mise en œuvre : KEPServerEX. Les comptes viennent de son User Manager et les permissions du groupe auquel ils appartiennent. Le réglage décisif est « Allow anonymous login », dans les propriétés du projet, rubrique OPC UA : la valeur par défaut est No, et elle doit le rester. Avec Yes, toute application acceptée entre sans compte et le filtrage par personne disparaît. Dans ce produit, la validation des utilisateurs vaut pour l’ensemble du serveur, pas endpoint par endpoint : un endpoint oublié en None accepte les mêmes comptes, sans la protection du canal.',
          'Bonnes pratiques valables partout : pas d’accès anonyme, un compte par application, lecture seule par défaut, un rôle restreint pour les rares clients qui écrivent, jamais de compte administrateur. Dans KEPServerEX, cela donne un groupe dédié à OPC UA avec Project Modification et Server Permissions refusés ; le guide de l’éditeur demande au moins 14 caractères par mot de passe. La finesse des droits par canal, appareil ou étiquette dépend de la version et des options : vérifiez-la dans votre produit, puis testez qu’une écriture interdite est bien refusée.',
        ],
        keyPoints: [
          'Principe de la norme OPC UA : le certificat authentifie l’application, le compte authentifie l’utilisateur, le rôle fixe ses droits.',
          'Seuls les écrans et réglages changent selon le produit : User Manager dans KEPServerEX, par exemple.',
          'L’accès anonyme supprime le filtrage par utilisateur : le désactiver.',
          'Un compte par application, lecture seule par défaut, jamais de compte administrateur.',
        ],
      },
      {
        id: 'opcua-durcir',
        title: 'Durcir une infrastructure OPC UA',
        duration: '9 min',
        body: [
          'Premier verrou : imposer SignAndEncrypt avec une politique moderne — Basic256Sha256 au minimum, Aes256_Sha256_RsaPss si les clients le supportent. Bannir Basic128Rsa15 et Basic256 (algorithmes cassés) et rejeter purement et simplement les sessions négociées en None sur les serveurs exposés au-delà du VLAN cellulaire.',
          'Deuxième verrou : les certificats. Une PKI industrielle (ou un serveur GDS, Global Discovery Server, pour les grandes flottes) émet et renouvelle les certificats applicatifs ; l’approbation manuelle systématique remplace l’acceptation automatique des pairs, qui réduit la confiance mutuelle à une formalité. Surveiller les dates d’expiration, stocker les clés protégées, révoquer proprement les appareils sortis du parc.',
          'Troisième verrou : l’accès. Comptes nominatifs plutôt qu’anonymous, rôles OPC UA calés sur le besoin (lecture seule pour la supervision, écriture réservée à la régulation), endpoint jamais joignable depuis l’IT (passerelle + flux explicites), et monitoring : alerte sur certificat invalide, session anonyme, écriture inhabituelle ou méthode exécutée hors fenêtre.',
        ],
        keyPoints: [
          'SignAndEncrypt + Basic256Sha256 minimum ; bannir Basic128Rsa15/Basic256.',
          'PKI/GDS + approbation manuelle des certificats pairs, pas d’auto-approbation.',
          'Comptes nominatifs, rôles limités, endpoint jamais exposé à l’IT.',
        ],
      },
    ],
  },
  {
    id: 'iec-62443',
    title: 'IEC 62443 : la norme de référence',
    subtitle: 'Zones, conduits, Security Levels : traduire la norme en architecture réelle',
    emoji: '🧱',
    level: 'Avancé',
    lessons: [
      {
        id: '62443-panorama',
        title: 'La norme, ses parties et ses acteurs',
        duration: '8 min',
        body: [
          'IEC 62443 est la série de normes de cybersécurité pour les systèmes de contrôle industriel (IACS). Sa force est de couvrir toute la chaîne : les parties -1 posent les concepts, les parties -2 traitent des politiques et processus (2-1 pour l’exploitant, 2-4 pour les fournisseurs de maintenance), les parties -3 couvrent la gestion du risque (3-2 : analyse de risque et zonage), et les parties -4 les exigences sur les produits (4-1 : cycle de développement sécurisé, 4-2 : exigences techniques sur les composants).',
          'La norme définit quatre rôles avec leurs responsabilités : l’exploitant (asset owner) qui porte le risque, le fournisseur de services (maintenance, intégration), l’intégrateur de systèmes qui conçoit l’architecture, et le fournisseur de produits. Ce vocabulaire partagé sert de base contractuelle : on peut exiger d’un fournisseur un produit conforme 62443-4-2 niveau SL 2, ou d’un intégrateur une architecture documentée selon 3-2.',
          'Retenir la logique d’ensemble : 62443 ne prescrit pas d’équipements ni de marques, elle définit un processus et des exigences mesurables. Le travail de l’exploitant est de traduire ces exigences en décisions concrètes : VLAN, ACL, comptes, sauvegardes, maintenance.',
        ],
        keyPoints: [
          'Une norme = quatre familles : concepts, processus, gestion du risque, produits.',
          '62443-3-2 (zonage et SL cibles) et 62443-4-2 (exigences produits) sont les plus utilisées.',
          'Quatre rôles aux responsabilités contractuelles explicites.',
        ],
      },
      {
        id: '62443-zones',
        title: 'Zones et conduits',
        duration: '9 min',
        body: [
          'Le modèle central de 62443-3-2 est simple : découper l’IACS en zones (zones de sécurité) reliées par des conduits. Une zone regroupe des actifs aux exigences communes — par exemple un automate, ses capteurs et sa régulation locale. Un conduit est un canal de communication maîtrisé entre deux zones : un flux nommé, décrit (protocoles, ports, sens), et filtré — tout le reste est interdit.',
          'Chaque zone reçoit une Security Level cible (SL 1 à 4) : SL 1 protège contre l’erreur ou l’usage accidentel ; SL 2 contre l’attaquant intentionnel et simple ; SL 3 contre un attaquant intentionnel aux moyens sophistiqués (outils spécialisés, ingénierie sociale) ; SL 4 contre un adversaire étatique. La SL cible découle de l’évaluation des menaces sur la zone : conséquence sur le procédé, motivation d’un attaquant, exposition.',
          'Règle d’or souvent violée : la SL d’une zone ne peut pas dépendre de la bonne volonté de ses voisines. Une zone de niveau 2 reliée à une zone de niveau 4 exige un conduit contrôlé au niveau 4 (filtrage strict, contrôle applicatif) — sinon la zone la plus faible devient la porte d’entrée de la plus forte. C’est exactement la leçon du pivot IT → OT.',
        ],
        keyPoints: [
          'Zone = actifs + exigences communes ; conduit = flux nommé et filtré.',
          'SL 1 (accidentel) → SL 4 (adversaire étatique) : SL cible issue de l’analyse de menaces.',
          'Le conduit vers une zone sensible est contrôlé au niveau de cette zone.',
        ],
      },
      {
        id: '62443-mise-en-oeuvre',
        title: 'Passer du papier au réel',
        duration: '9 min',
        body: [
          'La démarche 62443-3-2 tient en cinq pas : inventaire des actifs (avec leurs données critiques) ; partitionnement en zones ; évaluation des menaces zone par zone ; fixation des SL cibles ; choix des contre-mesures pour combler l’écart entre SL cible et SL atteinte. Les contre-mesures s’organisent en sept familles (FR) : FR1 identification et authentification, FR2 contrôle d’accès, FR3 intégrité du système, FR4 confidentialité, FR5 restriction des flux de données, FR6 réponse rapide aux incidents, FR7 disponibilité des ressources.',
          'Côté produits, l’exploitant ne développe rien : il exige. Demander aux fournisseurs les déclarations de conformité 62443-4-2 (quelles SR/CR sont couvertes, à quel SL), intégrer ces exigences dans les cahiers des charges, et ne plus accepter un automate « sans aucune capacité d’authentification ni de journalisation » sans contre-mesures documentées.',
          'La mise en œuvre concrète — le vrai travail — traduit chaque exigence en décision : un VLAN par zone, une ACL par conduit, des comptes nominatifs (FR1), des sauvegardes testées (FR7), un journal centralisé en lecture seule (FR3/FR6), des fenêtres de maintenance (FR2). Et elle se maintient : revue des zones à chaque évolution d’architecture, tests annuels, dossier 62443 vivant et non archivé.',
        ],
        keyPoints: [
          '5 pas : inventaire → zones → menaces → SL cibles → contre-mesures.',
          'FR1 à FR7 : les sept familles de contre-mesures à couvrir.',
          'Exiger 62443-4-2 des fournisseurs ; tenir le dossier à jour, pas un document d’audit figé.',
        ],
      },
    ],
  },
  {
    id: 'cra',
    title: 'Cyber Resilience Act (CRA) et OT',
    subtitle: 'Le règlement européen qui impose la sécurité aux fabricants de produits industriels connectés',
    emoji: '🇪🇺',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'cra-perimetre',
        title: 'Le CRA : qui, quoi, quand',
        duration: '9 min',
        body: [
          'Le Cyber Resilience Act (règlement (UE) 2024/2847) est entré en vigueur le 10 décembre 2024. Là où NIS2 vise les exploitants (les entités essentielles et importantes), le CRA vise les produits : tout « produit comportant des éléments numériques » mis sur le marché européen — matériel ou logiciel — dont l’usage prévu inclut une connexion de données à un appareil ou à un réseau. Automates, IHM, passerelles, commutateurs industriels, variateurs communicants, logiciels SCADA ou d’ingénierie vendus sur le marché européen sont concernés.',
          'Le règlement répartit les obligations par rôle : le fabricant porte l’essentiel (conception sécurisée, gestion des vulnérabilités, documentation, marquage CE), l’importateur et le distributeur vérifient que le produit est conforme avant de le vendre. Point clé pour l’OT : celui qui apporte une modification substantielle à un produit, ou qui le revend sous son propre nom, devient lui-même fabricant au sens du CRA — un intégrateur qui reflashe un firmware maison ou qui commercialise une armoire sous sa marque doit s’en souvenir.',
          'Le calendrier est progressif : les dispositions sur les organismes notifiés s’appliquent depuis le 11 juin 2026, l’obligation de signaler les vulnérabilités activement exploitées et les incidents graves depuis le 11 septembre 2026, et l’ensemble du règlement (exigences essentielles, marquage CE) à partir du 11 décembre 2027. Les produits mis sur le marché avant cette date n’ont pas à être remis en conformité, sauf modification substantielle — mais l’obligation de signalement s’applique déjà à eux.',
        ],
        keyPoints: [
          'CRA = règlement produits (fabricants) ; NIS2 = directive exploitants.',
          'Modification substantielle ou revente sous sa marque = devenir fabricant.',
          'Signalement depuis le 11 septembre 2026 ; application complète le 11 décembre 2027.',
        ],
      },
      {
        id: 'cra-classification',
        title: 'Classer un produit OT et choisir la voie d’évaluation',
        duration: '9 min',
        body: [
          'Le CRA distingue quatre catégories. Par défaut, le fabricant évalue lui-même la conformité (contrôle interne, module A). Les produits importants de classe I (annexe III : commutateurs et routeurs, systèmes d’exploitation, VPN, gestion d’identités, SIEM, microcontrôleurs avec fonctions de sécurité…) peuvent rester en auto-évaluation uniquement si le fabricant applique intégralement des normes harmonisées ou une certification européenne ; sinon, un organisme notifié intervient. Les produits importants de classe II (pare-feu, IDS/IPS, hyperviseurs, microcontrôleurs inviolables) passent obligatoirement par un tiers. Les produits critiques (annexe IV : boîtiers de sécurité matériels, passerelles de compteurs intelligents, cartes à puce) peuvent se voir imposer une certification européenne de cybersécurité.',
          'Le critère est la fonctionnalité principale du produit, pas son secteur. Un commutateur Ethernet industriel managé relève de la classe I parce que c’est un commutateur ; un pare-feu industriel à inspection Modbus relève de la classe II parce que c’est un pare-feu. Un automate programmable, une IHM ou un variateur ne figurent pas en tant que tels dans les annexes : sauf fonction listée, ils relèvent de la catégorie par défaut. « Par défaut » ne veut pas dire « exempté » : les exigences essentielles s’appliquent intégralement, seule la voie d’évaluation change.',
          'À l’issue de l’évaluation, le fabricant rédige la déclaration UE de conformité, appose le marquage CE et conserve la documentation technique (analyse de risque, SBOM, procédures de vulnérabilités) au moins dix ans ou pendant toute la période de support si elle est plus longue. Des normes harmonisées sont en cours d’élaboration au niveau européen ; IEC 62443-4-1 et 62443-4-2 en constituent la base de travail naturelle pour les produits industriels.',
        ],
        keyPoints: [
          'Par défaut (auto-évaluation) → classe I → classe II (tiers obligatoire) → critique.',
          'Classement selon la fonctionnalité principale : switch = classe I, pare-feu = classe II.',
          'Déclaration UE + marquage CE + documentation technique conservée ≥ 10 ans.',
        ],
      },
      {
        id: 'cra-exigences',
        title: 'Exigences essentielles, SBOM et période de support',
        duration: '10 min',
        body: [
          'L’annexe I, partie I, fixe les propriétés du produit : aucune vulnérabilité exploitable connue à la mise sur le marché, configuration sécurisée par défaut (fini les comptes admin/admin et les services de débogage ouverts) avec retour possible à l’état d’origine, protection contre les accès non autorisés, confidentialité et intégrité des données et des commandes, surface d’attaque minimale, journalisation des événements de sécurité, résilience face aux dénis de service et mises à jour de sécurité livrées de façon sûre. Pour un automate, cela se traduit par l’authentification sur les fonctions d’écriture et de programmation, des firmwares signés, la désactivation des protocoles inutiles et des journaux exploitables.',
          'L’annexe I, partie II, fixe le processus de gestion des vulnérabilités : établir une nomenclature logicielle (SBOM) dans un format lisible par machine (CycloneDX, SPDX) couvrant au minimum les dépendances de premier niveau, corriger sans délai, tester régulièrement, publier les vulnérabilités corrigées avec un avis de sécurité, adopter une politique de divulgation coordonnée (CVD) avec un point de contact, et distribuer gratuitement les correctifs de sécurité.',
          'La période de support est le point le plus sensible pour l’OT : le fabricant doit la fixer en fonction de la durée d’utilisation attendue du produit, avec un minimum de cinq ans, et l’indiquer clairement au moment de l’achat. Un automate conçu pour tourner 20 ans ne peut pas afficher deux ans de correctifs. Chaque mise à jour de sécurité publiée reste disponible au moins dix ans. Le parallèle avec IEC 62443 est direct : 4-1 (cycle de développement sécurisé) couvre l’essentiel de la partie II, 4-2 (exigences techniques des composants) l’essentiel de la partie I.',
        ],
        keyPoints: [
          'Annexe I partie I : secure by default, pas de vulnérabilité connue, journaux, mises à jour sûres.',
          'Annexe I partie II : SBOM lisible par machine, CVD, avis de sécurité, correctifs gratuits.',
          'Période de support ≥ 5 ans, alignée sur la durée d’usage réelle ; 62443-4-1/4-2 en appui.',
        ],
      },
      {
        id: 'cra-exploitant',
        title: 'Signalement 24 h et impact pour l’exploitant',
        duration: '9 min',
        body: [
          'Depuis le 11 septembre 2026, le fabricant qui a connaissance d’une vulnérabilité activement exploitée ou d’un incident grave affectant la sécurité de son produit doit le signaler via la plateforme unique de signalement de l’ENISA, au CSIRT coordinateur de son État (le CERT-FR en France) : alerte précoce sous 24 h, notification détaillée sous 72 h, puis rapport final au plus tard 14 jours après la mise à disposition d’un correctif (un mois pour un incident grave). Il informe aussi les utilisateurs touchés, avec les mesures d’atténuation à appliquer. L’obligation porte sur tous les produits concernés, y compris ceux déjà installés.',
          'Pour l’exploitant industriel, le CRA est d’abord un levier d’achat. Dans les cahiers des charges : exiger le marquage CE au titre du CRA pour les équipements livrés après décembre 2027, la période de support annoncée (et la comparer à la durée de vie de l’installation), le SBOM, le point de contact CVD et l’abonnement aux avis de sécurité. Le SBOM permet enfin de répondre en quelques minutes à la question « sommes-nous exposés à cette CVE dans telle bibliothèque ? ».',
          'Le CRA ne remplace ni NIS2, ni IEC 62443-3-2, ni le règlement Machines (applicable en janvier 2027) : il les complète. Le parc existant (brownfield) n’est pas rétroactivement conforme — votre automate de 2015 reste ce qu’il est et relève toujours de la segmentation et de la surveillance. Attention enfin aux intégrateurs et aux équipes internes qui modifient substantiellement un produit (firmware modifié, fonctions de sécurité désactivées puis revendues) : ils endossent les obligations du fabricant. Les sanctions vont jusqu’à 15 M€ ou 2,5 % du chiffre d’affaires mondial pour le non-respect des exigences essentielles.',
        ],
        keyPoints: [
          'Vulnérabilité activement exploitée : 24 h (alerte) / 72 h (notification) / 14 jours après correctif.',
          'Exploitant : exiger CE CRA, période de support, SBOM et contact CVD dans les achats.',
          'Pas de rétroactivité sur le parc existant ; sanctions jusqu’à 15 M€ ou 2,5 % du CA mondial.',
        ],
      },
    ],
  },

  {
    id: 's7comm-profinet',
    title: 'S7comm et PROFINET',
    subtitle: 'Le monde Siemens : port 102, arrêt CPU non authentifié et durcissement TIA',
    emoji: '⚙️',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 's7comm-protocole',
        title: 'S7comm : comment parle un automate Siemens',
        duration: '9 min',
        body: [
          'Sur TCP/102, la pile est ISO-on-TCP puis COTP, avec des TSAP qui identifient la fonction (02 pour la communication PG/ingénierie, 03 pour les OP/IHM). Au-dessus, S7comm porte les requêtes : lecture et écriture de zones (DB, entrées, sorties, mémentos), lecture d\u2019informations système (SZL), fonctions de blocs, et pour les S7-1200/1500 s7comm-plus. C\u2019est ce canal qu\u2019empruntent STEP 7 et TIA Portal — et que détournent les outils d\u2019audit comme les outils d\u2019attaque (snap7, Plcscan).',
          'Point historique central : S7comm classique n\u2019embarque aucune authentification ni chiffrement. La sécurité repose intégralement sur ce que l\u2019automate accepte de faire, réglé par le niveau de protection du projet et les restrictions de communication (PUT/GET). Un automate livré avec ses valeurs par défaut répond à tout le monde, et l\u2019histoire des ICS est remplie d\u2019arrêts non authentifiés documentés par les chercheurs.',
          's7comm-plus, introduit avec les S7-1200/1500, ajoute des structures d\u2019objets et un mécanisme de protection d\u2019intégrité avec authentification, mais il reste rétrocompatible et désactivable : sur un parc réel, vous rencontrerez les deux protocoles, souvent sur le même automate. Le port 102 n\u2019est donc jamais un port \u00ab anodin de supervision \u00bb : c\u2019est le canal de maîtrise de l\u2019automate.',
        ],
        keyPoints: [
          'Port 102 : ISO-on-TCP, COTP, TSAP (02 ingénierie), puis S7comm / s7comm-plus.',
          'S7comm classique n\u2019authentifie rien : la protection vit côté automate (niveau, PUT/GET).',
          'C\u2019est le canal de STEP 7/TIA Portal — et donc le premier objectif d\u2019un attaquant Siemens.',
        ],
      },
      {
        id: 's7-fonctions-critiques',
        title: 'Ce qu\u2019un attaquant fait sur le port 102',
        duration: '8 min',
        body: [
          'Scénario 1, le plus simple : lire. DB de process, SZL (référence, firmware, état, liste des blocs) : un inventaire complet du projet sans identifiants sur un automate au niveau de protection 1. Scénario 2 : écrire. Modifier une valeur de consigne dans une DB, exactement comme le ferait la supervision — l\u2019attaque la plus discrète du monde OT, indiscernable d\u2019un opérateur légitime.',
          'Scénario 3, le plus brutal : commander le CPU. La fonction d\u2019arrêt (PLC Stop, présente dans S7comm comme dans s7comm-plus) met le automate en STOP sans crash, sans alarme réseau, sans erreur : la ligne s\u2019arrête net et redémarrer exige une intervention. Le kit PIPEDREAM/INCONTROLLER a démontré le même niveau de maîtrise sur d\u2019autres constructeurs, et les démonstrations d\u2019arrêt non authentifié circulent depuis des années dans la recherche.',
          'Scénario 4, le plus durable : reprogrammer. Télécharger un bloc modifié (download) ou un projet complet transforme l\u2019automate en cheval de Troie persistant — c\u2019est le schéma Stuxnet sans la clé USB. Chacun de ces scénarios laisse des traces différentes : c\u2019est le sujet de la leçon durcissement, mais retenez que lire, écrire, arrêter et reprogrammer sont quatre niveaux de gravité, pas quatre attaques différentes.',
        ],
        keyPoints: [
          'Lire, écrire, arrêter (PLC Stop), reprogrammer : quatre niveaux de compromission.',
          'L\u2019écriture de DB est indiscernable d\u2019un opérateur légitime : d\u2019où le contrôle d\u2019accès réseau.',
          'La reprogrammation = persistance durable, schéma Stuxnet sans clé USB.',
        ],
      },
      {
        id: 's7-durcissement',
        title: 'Durcir un parc Siemens : TIA Portal et au-delà',
        duration: '9 min',
        body: [
          'Dans TIA Portal, Propriétés CPU > Protection et sécurité : quitter \u00ab accès complet \u00bb pour un niveau exigeant une authentification, activer l\u2019intégrité de la connexion (qui rejette les clients non légitimes et les manipulations), restreindre l\u2019accès PUT/GET aux partenaires explicitement configurés (il n\u2019est utile que pour les compatibilités héritées), et protéger les blocs de know-how. Côté logiciel. Côté matériel : la clé physique Run/Program/Remote bloque la reprogrammation hors fenêtre d\u2019ingénierie, et l\u2019armoire doit être fermée à clé.',
          'Côté réseau : le port 102 ne doit être joignable que depuis le serveur ou poste d\u2019ingénierie déclaré (ACL, pare-feu de zone au sens IEC 62443-3-2), avec journalisation des refus. Une écriture ou un download depuis une source non répertoriée doit être une alerte de niveau critique. Les IDS OT ont des signatures S7comm : écrire, arrêter, télécharger sont des évènements qu\u2019ils voient nativement.',
          'Enfin le cycle : suivir les advisories Siemens (cert.siemens.com), mettre à jour les firmwares sur fenêtre d\u2019arrêt, désactiver le port web quand il ne sert pas, et documenter le niveau de protection de chaque automate dans l\u2019inventaire. Un parc Siemens durci se mesure en minutes avec un audit : niveau de protection, PUT/GET, ACL 102, clé en RUN.',
        ],
        keyPoints: [
          'Protection par authentification + intégrité de connexion + PUT/GET restreint.',
          'Clé physique en RUN en exploitation ; armoire fermée.',
          'Port 102 réservé à l\u2019ingénierie déclarée ; écriture/download hors inventaire = alerte critique.',
        ],
      },
    ],
  },
  {
    id: 'dnp3-iec104',
    title: 'DNP3 et IEC 60870-5-104',
    subtitle: 'Les protocoles de l\u2019énergie : SCADA électrique, eau et télécommandes',
    emoji: '⚡',
    level: 'Avancé',
    lessons: [
      {
        id: 'dnp3-architecture',
        title: 'DNP3 : le SCADA des réseaux américains et de l\u2019eau',
        duration: '9 min',
        body: [
          'DNP3 (IEEE 1815) organise un dialogue maître/outstations : le RTU ou l\u2019automate de sous-station remonte des mesures et des états, le maître (SCADA) envoie des commandes. Sur TCP/20000 (ou série), le protocole classe les données en quatre classes : la classe 0 (statique, interrogée en polling) et les classes 1 à 3 (évènements horodatés, remontées par priorité). Deux modes cohabitent : polling périodique du maître et réponses spontanées (\u00ab unsolicited \u00bb) de l\u2019outstation, ce qui optimise les liaisons bas débit comme les radios.',
          'Côté sécurité, DNP3 prévoit DNP3 Secure Authentication (DNP3-SA, IEEE 1815-2012) : une authentification par challenge-réponse sur les commandes et les données critiques, qui aurait empêché la plupart des scénarios d\u2019usurpation de maître. En pratique, son déploiement reste inégal : beaucoup de parcs tournent en DNP3 \u00ab nu \u00bb, protégés uniquement par la segmentation et l\u2019isolation physique des liaisons.',
          'La leçon à retenir : DNP3 est conçu pour des liaisons longues distance, souvent sur des infrastructures partagées (radios, liaisons louées). Chaque liaison qui traverse un espace non maîtrisé est un conduit IEC 62443 à authentifier (DNP3-SA), à chiffrer (tunnel TLS/IPsec) et à surveiller : c\u2019est exactement le profil d\u2019attaque qu\u2019a exploité Industroyer sur le protocole cousin IEC 101.',
        ],
        keyPoints: [
          'Maître/outstations, TCP/20000, classes 0-3, polling ou réponses spontanées.',
          'DNP3 Secure Authentication existe mais reste peu déployé : beaucoup de parcs en DNP3 nu.',
          'Liaisons longue distance = conduits à chiffrer et surveiller systématiquement.',
        ],
      },
      {
        id: 'iec104-architecture',
        title: 'IEC 60870-5-104 : télécommandes et sous-stations européennes',
        duration: '9 min',
        body: [
          'IEC 60870-5-104 (\u00ab IEC 104 \u00bb) est la variante TCP (port 2404) du standard européen IEC 60870-5. Les échanges sont des ASDU : identification du type (mesures télémétriques, états télésignalés, commandes), adresse commune (ASDU address) et adresse d\u2019objet (IOA). Le maître lance une interrogation générale (GI) pour resynchroniser sa vue, puis reçoit les évènements spontanés — le modèle mental est proche de DNP3 avec un vocabulaire différent.',
          'Le point critique est la télécommande : en général select-before-operate (une sélection, confirmée par l\u2019outstation, puis l\u2019exécution). Ce double pas protège contre les erreurs et les pertes de trames, mais pas contre un attaquant qui tient le canal : Industroyer (Ukraine, 2016) a parlé IEC 104 pour ouvrir des disjoncteurs, puis IEC 101 sur les liaisons série descendantes pour empêcher les télé-relais de refermer. Industroyer2 (2022) a répété l\u2019opération avec un outil plus compact.',
          'La riposte normalisée existe : IEC 62351 (dont la partie 3 protège 104 par TLS et la partie 5 authentifie les échanges) et les bonnes pratiques de segmentation (conduits dédiés maître-outstations, pas de flux traversant, bastion d\u2019administration SCADA). Mais la réalité des parcs — équipements historiques qui ne parlent que du 104 nu — impose la défense en profondeur : filtrage strict par liste blanche de sources, détection des télécommandes hors procédure, et tests de bascule avec les exploitants.',
        ],
        keyPoints: [
          'IEC 104 : TCP/2404, ASDU/IOA, interrogation générale, télécommandes select-before-operate.',
          'Industroyer 2016 et 2022 : le 104 utilisé pour ouvrir des disjoncteurs, le 101 pour bloquer la refermeture.',
          'IEC 62351/TLS existe ; sur les parcs hérités, segmentation + liste blanche + détection des commandes.',
        ],
      },
      {
        id: 'energie-durcissement',
        title: 'Durcir un SCADA énergie : de la sous-station au centre de conduite',
        duration: '8 min',
        body: [
          'La structure cible est simple : chaque sous-station est une zone, chaque liaison maître-outstation un conduit, le centre de conduite une zone maîtresse avec bastion. Aucun flux ne doit traverser une sous-station pour en rejoindre une autre, et l\u2019accès d\u2019ingénierie aux RTU passe par un saut contrôlé et journalisé. Les liaisons série IEC 101 n\u2019échappent pas à la règle : les convertisseurs série-IP doivent être dans des zones protégées, pas dans une baie ouverte.',
          'Côté protocole : activer DNP3-SA ou 104 TLS quand l\u2019équipement le supporte, sinon compenser par le filtrage strict des sources (seul le maître parle aux outstations, un \u00ab rogue master \u00bb doit être refusé et alerté) et par la détection des commandes anormales (télécommande hors fenêtre, select sans execute, GI hors planning). Les exploitants sérieux journalisent les télécommandes et les font signer par un second opérateur pour les actions critiques.',
          'Enfin, la gouvernance : NIS2 classe l\u2019énergie comme secteur hautement critique, la notification d\u2019incident s\u2019applique (24 h/72 h), et les exercices de crise exigés se préparent avec des scénarios réalistes — dont la perte de télécommandes. Un SCADA énergie se juge à sa capacité à continuer à conduire le réseau quand le protocole n\u2019est plus fiable : c\u2019est le plan de continuité, pas le pare-feu, qui fait la différence finale.',
        ],
        keyPoints: [
          'Sous-station = zone, liaison maître-outstation = conduit, conduite = zone maîtresse avec bastion.',
          'Rogue master refusé et alerté ; télécommandes journalisées et vérifiées.',
          'NIS2 : énergie = secteur critique, exercices et notification 24 h/72 h obligatoires.',
        ],
      },
    ],
  },
  {
    id: 'bacnet-mqtt',
    title: 'BACnet et MQTT',
    subtitle: 'GTB/GTC et IIoT : les réseaux OT que personne ne surveille',
    emoji: '🏢',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'bacnet-gtb',
        title: 'BACnet et la gestion technique du bâtiment',
        duration: '8 min',
        body: [
          'BACnet (ISO 16484-5) est le protocole standard de la GTB/GTC : chauffage, ventilation, éclairage, ascenseurs, contrôle d\u2019accès. Chaque équipement expose des objets (AI, AO, BI, BO, planificateurs\u2026) adressés par un numéro d\u2019instance. Sur BACnet/IP (UDP/47808), la découverte repose sur des broadcasts : Who-Is/I-Am, ReadPropertyMultiple. C\u2019est simple à mettre en œuvre — et c\u2019est précisément le problème : la GTB d\u2019un site est souvent un grand réseau plat où chaque contrôleur voit tout le monde.',
          'Deux mécanismes aggravent l\u2019exposition : BBMD (BACnet Broadcast Management Device) propage les broadcasts entre sous-réseaux — un BBMD mal placé relie la GTB au bureau ou au Web — et le support \u00ab Foreign Device \u00bb permet de rejoindre une GTB depuis l\u2019extérieur. Des audits réguliers trouvent des GTB industrielles joignables depuis l\u2019IT, voire des équipements exposés sur Internet (recherchez \u00ab BACnet \u00bb sur les services de scan : des dizaines de milliers de réponses).',
          'Le préjudice n\u2019est pas virtuel : une GTB compromise, c\u2019est de la fraîcheur coupée dans un datacenter, un contrôle d\u2019accès à des portes déverrouillées, une pression d\u2019air négative perdue en salle blanche, ou une usine qui s\u2019arrête parce que la climatisation des armoires électriques a été coupée. La GTB est de l\u2019OT au sens plein — traiter l\u2019atelier \u00ab bâtiment \u00bb comme un parent pauvre est une erreur classique que vous saurez repérer.',
        ],
        keyPoints: [
          'BACnet/IP sur UDP/47808, objets adressés, découverte par broadcasts Who-Is.',
          'BBMD et Foreign Device peuvent relier la GTB au reste du monde : à cartographier et restreindre.',
          'GTB = OT à part entière : climatisation d\u2019armoires, contrôle d\u2019accès, salles blanches.',
        ],
      },
      {
        id: 'mqtt-iiot',
        title: 'MQTT : le bus IIoT vers le cloud',
        duration: '8 min',
        body: [
          'MQTT est un protocole publish/subscribe : des clients publient des messages sur des topics (usine1/ligne2/oven/temperature) auprès d\u2019un broker, et d\u2019autres clients s\u2019abonnent. Trois qualités de service (0 : au plus une fois, 1 : au moins une fois, 2 : exactement une fois), des messages \u00ab retained \u00bb qui redonnent la dernière valeur à tout nouvel abonné, des \u00ab wills \u00bb qui signalent les déconnexions : le modèle idéal pour faire remonter de la télémétrie depuis des passerelles IIoT vers un historien ou un cloud.',
          'La sécurité MQTT tient en quatre questions que vous poserez à chaque projet : le broker exige-t-il authentification (et avec quels comptes, nominatifs ou partagés ?) ; les échanges sont-ils chiffrés (MQTT sur TLS, port 8883) ; les topics sont-ils cloisonnés par ACL (un client capteur ne doit pas pouvoir publier sur les topics de commande) ; et que contiennent réellement les messages ? Une passerelle qui publie sur un broker cloud des données de procédé, avec un mot de passe partagé écrit dans le firmware, est un exfiltrateur permanent — pas une \u00ab remontée inoffensive \u00bb.',
          'Le piège OT classique : le projet IIoT part du service innovation, passe par le réseau bureautique (voire une clé 4G dédiée pour éviter les tracasseries), et finit par publier des données de production vers un SaaS étranger sans revue de sécurité. La bonne pratique est une revue de flux systématique : tout MQTT sortant du périmètre OT doit être déclaré, chiffré, authentifié nominativement et limité en contenu — et son broker interne cloisonné comme n\u2019importe quel serveur critique.',
        ],
        keyPoints: [
          'Broker pub/sub, topics, QoS 0-2, retained/will : modèle de télémétrie IIoT.',
          'Quatre questions : authentification, TLS, ACL par topic, contenu réel des messages.',
          'Flux MQTT sortant = exfiltration potentielle : déclaration, chiffrement, contenu limité.',
        ],
      },
      {
        id: 'gtb-iiot-durcissement',
        title: 'Durcir GTB et flux IIoT : la méthode',
        duration: '8 min',
        body: [
          'GTB d\u2019abord : inventaire des contrôleurs et des protocoles (BACnet, Modbus, KNX, M-Bus), création d\u2019une zone GTB dédiée, suppression des BBMD non justifiés, interdiction des Foreign Devices, et filtrage strict des broadcasts inter-zones. Les consoles de GTB (les \u00ab front-ends \u00bb) sont des serveurs Windows : elles suivent le durcissement standard, avec des comptes nominatifs et des journaux remontés — elles sont historiquement parmi les machines les plus compromises des sites.',
          'IIoT ensuite : cartographier chaque passerelle connectée (qu\u2019elle publie, où, avec quel compte), imposer TLS et authentification nominative, cloisonner les topics par ACL, et préférer un broker interne à une connexion directe équipement-cloud. Les clés et mots de passe ne vivent jamais dans le firmware en clair : un module sécurisé ou un coffre. Le moindre projet \u00ab smart \u00bb passe par la même revue de flux que les changements de pare-feu — c\u2019est une règle à faire voter, pas une suggestion.',
          'La méthode commune : ces réseaux échappent à la DSI parce qu\u2019ils appartiennent à des services métier (facilities, maintenance, innovation). La réponse est organisationnelle : une politique \u00ab toute connexion réseau d\u2019un système de bâtiment ou d\u2019un objet connecté passe par la revue OT \u00bb, adossée à la détection (sonde passive sur la zone GTB : les broadcasts BACnet et les connexions MQTT se voient très bien). Vous transformerez le parent pauvre en zone comme les autres.',
        ],
        keyPoints: [
          'Zone GTB dédiée, BBMD/Foreign Device justifiés, broadcasts inter-zones filtrés.',
          'MQTT : TLS, comptes nominatifs, ACL topics, jamais de secrets dans le firmware.',
          'Réponse organisationnelle : toute connexion bâtiment/IIoT passe par la revue OT.',
        ],
      },
    ],
  },
  {
    id: 'plc-ihm-durcissement',
    title: 'Sécurité matérielle des automates et IHM',
    subtitle: 'Clés physiques, mode kiosque, USB et réseaux sans fil industriels',
    emoji: '🔧',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'plc-materiel',
        title: 'La clé, le mot de passe et le programme',
        duration: '9 min',
        body: [
          'Un automate se protège d\u2019abord physiquement et fonctionnellement. La clé de face avant (RUN / PROGRAM / REMOTE selon les constructeurs) détermine ce qu\u2019on peut faire : en RUN, pas de reprogrammation ni de forçage depuis l\u2019extérieur ; en PROGRAM, tout est possible ; en REMOTE, le mode piloté par la supervision. Beaucoup de sites laissent tout en REMOTE par confort — une clé en RUN en exploitation et une procédure de passage en PROGRAM encadrée sont un contrôle gratuit et très efficace.',
          'Côté projet : activer la protection du projet et des blocs (mot de passe de know-how sur les blocs sensibles, protection contre la copie), activer l\u2019authentification quand le constructeur la propose (niveaux de protection Siemens, comptes locaux Allen-Bradley, firmwares signés sur les générations récentes), et désactiver les services inutiles (serveurs web embarqués, FTP hérité, mode transparent). Le \u00ab niveau 1 par défaut \u00bb est l\u2019équivalent OT du mot de passe admin/admin.',
          'Enfin l\u2019environnement : armoires fermées et consignées (un port console accessible à une porte ouverte est un accès d\u2019administration physique), ports USB et cartes mémoire de service gérés par procédure, et documentation à jour (version de firmware, niveau de protection, sauvegarde du programme de référence avec checksum). Un audit physique d\u2019automate en dix points trouvera toujours des surprises : faites-le régulièrement.',
        ],
        keyPoints: [
          'Clé RUN en exploitation, PROGRAM réservé à l\u2019ingénierie encadrée, REMOTE à justifier.',
          'Protection de projet et de blocs, authentification, services inutiles coupés.',
          'Armoires fermées, ports de service gérés, programme de référence sauvegardé avec checksum.',
        ],
      },
      {
        id: 'ihm-kiosque',
        title: 'IHM : sortir du mode kiosque et fermer les portes USB',
        duration: '8 min',
        body: [
          'Les IHM sous Windows (PC opérateurs, postes de supervision) tournent en mode kiosque : application unique, pas de bureau. Mais le kiosque Windows se contourne classiquement : clavier virtuel lancé au bon moment, boîtes de dialogue \u00ab Ouvrir \u00bb qui appellent l\u2019explorateur, raccourcis clavier oubliés, comptes d\u2019administration avec mots de passe par défaut jamais changés. Un \u00ab kiosk breakout \u00bb sur un poste opérateur donne un Windows complet sur le réseau industriel.',
          'Les écrans tactiles embarqués ont leurs propres pièges : comptes d\u2019administration par défaut (admin/admin ou rien), ports USB de récupération accessibles en façade, mécanismes de \u00ab transfert \u00bb de projet qui acceptent un projet signé par n\u2019importe qui. Un attaquant avec deux minutes physiques devant un panneau mal configuré obtient un point d\u2019ancrage durable. Les fabricants publient des guides de durcissement : ils sont rarement appliqués par défaut.',
          'Les contre-mesures sont simples et peu coûteuses : mots de passe d\u2019administration changés et stockés au coffre, comptes opérateur à privilèges minimaux, USB désactivés ou en liste blanche, verrouillage automatique, durcissement kiosque vérifié par test (demandez à votre technicien le plus débrouillard de sortir du kiosque : s\u2019il y arrive en 10 minutes, un attaquant y arrivera), et mise à jour des OS embarqués sur fenêtre d\u2019arrêt.',
        ],
        keyPoints: [
          'Le kiosque Windows se contourne : tester le breakout, pas le supposer impossible.',
          'Écrans embarqués : comptes par défaut, USB de récupération, transfert de projet non contrôlé.',
          'Mots de passe au coffre, USB en liste blanche, comptes opérateur minimaux.',
        ],
      },
      {
        id: 'sans-fil-industriel',
        title: 'Wi-Fi, Bluetooth et LoRaWAN industriels',
        duration: '8 min',
        body: [
          'Le Wi-Fi industriel est légitime (terminaux embarqués, AGV, maintenance) mais il est souvent géré en parent pauvre : WPA2-PSK partagé, SSID bureautique qui déborde sur l\u2019atelier, points d\u2019accès oubliés. Les bases : SSID OT dédié, WPA2/WPA3-Entreprise avec comptes nominatifs, terminaux gérés (MDM), points d\u2019accès dans la zone OT (pas de pont vers l\u2019IT sans conduit déclaré) et sondes de détection des réseaux pirates.',
          'Le Bluetooth et les liaisons point à point des outils de maintenance (diagnostics moteurs, configurateurs de variateurs) sont des canaux courts mais réels : un poste d\u2019ingénierie connecté en Bluetooth à un variateur est joignable à quelques mètres. On les encadre par des règles simples : pas de Bluetooth sur les postes d\u2019ingénierie sauf besoin documenté, appareils appairés listés, procédure en zone contrainte.',
          'LoRaWAN et les réseaux capteurs longue portée servent aux mesures non critiques (températures, niveaux, compteurs). Le chiffrement AES-128 est natif, mais la sécurité réelle dépend de la gestion des clés (clés identiques sur tout un parc, activation ABP statique, clés détenues par l’opérateur) : on les réserve aux données non sensibles, on isole le serveur réseau qui les reçoit, et on refuse qu\u2019une commande d\u2019actionneur passe par un canal sans authentification forte. Règle générale : le sans-fil est un conduit comme un autre, il se déclare, se chiffre et se surveille.',
        ],
        keyPoints: [
          'SSID OT dédié, WPA2/WPA3-Entreprise nominatif, sondes anti rogue AP.',
          'Bluetooth de maintenance encadré, surtout sur les postes d\u2019ingénierie.',
          'LoRaWAN : mesures non critiques seulement, serveur réseau isolé, pas de commande sans auth forte.',
        ],
      },
    ],
  },
  {
    id: 'telemaintenance',
    title: 'Télémaintenance et accès distants',
    subtitle: 'Bastion, MFA, supports amovibles : encadrer le vecteur d\u2019attaque n°1',
    emoji: '🛰️',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'telemaint-risques',
        title: 'Pourquoi la télémaintenance est le vecteur n°1',
        duration: '8 min',
        body: [
          'Une usine moderne dépend d\u2019intervenants externes à distance : constructeur de la ligne, intégrateur, mainteneur des IHM, prestataire d\u2019exploitation. Dans les rapports d\u2019incident OT, l\u2019accès distant est le point d\u2019entrée récurrent : VPN d\u2019un prestataire compromis (la chaîne d\u2019approvisionnement par l\u2019accès, pas par le logiciel), mot de passe partagé entre dix techniciens, boîte à outils de type TeamViewer installée \u00ab pour dépanner \u00bb et jamais retirée, modem 4G de secours oublié dans une armoire.',
          'Les cas d\u2019école sont bien documentés : l\u2019attaque de la station de traitement d\u2019eau de Oldsmar (2021) est passée par un accès de télémaintenance avec un mot de passe partagé ; les grands incidents ransomware industriels commencent souvent par un accès distant de prestataire sans MFA. Le pattern est toujours le même : un canal pratique, ouvert en permanence, avec une identité générique.',
          'Le réflexe d\u2019auditeur : demander la liste des accès distants OT, puis vérifier trois choses — qui a un compte (nominatif ou partagé ?), comment l\u2019accès s\u2019authentifie (MFA ou simple mot de passe ?), et quand le flux est ouvert (permanence ou fenêtre ?). Trois \u00ab partagé / mot de passe seul / permanent \u00bb d\u2019affilée et vous avez décrit la vulnérabilité la plus rentable du site.',
        ],
        keyPoints: [
          'Prestataires à distance : le point d\u2019entrée récurrent des incidents OT.',
          'Oldsmar 2021 : accès de télémaintenance + mot de passe partagé.',
          'Trois questions : nominatif ? MFA ? ouvert en permanence ?',
        ],
      },
      {
        id: 'telemaint-controles',
        title: 'Encadrer un accès distant : bastion, MFA, fenêtres',
        duration: '9 min',
        body: [
          'L\u2019architecture cible : l\u2019intervenant externe n\u2019accède jamais directement à l\u2019OT. Il se connecte à un bastion (jump host OT) en DMZ industrielle, avec authentification forte (MFA, idéalement par application mobile ou jeton, jamais SMS seul), un compte nominatif créé pour l\u2019intervention et désactivé après, et l\u2019enregistrement de session (vidéo ou journal complet). Le bastion ne donne accès qu\u2019aux équipements dont l\u2019intervention a besoin.',
          'La procédure compte autant que la technique : demande d\u2019intervention avec objet et périmètre, validation par l\u2019exploitant, fenêtre de maintenance déclarée (l\u2019accès s\u2019ouvre pour la fenêtre, pas en permanence), et un point de contact du site joignable pendant l\u2019intervention. Les VPN permanents d\u2019un prestataire sont à proscrire : le site pilote l\u2019ouverture du flux, pas l\u2019inverse. Les outils de contrôle à distance grand public (TeamViewer, AnyDesk) s\u2019installent via le bastion durci, jamais en direct depuis l\u2019OT vers Internet.',
          'Côté journalisation : chaque session doit laisser une trace exploitable (qui, quand, quoi, captures), alimentant la détection (connexion d\u2019un prestataire hors fenêtre = alerte) et l\u2019enquête après incident. Un site qui sait décrire ses accès distants en une page et les fermer en une heure a déjà traité 80 % du risque télémaintenance.',
        ],
        keyPoints: [
          'Bastion OT en DMZ industrielle : MFA, comptes nominatifs temporaires, enregistrement de session.',
          'Fenêtres de maintenance déclarées ; VPN permanents des prestataires proscrits.',
          'Toute session journalisée et corrélée à la détection.',
        ],
      },
      {
        id: 'supports-amovibles',
        title: 'Clés USB et portables de maintenance',
        duration: '7 min',
        body: [
          'Le support amovible est le vecteur historique de l\u2019OT : Stuxnet a traversé l\u2019air gap par clé USB, et les postes d\u2019ingénierie restent aujourd\u2019hui des machines souvent non gérées, sans EDR, où l\u2019on branche de tout — clé du prestataire, clé personnelle du technicien, clé récupérée en salon professionnel. Un poste d\u2019ingénierie compromis par USB a un accès privilégié aux automates : c\u2019est le scénario Stuxnet sans la sophistication.',
          'Les contre-mesures : liste blanche USB (device control) sur les postes OT, avec des clés chiffrées répertoriées ; PC de maintenance dédiés, gérés, avec antivirus/EDR, scannés avant et après chaque intervention ; une station de transfert (\u00ab USB disinfection station \u00bb) pour les données qui doivent entrer ; et l\u2019interdiction des clés personnelles, vérifiée par contrôle et non par affiche. Les programmes automates et projets IHM transitent par ce circuit, jamais par mail ou partage bureautique.',
          'Pour les prestataires, la règle s\u2019écrit dans le contrat : le matériel introduit sur site est déclaré, scanné à l\u2019entrée et à la sortie, et branché sur le réseau OT uniquement via les accès contrôlés (bastion, station dédiée). Un portable de maintenance est un pivot potentiel : le traiter comme un équipement tiers à risque, pas comme un outil neutre.',
        ],
        keyPoints: [
          'Stuxnet a traversé l\u2019air gap par USB : le vecteur reste d\u2019actualité.',
          'Liste blanche USB, clés chiffrées répertoriées, PC de maintenance dédiés et scannés.',
          'Matériel prestataire déclaré et scanné à l\u2019entrée : règle contractuelle.',
        ],
      },
    ],
  },
  {
    id: 'analyse-risque',
    title: 'Analyse de risque cyber OT',
    subtitle: 'Relier menaces cyber et dangers du procédé pour décider où investir',
    emoji: '🎯',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'hazop-cyberpha',
        title: 'Du HAZOP au CyberPHA',
        duration: '9 min',
        body: [
          'Les industriels maîtrisent depuis longtemps l’analyse des dangers procédé : HAZOP, analyse de couches de protection (LOPA), études de sûreté de fonctionnement. Ces méthodes recensent les causes initiatrices (défaillance de vanne, erreur opérateur, perte d’utilité) et vérifient que des barrières suffisantes empêchent l’événement redouté : explosion, rejet toxique, casse machine. Historiquement, elles supposent des défaillances aléatoires et indépendantes.',
          'Le CyberPHA reprend la même grille en ajoutant une cause initiatrice nouvelle : l’action malveillante délibérée sur un système programmable. La différence est de taille, car un attaquant ne tombe pas en panne au hasard : il peut déclencher plusieurs défaillances à la fois et neutraliser en même temps l’alarme qui devait les signaler. Une barrière jugée indépendante dans une LOPA classique ne l’est plus si elle partage le même réseau, le même poste d’ingénierie ou le même mot de passe que le système de conduite.',
          'L’exercice consiste donc à distinguer les barrières « piratables » (automate, SIS programmable, IHM, alarme logicielle) des barrières physiques non programmables : soupape de sûreté, disque de rupture, clapet mécanique, limiteur de survitesse mécanique, cuvette de rétention. Ces dernières restent efficaces quel que soit l’état du réseau. Le résultat d’un CyberPHA est une liste de scénarios où seule une barrière piratable sépare l’attaquant d’une conséquence grave : ce sont eux qui justifient en priorité segmentation, durcissement et surveillance.',
        ],
        keyPoints: [
          'Le CyberPHA ajoute l’attaque délibérée comme cause initiatrice dans l’analyse des dangers.',
          'Un attaquant peut provoquer plusieurs défaillances simultanées et masquer les alarmes.',
          'Les barrières physiques non programmables (soupape, disque de rupture) résistent à toute cyberattaque.',
        ],
      },
      {
        id: 'iec62443-3-2-zcr',
        title: 'IEC 62443-3-2 pas à pas',
        duration: '10 min',
        body: [
          'La partie 3-2 de l’IEC 62443 décrit comment évaluer le risque d’un système et en déduire des zones, des conduits et des niveaux de sécurité cibles. Elle s’organise en sept exigences, les ZCR (Zone and Conduit Requirements). ZCR 1 : identifier le système considéré (SUC, System under Consideration), ses frontières et ses points d’accès. ZCR 2 : réaliser une évaluation initiale du risque, souvent sur le pire cas, pour mesurer l’enjeu global.',
          'ZCR 3 : partitionner le SUC en zones (actifs partageant les mêmes exigences de sécurité) reliées par des conduits (canaux de communication contrôlés). Les systèmes de sécurité (SIS), les équipements sans fil ou les accès distants forment en général des zones distinctes. ZCR 4 : comparer le risque initial au risque tolérable défini par l’organisation ; s’il est déjà acceptable, l’analyse peut s’arrêter là. ZCR 5 : sinon, mener une évaluation détaillée par zone et par conduit, menace par menace, en tenant compte des contre-mesures existantes.',
          'Cette évaluation détaillée fixe pour chaque zone un Security Level cible (SL-T, de 1 à 4) qui exprime le niveau d’attaquant contre lequel elle doit tenir. ZCR 6 : documenter le tout dans les exigences de cybersécurité (CRS, Cybersecurity Requirements Specification) qui serviront de base aux appels d’offres et à l’intégrateur. ZCR 7 : faire approuver ces exigences par le propriétaire de l’actif, qui reste responsable du risque résiduel. Le document vit ensuite avec l’installation et se révise à chaque modification significative.',
        ],
        keyPoints: [
          'Sept exigences ZCR : SUC, évaluation initiale, partition, comparaison au tolérable, évaluation détaillée, CRS, approbation.',
          'Chaque zone reçoit un Security Level cible (SL-T) issu de l’évaluation détaillée.',
          'Le propriétaire de l’actif approuve les exigences et porte le risque résiduel.',
        ],
      },
      {
        id: 'ebios-rm-industrie',
        title: 'EBIOS Risk Manager appliqué à un site industriel',
        duration: '9 min',
        body: [
          'EBIOS Risk Manager est la méthode d’appréciation des risques publiée par l’ANSSI en 2018. Elle se déroule en cinq ateliers. Atelier 1 : le cadrage et le socle de sécurité, c’est-à-dire les valeurs métier à protéger, les événements redoutés et l’écart aux référentiels applicables (guide ANSSI des systèmes industriels, IEC 62443, NIS2). Atelier 2 : les sources de risque et leurs objectifs visés (cybercriminel cherchant une rançon, État cherchant le sabotage, militant, initié malveillant).',
          'Atelier 3 : les scénarios stratégiques, vus à l’échelle de l’écosystème. C’est l’atelier le plus utile en OT, car il oblige à cartographier les parties prenantes : intégrateurs, mainteneurs avec télémaintenance, fabricants qui livrent des mises à jour, sous-traitants de nettoyage industriel qui accèdent aux postes. Beaucoup d’attaques passent par ces tiers plutôt que par une intrusion frontale. Atelier 4 : les scénarios opérationnels, décrits comme une chaîne d’actions techniques (accès initial, mouvement latéral, action sur le procédé), que l’on peut rapprocher de MITRE ATT&CK for ICS.',
          'Atelier 5 : le traitement du risque, avec un plan de mesures priorisé et le risque résiduel accepté par la direction. Dans une usine, la méthode gagne à être menée avec l’exploitation, la maintenance et le responsable sécurité des procédés, pas seulement avec la DSI : ce sont eux qui savent quelles conséquences sont graves et quelles mesures sont réalistes sans arrêter la production. EBIOS RM et l’IEC 62443-3-2 sont complémentaires : la première éclaire les menaces et l’écosystème, la seconde traduit le résultat en zones, conduits et niveaux de sécurité.',
        ],
        keyPoints: [
          'Cinq ateliers : socle, sources de risque, scénarios stratégiques, scénarios opérationnels, traitement.',
          'L’atelier 3 met en lumière les tiers (mainteneurs, intégrateurs) souvent vecteurs d’attaque en OT.',
          'Mener l’analyse avec l’exploitation et la sécurité procédé, pas seulement avec l’IT.',
        ],
      },
    ],
  },
  {
    id: 'vulnerabilites-ot',
    title: 'Gestion des vulnérabilités OT',
    subtitle: 'Lire un avis, prioriser avec méthode, corriger sans arrêter l’usine',
    emoji: '🩹',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'lire-avis-ics',
        title: 'Lire un avis de sécurité ICS',
        duration: '8 min',
        body: [
          'Une vulnérabilité publiée porte un identifiant CVE et, le plus souvent, un score CVSS. La version 3.1 du CVSS reste la plus répandue ; la version 4.0, publiée fin 2023 par le FIRST, la complète avec des métriques mieux adaptées aux conséquences physiques. Le score de base décrit la gravité intrinsèque : vecteur d’accès (réseau, adjacent, local, physique), complexité, privilèges requis, interaction utilisateur et impact sur la confidentialité, l’intégrité et la disponibilité.',
          'En OT, les sources à suivre sont d’abord les avis des fabricants, publiés par leurs équipes de réponse produit (PSIRT) : Siemens ProductCERT, Schneider Electric, Rockwell Automation, ABB… Ils précisent les versions concernées, les correctifs et les mesures de contournement. La CISA publie de son côté des avis ICS (références ICSA) qui synthétisent ces informations, et le CERT-FR diffuse des avis et des alertes en français. Abonnez-vous aux flux qui correspondent à votre inventaire plutôt qu’à tout le catalogue.',
          'Lire un avis, c’est répondre à quatre questions : ai-je ce produit et cette version (d’où l’importance de l’inventaire) ? Le composant vulnérable est-il activé chez moi (un serveur web désactivé n’est pas exposé) ? Le vecteur est-il atteignable depuis une zone où un attaquant peut se trouver ? Existe-t-il un correctif qualifié ou seulement des mesures de contournement ? Sans inventaire fiable des versions de firmware, cette lecture est impossible.',
        ],
        keyPoints: [
          'CVE identifie la faille, CVSS (3.1 ou 4.0) en mesure la gravité intrinsèque.',
          'Sources prioritaires : PSIRT des fabricants, avis ICSA de la CISA, CERT-FR.',
          'Sans inventaire précis des versions, on ne peut pas savoir si un avis nous concerne.',
        ],
      },
      {
        id: 'prioriser-vulns',
        title: 'Prioriser au-delà du score CVSS',
        duration: '9 min',
        body: [
          'Un site industriel peut accumuler des centaines de vulnérabilités connues, impossibles à corriger toutes. Trier uniquement par score CVSS conduit à des erreurs : une faille notée 9,8 sur un équipement isolé dans une zone bien filtrée peut être moins urgente qu’une faille notée 7,5 sur une passerelle exposée à Internet et déjà exploitée par des attaquants. Le score de base ignore votre contexte.',
          'Trois aides complètent le CVSS. Le catalogue KEV (Known Exploited Vulnerabilities) de la CISA liste les failles dont l’exploitation réelle est avérée : une entrée KEV sur un actif exposé est une urgence. L’EPSS, publié par le FIRST, estime la probabilité d’exploitation dans les 30 jours suivants. Enfin, la méthode SSVC (Stakeholder-Specific Vulnerability Categorization), promue par la CISA, remplace le score par un arbre de décision : exploitation constatée, automatisable ou non, impact sur la mission, et aboutit à quatre décisions : Track, Track*, Attend, Act.',
          'Le contexte OT ajoute deux critères décisifs : l’exposition réseau (l’actif est-il joignable depuis Internet, l’IT, la DMZ ou seulement depuis sa cellule ?) et la conséquence procédé (que se passe-t-il physiquement si l’équipement est arrêté ou manipulé ?). Une méthode simple consiste à croiser exploitation avérée, exposition et conséquence pour classer chaque vulnérabilité en « corriger en urgence », « mesure compensatoire puis fenêtre planifiée » ou « suivre lors de la maintenance normale ».',
        ],
        keyPoints: [
          'Le CVSS de base ignore l’exposition réelle et la conséquence sur le procédé.',
          'KEV (exploitation avérée), EPSS (probabilité) et SSVC (Track, Track*, Attend, Act) affinent la décision.',
          'En OT, croiser exploitation, exposition réseau et conséquence physique.',
        ],
      },
      {
        id: 'patch-management-ot',
        title: 'Patch management OT et mesures compensatoires',
        duration: '10 min',
        body: [
          'Appliquer un correctif sur un automate ou un serveur SCADA n’a rien d’anodin : redémarrage, risque d’incompatibilité avec le projet d’ingénierie, perte éventuelle de garantie ou de certification. La première étape est donc de vérifier que le correctif est qualifié par le fabricant du système de conduite pour votre version, puis de le tester sur un banc ou un environnement représentatif avant de l’installer en production, pendant une fenêtre d’arrêt planifiée et avec une sauvegarde vérifiée permettant le retour arrière.',
          'Quand le correctif n’existe pas, n’est pas qualifié ou ne peut être installé avant le prochain arrêt technique, on met en place des mesures compensatoires. Le patch virtuel consiste à bloquer l’exploitation au niveau réseau, par une règle d’IPS industriel ou de pare-feu applicatif. La segmentation réduit l’exposition en limitant qui peut joindre le service vulnérable. Le durcissement désactive le composant concerné (serveur web, service inutile) ou impose une authentification. La surveillance ajoute une règle de détection ciblée sur la tentative d’exploitation.',
          'Chaque vulnérabilité non corrigée doit faire l’objet d’une dérogation tracée : actif concerné, mesure compensatoire appliquée, responsable, date de réexamen et échéance de correction (par exemple au prochain arrêt annuel). Sans ce suivi, les mesures provisoires deviennent définitives et oubliées. Les indicateurs utiles pour la direction ne sont pas le nombre brut de failles, mais la part des vulnérabilités exploitées et exposées qui sont traitées dans les délais fixés.',
        ],
        keyPoints: [
          'Correctif qualifié par le fabricant, testé sur banc, installé en fenêtre avec retour arrière possible.',
          'Sans correctif : patch virtuel IPS, segmentation, désactivation du service, détection ciblée.',
          'Toute vulnérabilité laissée ouverte fait l’objet d’une dérogation datée et réexaminée.',
        ],
      },
    ],
  },
  {
    id: 'menaces-actuelles',
    title: 'Menaces OT récentes (2022-2024)',
    subtitle: 'Industroyer2, Pipedream, CyberAv3ngers, FrostyGoop, Volt Typhoon',
    emoji: '🛰️',
    level: 'Avancé',
    lessons: [
      {
        id: 'industroyer2-pipedream',
        title: 'Industroyer2 et Pipedream (2022)',
        duration: '9 min',
        body: [
          'En avril 2022, en pleine guerre en Ukraine, le groupe Sandworm, attribué au renseignement militaire russe, a tenté de couper l’électricité d’un fournisseur ukrainien avec Industroyer2. Héritier de l’Industroyer de 2016, ce maliciel parlait directement le protocole IEC 60870-5-104 pour envoyer des ordres d’ouverture de disjoncteurs en sous-station, avec une configuration codée en dur propre à la cible. Il était accompagné du destructeur CaddyWiper, chargé d’effacer les systèmes pour retarder le rétablissement.',
          'L’attaque a été déjouée par le CERT-UA avec l’appui d’ESET, avant que les commandes ne produisent leur effet. Leçons : les protocoles de téléconduite sans authentification restent exploitables, les attaquants préparent des charges sur mesure pour une cible précise, et l’association d’une action sur le procédé avec un effacement des systèmes vise à prolonger la panne. La capacité de reprise en conduite manuelle et des sauvegardes hors ligne sont décisives.',
          'La même année, un avis conjoint de la CISA, du DOE, de la NSA et du FBI (avril 2022) a révélé Pipedream, aussi appelé Incontroller : une boîte à outils modulaire visant notamment les automates Schneider Electric Modicon, les automates Omron Sysmac NX et les serveurs OPC UA. Particularité : elle a été découverte avant d’avoir été employée contre une cible. Elle montre qu’un acteur étatique peut industrialiser des capacités d’attaque contre des équipements très répandus, utilisables dans de nombreux secteurs.',
        ],
        keyPoints: [
          'Industroyer2 (2022, Sandworm) : commandes IEC-104 sur disjoncteurs et effaceur CaddyWiper, déjoué par CERT-UA et ESET.',
          'Pipedream/Incontroller : boîte à outils visant Modicon, Omron Sysmac NX et OPC UA, découverte avant emploi.',
          'Reprise manuelle et sauvegardes hors ligne limitent l’effet d’une attaque destructrice.',
        ],
      },
      {
        id: 'cyberav3ngers-frostygoop',
        title: 'CyberAv3ngers et FrostyGoop',
        duration: '9 min',
        body: [
          'Fin 2023, le groupe CyberAv3ngers, lié selon les autorités américaines aux Gardiens de la révolution iraniens, a compromis des automates Unitronics de la gamme Vision exposés sur Internet, dont celui d’une station de surpression de la Municipal Water Authority d’Aliquippa en Pennsylvanie. Aucune technique avancée : les équipements étaient accessibles directement et protégés par un mot de passe par défaut. Les attaquants ont affiché un message de revendication sur l’écran ; l’exploitant est passé en conduite manuelle. L’avis CISA AA23-335A a détaillé les mesures : changer les mots de passe, retirer l’exposition Internet, activer l’authentification multifacteur pour les accès distants.',
          'En janvier 2024, à Lviv en Ukraine, une attaque contre une entreprise de chauffage urbain a privé de chauffage plus de 600 immeubles pendant environ 48 heures, en plein hiver. Le maliciel, baptisé FrostyGoop et décrit par Dragos en juillet 2024, envoyait des commandes Modbus TCP à des contrôleurs ENCO pour fausser leurs mesures et leur fonctionnement. C’est l’un des premiers cas documentés de maliciel utilisant Modbus pour produire un effet physique réel.',
          'Ces deux cas partagent un enseignement simple : l’exposition directe d’équipements OT et l’absence d’authentification des protocoles suffisent à un attaquant peu sophistiqué. Les mesures de base (inventaire des expositions Internet, mots de passe changés, filtrage du port 502 et des ports constructeur, détection des écritures inhabituelles) auraient empêché ou fortement limité ces incidents.',
        ],
        keyPoints: [
          'CyberAv3ngers (fin 2023) : automates Unitronics exposés avec mot de passe par défaut, dont Aliquippa.',
          'FrostyGoop (janvier 2024, Lviv) : Modbus TCP vers des contrôleurs ENCO, 600+ immeubles sans chauffage.',
          'Exposition Internet et protocoles sans authentification suffisent à des attaquants peu avancés.',
        ],
      },
      {
        id: 'volt-typhoon',
        title: 'Volt Typhoon : le pré-positionnement',
        duration: '8 min',
        body: [
          'En février 2024, l’avis conjoint AA24-038A des agences américaines et de leurs partenaires a décrit Volt Typhoon, un acteur attribué à la Chine, présent dans des réseaux d’infrastructures critiques américaines : énergie, eau, transports, communications. Son objectif apparent n’est ni le vol de données ni la rançon, mais le pré-positionnement : s’installer durablement pour pouvoir perturber ces infrastructures en cas de crise ou de conflit. Dans certaines victimes, la présence a pu durer plusieurs années avant détection.',
          'Sa signature est le « living off the land » : plutôt que des maliciels, l’attaquant utilise les outils légitimes déjà présents (commandes d’administration Windows, PowerShell, outils réseau intégrés) et des comptes valides volés. Il passe par des routeurs de petits bureaux (SOHO) en fin de vie, compromis pour masquer son origine : le botnet dit KV, constitué de tels routeurs, a été démantelé par le FBI début 2024. Ces techniques échappent largement aux antivirus fondés sur des signatures.',
          'Pour un exploitant, la défense repose sur des fondamentaux exigeants : journalisation et rétention suffisante des journaux d’authentification et d’administration, recherche de comportements anormaux plutôt que de fichiers malveillants, remplacement des équipements réseau en fin de support, MFA sur les accès d’administration, et surtout segmentation IT/OT solide pour qu’un attaquant installé dans l’IT ne puisse pas atteindre le procédé. La chasse aux menaces (threat hunting) régulière devient nécessaire.',
        ],
        keyPoints: [
          'Volt Typhoon (avis AA24-038A, 2024) : pré-positionnement dans les infrastructures critiques pour une perturbation future.',
          'Living off the land : outils légitimes, comptes valides, routeurs SOHO en fin de vie (botnet KV).',
          'Défense : journaux conservés, détection comportementale, équipements supportés, segmentation IT/OT.',
        ],
      },
    ],
  },
];

const [FUNDAMENTALS, ...OTHER_CORE] = CORE_MODULES;
const [NETWORKING, ...OTHER_TECHNICAL] = TECHNICAL_MODULES;

/** Modules insérés juste après un module du socle, qu'ils approfondissent. */
const FOLLOW_UPS: Record<string, CourseModule[]> = {
  'architecture-securisee': [DMZ_MODULE],
  durcissement: [WINDOWS_LINUX_MODULE],
  'iec-62443': [PROGRAMME_62443_MODULE, EXIGENCES_62443_MODULE],
  'plc-ihm-durcissement': [SANS_FIL_CAPTEURS_MODULE],
};

/** Programme de formation, dans l'ordre pédagogique : les réseaux suivent les fondamentaux. */
export const COURSE_MODULES: CourseModule[] = [
  FUNDAMENTALS,
  NETWORKING,
  ...OTHER_CORE.flatMap((m) => [m, ...(FOLLOW_UPS[m.id] ?? [])]),
  ...OTHER_TECHNICAL,
  ...PROFESSIONAL_MODULES,
];
