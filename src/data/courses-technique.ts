import type { CourseModule } from './courses';

/** Modules techniques complémentaires : réseaux, automates, sûreté, protocoles, cloud. */
export const TECHNICAL_MODULES: CourseModule[] = [
  {
    id: 'reseaux-ot',
    title: 'Réseaux industriels et analyse de trames',
    subtitle: 'Ethernet industriel, redondance, VLAN, Wireshark',
    emoji: '🌐',
    level: 'Débutant',
    lessons: [
      {
        id: 'reseau-bases-ot',
        title: 'Adresses, ports et VLAN : le socle',
        duration: '10 min',
        body: [
          'Une trame Ethernet transporte une adresse MAC source, une adresse MAC destination et un EtherType qui annonce le contenu : 0x0800 pour IPv4, 0x8892 pour PROFINET temps réel, 0x88B8 pour GOOSE. Le commutateur ne regarde que les adresses MAC ; le routeur et le pare-feu travaillent sur les adresses IP et les ports TCP ou UDP. Un protocole sans couche IP, comme GOOSE, n’est donc jamais filtré par un pare-feu IP placé entre deux sous-réseaux : il ne le traverse simplement pas.',
          'Un VLAN sépare logiquement plusieurs réseaux sur les mêmes commutateurs, grâce à une étiquette 802.1Q de 4 octets. Il cloisonne la diffusion, mais ce n’est une mesure de sécurité que si le routage entre VLAN passe par un filtrage. Un VLAN « automates » routé sans règle vers le VLAN bureautique n’apporte aucune protection.',
          'Quelques ports à connaître par cœur : 102 (S7comm et MMS), 502 (Modbus/TCP), 2404 (IEC 104), 4840 (OPC UA), 20000 (DNP3), 44818 (EtherNet/IP), 47808/UDP (BACnet/IP), 1883 et 8883 (MQTT). Reconnaître un port dans un journal permet de deviner en quelques secondes quel équipement est concerné et si le flux a sa place à cet endroit.',
        ],
        keyPoints: [
          'L’EtherType identifie le protocole de niveau 2 : 0x8892 pour PROFINET RT, 0x88B8 pour GOOSE.',
          'Un VLAN ne protège que si le routage entre VLAN est filtré.',
          'Connaître les ports industriels permet de lire un journal de pare-feu sans documentation.',
        ],
      },
      {
        id: 'reseau-redondance',
        title: 'Topologies, redondance et temps réel',
        duration: '10 min',
        body: [
          'Un atelier tolère mal les coupures. Les réseaux industriels utilisent donc des anneaux et des protocoles de reconvergence rapide : MRP (IEC 62439-2), fréquent avec PROFINET, rétablit le trafic en 200 ms au plus dans un anneau de 50 équipements ; PRP et HSR (IEC 62439-3) dupliquent chaque trame sur deux chemins et ne perdent rien en cas de rupture. RSTP existe aussi, mais son temps de reprise dépend de la topologie.',
          'Ces contraintes limitent les choix de sécurité. Un pare-feu en coupure dans une boucle temps réel ajoute de la latence et un point de panne. On le place entre les cellules, pas à l’intérieur de l’échange cyclique entre un automate et ses entrées/sorties. Il existe des pare-feux industriels avec contournement matériel (bypass) : en panne, ils laissent passer. C’est un arbitrage entre disponibilité et protection, à décider avec l’exploitant.',
          'Le bon réflexe avant toute intervention réseau : demander le temps de cycle, le temps de surveillance (watchdog) et la topologie redondante. Débrancher « juste un câble » dans un anneau déjà dégradé arrête une ligne. Un schéma à jour et l’état réel des anneaux font partie des vérifications préalables à un audit.',
        ],
        keyPoints: [
          'MRP reconverge en 200 ms au plus ; PRP et HSR dupliquent les trames, sans coupure.',
          'Un pare-feu se place entre les cellules, pas dans l’échange cyclique temps réel.',
          'Temps de cycle, watchdog et état des anneaux se vérifient avant de toucher au réseau.',
        ],
      },
      {
        id: 'reseau-capture',
        title: 'Capturer et lire des trames sans risque',
        duration: '12 min',
        body: [
          'La capture passive se fait par un TAP, qui copie le signal, ou par un port miroir (SPAN) configuré sur un commutateur. Le TAP ne perd pas de trames mais impose une coupure pour l’installer ; le SPAN s’active à distance mais peut perdre des paquets si le port de destination sature. Dans les deux cas, le poste de capture ne doit rien émettre : interface sans adresse IP et services désactivés.',
          'Dans Wireshark, distinguez le filtre de capture, appliqué avant enregistrement (tcp port 502), et le filtre d’affichage, appliqué après (modbus.func_code == 6). Démarche conseillée : Statistiques > Conversations pour voir qui parle à qui, Hiérarchie des protocoles pour repérer l’inattendu, puis un filtre sur les fonctions d’écriture : modbus.func_code pour Modbus, s7comm.param.func pour S7, cip.service pour CIP.',
          'Posez toujours les mêmes questions devant une trame : qui émet, vers quel équipement, est-ce une lecture ou une écriture, quelle adresse et quelle valeur, l’équipement a-t-il accepté, et ce flux existait-il hier ? Une écriture est normale venant d’une IHM et anormale venant d’un portable inconnu : le protocole ne suffit pas, c’est le contexte qui qualifie. Des captures publiques pour s’exercer existent, par exemple celles des conférences 4SICS.',
        ],
        keyPoints: [
          'TAP ou port miroir : la capture doit rester strictement passive.',
          'Filtre de capture avant enregistrement, filtre d’affichage après : ce ne sont pas les mêmes syntaxes.',
          'Lecture ou écriture, source connue ou non, acceptée ou non : le contexte qualifie la trame.',
        ],
      },
    ],
  },
  {
    id: 'automates-programmation',
    title: 'Programmer un automate de façon sûre',
    subtitle: 'Cycle, langages IEC 61131-3, codage sécurisé, versions',
    emoji: '🧮',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'plc-cycle-langages',
        title: 'Cycle automate et langages',
        duration: '10 min',
        body: [
          'Un automate répète un cycle : lire les entrées, exécuter le programme, écrire les sorties, puis traiter la communication et le diagnostic. Ce cycle dure en général de quelques millisecondes à quelques dizaines de millisecondes. Un chien de garde arrête le processeur si le cycle dépasse la limite : une boucle mal écrite ou un trafic réseau excessif peut donc provoquer un arrêt.',
          'La norme IEC 61131-3 décrit les langages : le langage à contacts (LD), les blocs fonctionnels (FBD), le texte structuré (ST) et les diagrammes de séquence (SFC, proche du Grafcet). La liste d’instructions (IL) a été déclarée obsolète. Les noms changent selon les constructeurs : CONT, LOG et SCL chez Siemens par exemple.',
          'Pour un spécialiste cyber, savoir lire un programme simple change tout : repérer une sécurité logicielle, suivre une consigne depuis l’IHM jusqu’à la sortie, comprendre l’effet d’une modification. Un exemple : « SI niveau > haut ALORS pompe := FAUX » est une protection. Si un attaquant modifie la valeur « haut » par le réseau, le programme reste identique, mais la protection a disparu.',
        ],
        keyPoints: [
          'Cycle : lecture des entrées, exécution, écriture des sorties, sous surveillance d’un chien de garde.',
          'IEC 61131-3 : LD, FBD, ST et SFC ; savoir lire ST et LD suffit pour analyser la plupart des cas.',
          'Modifier un seuil peut neutraliser une protection sans changer une ligne de programme.',
        ],
      },
      {
        id: 'plc-codage-securise',
        title: 'Les pratiques de codage sécurisé',
        duration: '11 min',
        body: [
          'Le document « Top 20 Secure PLC Coding Practices », publié en 2021 par une communauté d’automaticiens et d’experts en sécurité, rassemble des mesures applicables sans matériel supplémentaire. Idée centrale : l’automate est la dernière barrière avant le procédé, il ne doit donc pas croire aveuglément ce que le réseau lui envoie.',
          'Pratiques à fort effet : valider dans l’automate toute valeur venant de l’IHM (plage, vitesse de variation) ; garder la logique critique dans l’automate et non dans l’IHM ; vérifier la cohérence d’entrées et de sorties liées, par exemple jamais « vanne ouverte » et « vanne fermée » ensemble ; réserver des zones mémoire distinctes en lecture et en écriture ; définir un état sûr au redémarrage.',
          'D’autres pratiques servent la détection : enregistrer le temps de cycle et alerter s’il dérive, suivre la durée depuis le dernier redémarrage, surveiller les passages en mode programmation, remonter une somme de contrôle du programme à la supervision lorsque l’automate le permet. Ces signaux coûtent quelques lignes de code et donnent au SOC une visibilité qu’aucune sonde réseau n’apporte.',
        ],
        keyPoints: [
          'L’automate valide lui-même plages et cohérence des valeurs reçues de l’IHM.',
          'La logique critique reste dans l’automate, avec un état sûr défini au redémarrage.',
          'Temps de cycle, redémarrages et somme de contrôle du programme sont des signaux de détection gratuits.',
        ],
      },
      {
        id: 'plc-gestion-versions',
        title: 'Gérer les versions et prouver l’intégrité',
        duration: '9 min',
        body: [
          'Beaucoup de sites ignorent si le programme qui tourne correspond au projet sauvegardé. L’écart vient souvent de corrections faites de nuit et jamais rapportées. Sans référence fiable, impossible de dire après un incident si une modification est malveillante, et la restauration risque de réintroduire un ancien défaut.',
          'Une gestion saine tient en quatre éléments : une sauvegarde de référence par automate, avec version, date et auteur ; une comparaison en ligne/hors ligne planifiée ; une copie hors ligne testée ; une procédure de modification avec demande, validation et mise à jour de la référence. Des outils spécialisés comme octoplant (issu de versiondog et d’AutoSave) automatisent la comparaison pour des parcs multi-constructeurs.',
          'Attention à la portée de la sauvegarde : le projet ne suffit pas. Il faut aussi les paramètres de variateurs, les recettes, les projets IHM, la configuration des commutateurs, les licences et l’installeur du logiciel d’ingénierie dans la bonne version. Le test de restauration se fait sur un automate de rechange : une sauvegarde jamais restaurée reste une hypothèse.',
        ],
        keyPoints: [
          'Sans programme de référence, aucune modification malveillante ne peut être prouvée.',
          'Comparer régulièrement le programme en ligne à la référence, et tracer chaque écart.',
          'Sauvegarder aussi variateurs, recettes, IHM, commutateurs et logiciel d’ingénierie.',
        ],
      },
    ],
  },
  {
    id: 'surete-fonctionnelle',
    title: 'Sûreté fonctionnelle et cybersécurité',
    subtitle: 'SIS, SIL, IEC 61511, règlement Machines',
    emoji: '🛑',
    level: 'Avancé',
    lessons: [
      {
        id: 'sis-sil',
        title: 'SIS, SIF et niveaux SIL',
        duration: '10 min',
        body: [
          'Un système instrumenté de sécurité (SIS) amène le procédé dans un état sûr quand la conduite normale a échoué. Il exécute des fonctions instrumentées de sécurité (SIF) : un capteur, une logique, un actionneur. Exemple : pression trop haute, automate de sécurité, fermeture de la vanne d’alimentation. Il est distinct du système de conduite (BPCS).',
          'Le niveau d’intégrité de sécurité (SIL) quantifie la réduction de risque attendue. En mode faible sollicitation, une SIF SIL 1 réduit le risque d’un facteur 10 à 100, SIL 2 de 100 à 1 000, SIL 3 de 1 000 à 10 000. Le SIL s’applique à la fonction complète : un automate certifié SIL 3 relié à une vanne médiocre ne donne pas une fonction SIL 3.',
          'L’IEC 61508 est la norme générale, l’IEC 61511 sa déclinaison pour les industries de procédé, l’IEC 62061 et l’ISO 13849 celles des machines. Le SIL traite des défaillances aléatoires et systématiques, pas d’un attaquant : une probabilité de panne ne dit rien d’une action volontaire. SIL et Security Level (SL) de l’IEC 62443 sont deux échelles différentes, sans table de conversion.',
        ],
        keyPoints: [
          'Une SIF réunit capteur, logique et actionneur ; le SIL qualifie l’ensemble.',
          'SIL 2 : facteur de réduction du risque de 100 à 1 000 en faible sollicitation.',
          'SIL et SL sont deux échelles distinctes : aucune conversion directe.',
        ],
      },
      {
        id: 'safety-security-convergence',
        title: 'Quand une cyberattaque annule la sécurité',
        duration: '10 min',
        body: [
          'Les analyses de sûreté supposent des barrières indépendantes. Une attaque peut briser cette hypothèse : si la conduite et le SIS partagent le réseau, le poste d’ingénierie ou les comptes, un seul attaquant agit sur les deux. Triton l’a montré en 2017. L’ANSSI ajoute un point important : deux équipements redondants identiques doivent être considérés comme attaqués en même temps.',
          'Depuis l’édition 2016, l’IEC 61511-1 demande une évaluation des risques de sécurité du SIS. Concrètement : le SIS a sa propre zone, le poste d’ingénierie de sécurité est dédié, la clé physique reste en RUN hors intervention, les accès distants sont exclus ou strictement temporaires, et toute écriture depuis la conduite vers le SIS est justifiée une par une.',
          'Certaines barrières sont insensibles au réseau : soupape de sécurité, disque de rupture, arrêt d’urgence câblé, clapet anti-retour. L’approche CCE (Consequence-driven Cyber-informed Engineering) de l’Idaho National Laboratory en tire parti : partir de la conséquence inacceptable, puis ajouter une protection physique qu’aucun paquet ne peut désactiver.',
        ],
        keyPoints: [
          'Deux équipements redondants identiques tombent sous la même attaque.',
          'L’IEC 61511-1 (2016) impose d’évaluer les risques de sécurité du SIS.',
          'Une soupape ou un arrêt câblé reste efficace quel que soit l’état du réseau.',
        ],
      },
      {
        id: 'reglement-machines',
        title: 'Machines : ce que change le règlement européen',
        duration: '8 min',
        body: [
          'Le règlement (UE) 2023/1230 remplace la directive Machines 2006/42/CE à partir du 20 janvier 2027. Il fait entrer la cybersécurité dans la conformité des machines : son annexe III demande une protection contre la corruption, accidentelle ou intentionnelle, des composants matériels et logiciels dont dépend la sécurité.',
          'Pour un constructeur, cela implique d’identifier les logiciels et données critiques pour la sécurité, de protéger leur connexion, et de conserver la trace des interventions légitimes ou non sur ces éléments. Les circuits de commande doivent aussi résister à des tentatives malveillantes prévisibles. Le Cyber Resilience Act s’applique en parallèle aux produits comportant des éléments numériques.',
          'Pour un exploitant, le point sensible est la modification. Une transformation non prévue par le fabricant, y compris logicielle, qui crée un danger nouveau ou augmente un risque peut être une « modification substantielle » : celui qui l’effectue devient alors responsable de la conformité, comme un fabricant. Un projet de modernisation d’automate doit donc associer dès le départ la sûreté, la cybersécurité et le juridique.',
        ],
        keyPoints: [
          'Le règlement (UE) 2023/1230 s’applique au 20 janvier 2027.',
          'Il exige de protéger les éléments de sécurité contre la corruption, même intentionnelle.',
          'Modifier substantiellement une machine peut transférer les obligations du fabricant.',
        ],
      },
    ],
  },
  {
    id: 'ethernet-ip-cip',
    title: 'EtherNet/IP et CIP',
    subtitle: 'Rockwell, messages explicites et implicites, CIP Security',
    emoji: '🔌',
    level: 'Avancé',
    lessons: [
      {
        id: 'cip-modele',
        title: 'CIP : objets, services et connexions',
        duration: '10 min',
        body: [
          'EtherNet/IP transporte le Common Industrial Protocol (CIP) sur Ethernet standard. Le « IP » signifie Industrial Protocol. Très présent chez Rockwell Automation (ControlLogix, CompactLogix), il est géré par l’ODVA et utilisé par de nombreux fabricants. Deux types d’échanges coexistent : les messages explicites, sur TCP 44818, pour la configuration et le diagnostic ; les messages implicites, sur UDP 2222, pour les entrées/sorties cycliques.',
          'CIP modélise chaque équipement en objets : classe, instance, attribut. L’objet Identity (classe 0x01) donne le fabricant, le modèle, la révision et le numéro de série. Des services agissent dessus : lire un attribut (0x0E), l’écrire (0x10), lire une étiquette Logix (0x4C), l’écrire (0x4D), ouvrir une connexion (Forward Open, 0x54).',
          'La commande ListIdentity (0x63) de la couche d’encapsulation interroge l’équipement sans ouvrir de session. Elle est utile à l’inventaire comme à l’attaquant : une seule requête suffit à identifier un automate exposé. Dans Wireshark, les filtres enip et cip séparent l’encapsulation du contenu.',
        ],
        keyPoints: [
          'TCP 44818 pour l’explicite, UDP 2222 pour les entrées/sorties implicites.',
          'L’objet Identity (0x01) révèle fabricant, modèle et révision.',
          'ListIdentity (0x63) répond sans session : pratique pour l’inventaire et pour l’attaquant.',
        ],
      },
      {
        id: 'cip-attaques',
        title: 'Ce qu’un attaquant peut faire',
        duration: '10 min',
        body: [
          'Sans CIP Security, le protocole n’authentifie pas l’émetteur. Quiconque atteint le port 44818 peut lire les étiquettes, et souvent les écrire si leur accès externe est resté en lecture/écriture. La vulnérabilité CVE-2021-22681 a aggravé le constat : une clé mal protégée de Studio 5000 permettait de se faire passer pour le logiciel d’ingénierie auprès des automates Logix.',
          'L’été 2026 l’a démontré à grande échelle. Selon Dragos, une première vague, les 26 et 27 juillet, a verrouillé près de 2 000 MicroLogix 1100 et 1400 dans plus de 100 services d’eau américains, en changeant mots de passe et adresses IP. Puis, du 28 au 31 juillet, le maliciel TURNTAG a visé environ 300 CompactLogix, dont près de 97 % ont vu des valeurs modifiées. Il n’exploitait aucune vulnérabilité et n’utilisait aucun identifiant.',
          'La leçon est double. L’exposition sur Internet, souvent par un routeur cellulaire, suffit à perdre le contrôle. Et un automate peut paraître normal alors que ses valeurs ont été écrasées : il faut une copie de référence des valeurs, pas seulement du programme.',
        ],
        keyPoints: [
          'TURNTAG (juillet 2026) : environ 300 CompactLogix visés, sans vulnérabilité ni identifiant.',
          'CVE-2021-22681 permettait d’usurper Studio 5000 auprès des automates Logix.',
          'Conserver une référence des valeurs d’étiquettes, pas seulement du programme.',
        ],
      },
      {
        id: 'cip-durcissement',
        title: 'Durcir un parc Rockwell',
        duration: '10 min',
        body: [
          'Premier geste : aucun automate joignable depuis Internet, y compris derrière un modem cellulaire. Ensuite, mettre la clé physique sur RUN : en position RUN, la modification du programme à distance est refusée, alors que REM (remote) l’autorise. L’avis CISA AA26-097A recommande précisément cette position et la vérification des fichiers projet avant de quitter RUN.',
          'Dans le projet, régler l’attribut External Access des étiquettes sur Read Only ou None lorsque personne n’a besoin de les écrire ; c’est une mesure gratuite et très efficace contre l’écriture directe. Activer FactoryTalk Security pour les droits d’ingénierie, et vérifier les instructions complémentaires (Add-On Instructions), où une logique malveillante peut se cacher.',
          'CIP Security ajoute l’authentification et le chiffrement par TLS pour l’explicite et DTLS pour l’implicite, sur les équipements compatibles ; un proxy peut protéger certains équipements anciens. Côté réseau, n’autoriser 44818 et 2222 qu’entre les couples connus, et alerter sur tout Forward Open ou service d’écriture provenant d’une source nouvelle.',
        ],
        keyPoints: [
          'Clé sur RUN : la modification du programme à distance est refusée.',
          'External Access en Read Only ou None bloque l’écriture directe des étiquettes.',
          'CIP Security : TLS pour l’explicite, DTLS pour l’implicite, si le matériel le permet.',
        ],
      },
    ],
  },
  {
    id: 'iec-61850',
    title: 'IEC 61850 : le poste électrique numérique',
    subtitle: 'MMS, GOOSE, Sampled Values, IEC 62351',
    emoji: '🗼',
    level: 'Avancé',
    lessons: [
      {
        id: '61850-modele',
        title: 'Modèle de données et bus du poste',
        duration: '10 min',
        body: [
          'L’IEC 61850 décrit la communication et le modèle de données des postes électriques. Les équipements intelligents (IED), relais de protection ou contrôleurs de travée, exposent des nœuds logiques normalisés : XCBR pour un disjoncteur, PTOC pour une protection à maximum de courant temporisée, MMXU pour les mesures. Un même nom a donc le même sens chez tous les fabricants.',
          'Trois familles de messages existent. MMS, sur TCP 102, sert à la supervision et à la commande client/serveur. GOOSE, directement sur Ethernet (EtherType 0x88B8), diffuse en multicast des événements rapides entre IED, comme un ordre de déclenchement, avec un objectif de l’ordre de 3 ms pour les plus critiques. Sampled Values (0x88BA) transmet les mesures échantillonnées de courant et de tension.',
          'Le bus station relie IED et supervision ; le bus process relie les capteurs numériques aux IED. La configuration est décrite dans des fichiers SCL, dont le SCD qui décrit le poste complet. Pour un attaquant, ce fichier est un plan détaillé ; pour un défenseur, c’est une liste blanche toute prête des flux légitimes.',
        ],
        keyPoints: [
          'MMS sur TCP 102 ; GOOSE (0x88B8) et Sampled Values (0x88BA) directement sur Ethernet.',
          'XCBR représente un disjoncteur, PTOC une protection à maximum de courant.',
          'Le fichier SCD décrit tout le poste : à protéger, et à utiliser comme liste blanche.',
        ],
      },
      {
        id: '61850-attaques',
        title: 'Attaquer et détecter sur GOOSE et MMS',
        duration: '11 min',
        body: [
          'Un message GOOSE porte deux compteurs : stNum, qui augmente à chaque changement d’état, et sqNum, qui augmente à chaque répétition. L’abonné retient l’état le plus récent. Un attaquant présent sur le réseau du poste peut publier un message avec un stNum supérieur et un faux état : sans authentification, l’IED l’accepte et ignore ensuite les vrais messages, jugés plus anciens.',
          'Côté MMS, un client non autorisé peut lire le modèle puis commander un appareil si aucun contrôle ne l’empêche. Industroyer, en 2016, contenait un module IEC 61850 qui recherchait les équipements et agissait sur des variables liées aux disjoncteurs.',
          'Le trafic d’un poste est très stable, ce qui aide la détection : saut anormal de stNum, deux adresses MAC sources pour un même identifiant GOOSE, message absent du SCD, client MMS nouveau, commande en dehors d’une manœuvre. Une sonde qui comprend l’IEC 61850 compare directement le trafic au SCD.',
        ],
        keyPoints: [
          'GOOSE : un faux message au stNum supérieur supplante l’éditeur légitime.',
          'Industroyer contenait un module IEC 61850.',
          'Comparer le trafic au SCD révèle éditeurs, clients et messages inattendus.',
        ],
      },
      {
        id: '61850-durcissement',
        title: 'Sécuriser un poste numérique',
        duration: '9 min',
        body: [
          'L’IEC 62351 complète la norme : la partie 3 fixe l’usage de TLS, la partie 4 traite MMS, la partie 6 protège GOOSE et Sampled Values par un code d’authentification, la partie 9 organise la gestion des clés, la partie 8 le contrôle d’accès par rôles. Le chiffrement de GOOSE est rarement retenu à cause du délai : l’authentification suffit au besoin principal, l’intégrité.',
          'En attendant des équipements compatibles, on agit sur le réseau : VLAN dédiés à GOOSE et SV, filtrage multicast, ports inutilisés fermés, contrôle d’accès au port, postes d’ingénierie dédiés, passerelle unique vers le centre de conduite. L’accès physique au poste compte autant que le pare-feu, puisque GOOSE ne sort pas du réseau local.',
          'La synchronisation horaire est un actif critique souvent oublié. PTP (profil IEC/IEEE 61850-9-3) aligne les échantillons ; une horloge faussée peut dégrader les protections qui en dépendent et brouille toute enquête. Surveillez la source de temps, prévoyez une horloge de secours et testez le comportement des protections en cas de perte de synchronisation.',
        ],
        keyPoints: [
          'IEC 62351-6 authentifie GOOSE et SV ; IEC 62351-4 couvre MMS.',
          'VLAN dédiés, filtrage multicast et contrôle des ports compensent l’absence d’authentification.',
          'La source de temps PTP est un actif critique à surveiller et à secourir.',
        ],
      },
    ],
  },
  {
    id: 'cloud-5g-virtualisation',
    title: 'Virtualisation, cloud et 5G en OT',
    subtitle: 'Hyperviseurs, edge, automates virtuels, réseaux privés',
    emoji: '☁️',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'virtualisation-ot',
        title: 'Virtualiser la supervision et les automates',
        duration: '10 min',
        body: [
          'Serveurs SCADA, historiens et postes d’ingénierie tournent souvent sur des machines virtuelles. Bénéfices : instantanés avant mise à jour, reprise rapide, systèmes anciens isolés. Contrepartie : l’hyperviseur devient un point unique. Un attaquant qui le contrôle chiffre ou arrête tous les serveurs d’un coup, et plusieurs groupes de rançongiciel visent directement VMware ESXi.',
          'Mesures : réseau d’administration de l’hyperviseur séparé et inaccessible depuis la bureautique, comptes dédiés hors du domaine Active Directory de l’entreprise, MFA, correctifs suivis, cluster distinct entre IT et OT. Mélanger sur un même hôte des machines virtuelles de zones différentes revient à faire de l’hyperviseur un conduit non contrôlé.',
          'Un instantané n’est pas une sauvegarde : il dépend du même stockage et disparaît avec lui. Il faut une copie hors ligne et un test de restauration. Les automates virtuels (vPLC) arrivent aussi, par exemple le S7-1500V de Siemens : la logique s’exécute sur un serveur, et l’exigence de temps réel comme la sécurité de l’hôte deviennent celles de l’automate.',
        ],
        keyPoints: [
          'L’hyperviseur est un point unique de compromission : administration séparée et comptes dédiés.',
          'Un même hôte ne doit pas mélanger des zones de sécurité différentes.',
          'Un instantané n’est pas une sauvegarde.',
        ],
      },
      {
        id: 'cloud-ot',
        title: 'Relier l’usine au cloud',
        duration: '10 min',
        body: [
          'Les usages courants sont la collecte de données, la maintenance prédictive et la supervision multisite. La question décisive : le cloud reçoit-il seulement des données, ou peut-il commander ? Le premier cas se traite avec un flux sortant depuis la DMZ, voire une diode. Le second fait du compte cloud un accès direct au procédé.',
          'Principes de conception : connexions initiées uniquement depuis l’usine, passerelle edge en DMZ industrielle, identité propre à chaque équipement par certificat, droits limités à ses propres sujets ou files, fonctionnement local garanti en cas de coupure Internet. L’usine doit pouvoir produire sans le cloud.',
          'La responsabilité est partagée : le fournisseur protège son infrastructure, le client reste responsable des identités, des droits, de la configuration et des données. Points de contrat à vérifier : localisation des données, journaux accessibles, délai de notification d’incident, réversibilité. En France, la qualification SecNumCloud de l’ANSSI est la référence pour les données sensibles.',
        ],
        keyPoints: [
          'Remonter des données et commander depuis le cloud sont deux niveaux de risque différents.',
          'Connexions initiées depuis l’usine, passerelle en DMZ, certificat par équipement.',
          'Le client reste responsable des identités et de la configuration.',
        ],
      },
      {
        id: 'cinq-g-industrielle',
        title: 'Réseaux cellulaires et 5G privée',
        duration: '9 min',
        body: [
          'Une 5G privée offre une couverture étendue, de la mobilité pour les véhicules autonomes et une authentification forte par carte SIM. Elle ne remplace pas la segmentation : une fois sur le réseau, un terminal voit ce que l’architecture lui laisse voir. Il faut donc relier la 5G à une zone propre, filtrée comme n’importe quel conduit.',
          'Le découpage en tranches (slicing) isole des usages et leur garantit des performances, mais reste une isolation logique, dépendante du cœur de réseau. Points à vérifier : qui administre ce cœur, où il est hébergé, gestion des SIM volées, comportement en cas de brouillage radio, voie de secours filaire pour les fonctions essentielles.',
          'Le risque le plus courant reste plus banal : le modem ou routeur 4G posé dans une armoire pour dépanner. Avec une adresse IP publique et une redirection de port, il expose l’automate au monde entier. Les attaques de 2026 contre les services d’eau américains ont touché beaucoup de petits sites de ce type. Solution : APN privé, aucun port entrant, VPN avec MFA, inventaire des cartes SIM.',
        ],
        keyPoints: [
          'La SIM authentifie le terminal, mais ne segmente pas le réseau.',
          'Le slicing est une isolation logique, à compléter par un filtrage.',
          'Routeurs cellulaires : APN privé, aucun port entrant, inventaire des cartes SIM.',
        ],
      },
    ],
  },
];
