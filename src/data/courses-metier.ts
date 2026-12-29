import type { CourseModule } from './courses';

/** Modules orientés métier : enquête, détection, audit, cadre légal, projet, carrière. */
export const PROFESSIONAL_MODULES: CourseModule[] = [
  {
    id: 'forensique-ot',
    title: 'Investigation numérique OT',
    subtitle: 'Preuves automate, poste d’ingénierie, chronologie',
    emoji: '🔎',
    level: 'Avancé',
    lessons: [
      {
        id: 'forensique-preparer',
        title: 'Préserver les preuves sans arrêter l’usine',
        duration: '10 min',
        body: [
          'L’enquête OT poursuit deux buts qui se gênent : comprendre l’attaque et redémarrer vite. La règle : la sécurité des personnes d’abord, puis la stabilité du procédé, puis la preuve. Tout prélèvement est validé avec l’exploitant, car interroger ou redémarrer un automate peut arrêter la production et effacer des traces.',
          'On collecte du plus volatil au plus stable : mémoire vive et connexions réseau actives, tampon de diagnostic et programme chargé dans l’automate, journaux des postes et pare-feux, puis images disque et sauvegardes. Un tampon de diagnostic est circulaire : quelques centaines d’événements plus tard, les traces de l’attaque ont disparu. Une photo de l’écran IHM et de la position de la clé vaut aussi preuve.',
          'Chaque élément reçoit une fiche : quoi, où, quand, par qui, empreinte SHA-256, lieu de conservation. C’est la chaîne de possession. On travaille toujours sur une copie. Prévoyez à l’avance une mallette : supports vierges, câbles et adaptateurs, logiciels d’ingénierie dans les bonnes versions, bloqueur en écriture, fiches papier.',
        ],
        keyPoints: [
          'Ordre : personnes, stabilité du procédé, puis preuve.',
          'Collecter du plus volatil au plus stable ; un tampon de diagnostic est circulaire.',
          'Empreinte SHA-256 et fiche de possession pour chaque élément, analyse sur copie.',
        ],
      },
      {
        id: 'forensique-sources',
        title: 'Où chercher : automate et poste d’ingénierie',
        duration: '11 min',
        body: [
          'Dans l’automate : programme en ligne, à comparer avec la référence ; tampon de diagnostic avec passages STOP/RUN et chargements ; version du micrologiciel ; configuration réseau ; comptes. Le programme lu peut mentir : Stuxnet présentait à l’ingénieur un code propre. En cas de doute sérieux, lire depuis un poste sain et comparer l’empreinte du micrologiciel avec celle du constructeur, si l’équipement le permet.',
          'Le poste d’ingénierie est souvent la pièce maîtresse. Événements Windows utiles : 4624 (ouverture de session), 4688 (création de processus, si l’audit est activé), 7045 (service installé), 1102 (journal effacé), 4672 (privilèges spéciaux). S’y ajoutent l’historique des clés USB, les fichiers Prefetch, les projets récemment ouverts et leurs dates.',
          'Autour : pare-feu, VPN et bastion pour l’accès initial, serveur d’historisation pour l’effet sur le procédé, IHM pour les alarmes et actions opérateur, sonde réseau pour les écritures. L’historien est une source d’enquête sous-estimée : il date précisément le moment où une température a commencé à dériver.',
        ],
        keyPoints: [
          'Comparer le programme en ligne à la référence, depuis un poste sain.',
          'Windows : 4624, 4688, 7045, 1102 et 4672 reconstituent l’activité du poste d’ingénierie.',
          'L’historien date le début de l’effet physique.',
        ],
      },
      {
        id: 'forensique-chronologie',
        title: 'Construire la chronologie et le rapport',
        duration: '10 min',
        body: [
          'La chronologie aligne toutes les sources sur une même horloge. Les automates sont souvent réglés à la main, parfois en heure locale sans changement d’heure. Relevez pour chaque équipement l’écart avec une référence au moment du prélèvement, puis convertissez tout en UTC. Sans cette étape, on conclut qu’un effet a précédé sa cause.',
          'Un tableau suffit pour commencer : heure UTC, source, événement, niveau de confiance, technique MITRE ATT&CK for ICS. Exemple : 02:14 connexion VPN d’un prestataire ; 02:31 ouverture du projet sur le poste d’ingénierie ; 02:38 téléchargement de programme vers l’automate (T0843) ; 02:41 dérive de pression visible dans l’historien. Les trous sont aussi importants que les événements.',
          'Le rapport sépare les faits, les hypothèses et les recommandations. Il répond à : accès initial, étendue, effet sur le procédé, présence éventuelle de l’attaquant, conditions de reprise. Pensez au droit : dépôt de plainte, notification si l’entité est assujettie à NIS2, et, si l’assurance doit intervenir, plainte dans les 72 heures suivant la connaissance de l’atteinte (Code des assurances, article L12-10-1).',
        ],
        keyPoints: [
          'Mesurer l’écart d’horloge de chaque équipement, puis tout convertir en UTC.',
          'Chronologie : heure, source, événement, confiance, technique ATT&CK for ICS.',
          'Rapport : séparer faits, hypothèses et recommandations.',
        ],
      },
    ],
  },
  {
    id: 'ingenierie-detection',
    title: 'Ingénierie de détection et chasse',
    subtitle: 'Écrire, tester et mesurer des règles OT',
    emoji: '📡',
    level: 'Avancé',
    lessons: [
      {
        id: 'detection-couverture',
        title: 'Choisir quoi détecter',
        duration: '10 min',
        body: [
          'On ne commence pas par l’outil mais par le scénario. Partez des événements redoutés de l’analyse de risque, listez les techniques ATT&CK for ICS nécessaires pour y arriver, puis cherchez quelle donnée les montrerait. Exemple : modification de paramètre (T0836) visible par une écriture Modbus ou CIP sur le réseau et par un saut dans l’historien.',
          'Construisez une matrice de couverture : technique, source de données, règle, état (absente, testée, en production). Elle rend visibles les angles morts : sans capture dans les cellules, les écritures entre une IHM compromise et son automate ne sont jamais vues. Une sonde à la frontière IT/OT ne voit que ce qui la traverse.',
          'Les cinq détections au meilleur rendement : nouvel équipement sur le réseau OT, écriture ou chargement de programme depuis une source non prévue, changement de mode de l’automate, connexion distante hors fenêtre, communication OT vers Internet. Elles sont simples, stables et compréhensibles par l’exploitant.',
        ],
        keyPoints: [
          'Partir des événements redoutés, puis techniques, puis données nécessaires.',
          'Une matrice de couverture montre les angles morts, notamment à l’intérieur des cellules.',
          'Une sonde ne voit que le trafic qui passe devant elle.',
        ],
      },
      {
        id: 'detection-regles',
        title: 'Écrire et tester une règle',
        duration: '11 min',
        body: [
          'Une règle réseau exprime une exception à la normale. En syntaxe Suricata : alert modbus !$POSTES_AUTORISES any -> $AUTOMATES 502 (msg:"Ecriture Modbus source non prevue"; modbus: access write; sid:1000001; rev:1;). La force de la règle vient de la variable, donc de l’inventaire : une liste de postes périmée rend la règle bruyante ou aveugle.',
          'Zeek produit des journaux structurés plutôt que des alertes ; la CISA publie des analyseurs industriels (ICSNPP) pour BACnet, ENIP/CIP, S7comm et d’autres. Sigma décrit des règles sur journaux indépendantes du SIEM, utiles pour les postes d’ingénierie. Versionnez les règles comme du code, avec auteur, objectif, faux positifs connus et conduite à tenir.',
          'Tester signifie rejouer : une capture contenant l’attaque doit déclencher, une capture normale d’une semaine ne doit pas noyer l’analyste. On rejoue vers une sonde de test, jamais vers le réseau de production. Prévoyez les cas particuliers : maintenance annuelle, redémarrage de ligne, bascule de serveur redondant.',
        ],
        keyPoints: [
          'La qualité d’une règle dépend de l’inventaire qui alimente ses variables.',
          'Suricata alerte, Zeek journalise, Sigma décrit des règles sur journaux.',
          'Toute règle est rejouée sur une capture d’attaque et sur une capture normale.',
        ],
      },
      {
        id: 'detection-chasse',
        title: 'Chasser et mesurer',
        duration: '9 min',
        body: [
          'La chasse part d’une hypothèse, pas d’une alerte : « un attaquant utilise un compte de prestataire en dehors de ses interventions ». On définit les données, la période, le résultat attendu, puis on cherche. Trois issues utiles : un incident, une nouvelle règle, ou la preuve qu’une source de journaux manque.',
          'Hypothèses adaptées à l’OT : outil d’administration légitime lancé depuis un poste inhabituel, nouvelle liaison entre deux cellules, logiciel d’ingénierie sur un poste non prévu, requêtes d’identification à cadence régulière, valeurs figées dans l’historien. Des données trop parfaites peuvent indiquer un rejeu.',
          'Mesurez peu mais utilement : part des techniques prioritaires couvertes et testées, délai de détection, délai de qualification avec l’exploitant, taux de faux positifs par règle, part des sites réellement observés. Un nombre d’alertes traitées ne dit rien de la sécurité. Un exercice commun SOC et exploitation, une fois par an, vaut mieux qu’un tableau de bord flatteur.',
        ],
        keyPoints: [
          'La chasse teste une hypothèse et produit un incident, une règle ou un manque identifié.',
          'Des valeurs trop régulières peuvent trahir un rejeu de mesures.',
          'Mesurer la couverture testée et les délais, pas le nombre d’alertes.',
        ],
      },
    ],
  },
  {
    id: 'audit-pentest-ot',
    title: 'Audit et test d’intrusion OT',
    subtitle: 'Cadre légal, méthode sans danger, rapport',
    emoji: '🧭',
    level: 'Avancé',
    lessons: [
      {
        id: 'audit-cadre',
        title: 'Autorisation, périmètre et règles',
        duration: '10 min',
        body: [
          'En France, accéder frauduleusement à un système est puni par l’article 323-1 du Code pénal, jusqu’à trois ans d’emprisonnement et 100 000 euros d’amende, davantage en cas de modification ou d’atteinte à un système de l’État. Une intention pédagogique ne protège pas. Il faut une autorisation écrite de l’entité qui a autorité sur le système, et l’accord des tiers concernés : hébergeur, intégrateur, exploitant.',
          'Les règles d’engagement précisent : périmètre exact et exclusions (le SIS presque toujours), techniques permises, horaires, contacts joignables, procédure d’arrêt immédiat, traitement des données, preuve attendue. Ajoutez un critère d’arrêt objectif : perte de communication, alarme procédé ou demande de l’exploitant.',
          'Distinguez les prestations : audit d’architecture, de configuration, organisationnel et physique, test d’intrusion, exercice red team. En OT, l’audit d’architecture et de configuration apporte souvent plus qu’un test offensif, à risque quasi nul. En France, la qualification PASSI de l’ANSSI identifie les prestataires d’audit de confiance.',
        ],
        keyPoints: [
          'Sans autorisation écrite, un test est un délit (article 323-1 du Code pénal).',
          'Règles d’engagement : périmètre, exclusions, horaires, contacts, critère d’arrêt.',
          'PASSI : qualification ANSSI des prestataires d’audit.',
        ],
      },
      {
        id: 'audit-methode',
        title: 'Tester sans casser',
        duration: '12 min',
        body: [
          'Progressez du moins au plus intrusif. D’abord documents et entretiens, puis configurations des pare-feux et commutateurs, puis capture passive, puis visite des armoires. Ce travail révèle déjà l’essentiel : règles « any any », double attachement réseau, routeurs cellulaires, mots de passe affichés, postes obsolètes.',
          'Le test actif vise en priorité une maquette ou un équipement de rechange. En production, limitez-vous à la frontière IT/OT, aux postes et serveurs, et à des requêtes d’identification natives, une cible à la fois, avec l’exploitant à côté. Un balayage agressif a déjà arrêté des automates : piles TCP/IP fragiles, tables de connexions minuscules. Pas de fuzzing, pas d’exploitation, pas d’écriture sur un équipement qui pilote un procédé.',
          'Démontrer l’accès suffit : une capture d’écran du projet ouvert en lecture prouve l’impact sans envoyer un ordre STOP. Pour préparer, travaillez en laboratoire : OpenPLC, Factory I/O, GRFICSv2, Conpot, ou un automate d’occasion. Outils courants : Wireshark, Nmap avec des scripts ciblés et une cadence lente, GRASSMARLIN pour la cartographie passive.',
        ],
        keyPoints: [
          'Aller du moins intrusif au plus intrusif : documents, configurations, capture, actif.',
          'Aucun fuzzing, aucune exploitation ni écriture sur un équipement en production.',
          'Prouver l’accès suffit ; l’impact se démontre sur maquette.',
        ],
      },
      {
        id: 'audit-rapport',
        title: 'Rédiger un rapport qui fait agir',
        duration: '10 min',
        body: [
          'Le rapport s’adresse à deux publics. La direction lit une page : risques en termes d’arrêt, de sécurité, d’environnement et de coût, puis trois priorités. L’équipe technique a besoin du détail : preuve, actifs concernés, conditions, correction, moyen de vérifier. Écrivez « un prestataire peut arrêter la ligne 2 depuis Internet », pas « port 44818 ouvert ».',
          'Une constatation solide comprend : titre orienté conséquence, description factuelle, preuve datée, scénario, gravité argumentée, recommandation réaliste avec solution d’attente, effort estimé. Reliez-la à une référence : exigence IEC 62443-3-3, mesure ANSSI, technique ATT&CK. Le score CVSS seul ne suffit pas, car il ignore l’effet physique.',
          'Classez en trois horizons : immédiat (retirer une exposition Internet, changer un mot de passe par défaut), prochain arrêt programmé, projet. Présentez les constats à l’exploitant avant la direction : il corrige les erreurs de contexte et devient un allié. Prévoyez enfin une contre-visite, et protégez le rapport : c’est un mode d’emploi pour attaquer le site.',
        ],
        keyPoints: [
          'Titrer une constatation par sa conséquence, pas par son port.',
          'Trois horizons : immédiat, prochain arrêt programmé, projet.',
          'Le rapport d’audit est lui-même un document sensible.',
        ],
      },
    ],
  },
  {
    id: 'menaces-2026',
    title: 'Menaces OT 2025-2026',
    subtitle: 'Pologne, eau américaine, froid commercial européen',
    emoji: '🚨',
    level: 'Avancé',
    lessons: [
      {
        id: 'pologne-2025',
        title: 'Pologne, 29 décembre 2025',
        duration: '9 min',
        body: [
          'Le 29 décembre 2025, une attaque coordonnée et purement destructrice a visé en Pologne plus de 30 parcs éoliens et solaires, une grande centrale de cogénération alimentant près de 500 000 clients en chaleur, et une entreprise manufacturière. Le CERT Polska a publié un rapport détaillé en janvier 2026.',
          'Dans les postes de raccordement, des équipements FortiGate exposés servaient de VPN et de pare-feu, et des identifiants par défaut étaient restés sur des équipements industriels. Les attaquants ont endommagé des RTU en corrompant leur micrologiciel, effacé des fichiers système et touché des serveurs série. Conséquence : perte de communication avec le gestionnaire de réseau et de la commande à distance, mais production maintenue. À la centrale, l’EDR a bloqué l’effaceur.',
          'L’attribution diverge : le CERT Polska relie l’infrastructure au groupe connu comme Static Tundra ou Berserk Bear, ESET évoque Sandworm avec une confiance moyenne. Pour un professionnel, la leçon est de citer sa source et son niveau de confiance. Leçons techniques : MFA sur les VPN, mots de passe par défaut éliminés, RTU de rechange et micrologiciels de référence disponibles.',
        ],
        keyPoints: [
          'Pologne, décembre 2025 : plus de 30 sites renouvelables, RTU rendues inutilisables.',
          'Production maintenue, mais visibilité et commande à distance perdues.',
          'Attribution divergente entre CERT Polska et ESET : toujours citer la source.',
        ],
      },
      {
        id: 'eau-us-2026',
        title: 'Les services d’eau américains en 2026',
        duration: '10 min',
        body: [
          'L’avis conjoint AA26-097A, publié le 7 avril 2026 et mis à jour le 22 juillet, décrit des acteurs affiliés à l’Iran qui perturbent des automates exposés sur Internet : CompactLogix et Micro850 de Rockwell, puis Modicon M340 de Schneider et S7-1200 de Siemens. Des fichiers projet ont été modifiés ou exfiltrés, des affichages falsifiés, et des logiques d’arrêt et d’alarme désactivées.',
          'Fin juillet 2026, une vague a verrouillé près de 2 000 MicroLogix dans plus de 100 services d’eau, puis TURNTAG a modifié des valeurs dans environ 300 CompactLogix. Des exploitants sont passés en conduite manuelle, ont diffusé des consignes d’ébullition de l’eau ou arrêté des usines. Dragos suit le groupe sous le nom STRUVITE et présente TURNTAG comme le dixième maliciel ICS connu.',
          'Dragos n’a pas confirmé le lien évoqué publiquement avec CyberAv3ngers : deux campagnes voisines ne sont pas forcément du même acteur. Côté défense, tout tient en peu de mesures : supprimer l’exposition, sécuriser les modems cellulaires, clé sur RUN, mots de passe, copie hors ligne du projet et des valeurs, conduite manuelle répétée.',
        ],
        keyPoints: [
          'AA26-097A : automates Rockwell, Schneider et Siemens exposés, logiques d’alarme désactivées.',
          'TURNTAG est présenté par Dragos comme le dixième maliciel ICS connu, attribué à STRUVITE.',
          'Des exploitants sont passés en conduite manuelle : elle se prépare et se répète avant la crise.',
        ],
      },
      {
        id: 'froid-2026',
        title: 'Froid commercial : une cible de masse',
        duration: '9 min',
        body: [
          'Dans la nuit du 11 au 12 octobre 2026, des contrôleurs de réfrigération exposés sur Internet ont reçu l’ordre de dégivrer. Environ 700 magasins français ont été touchés. Une seconde vague, le 2 novembre, a atteint plusieurs pays européens. Des chambres froides de trois sites de l’Établissement français du sang ont vu leurs réglages changer par l’intermédiaire d’un fournisseur ; les alarmes ont fonctionné et aucun produit sanguin n’a été perdu.',
          'La France a attribué l’opération à l’unité Shahid Kaveh, liée aux Gardiens de la révolution iraniens, et l’Union européenne a adopté des sanctions en décembre. L’alerte CERTFR-2026-ALE-012 cite des contrôleurs Danfoss AK-SM et AK-SC ainsi que des équipements Copeland et Dixell XWEB : le problème dépasse un seul fabricant.',
          'Trois enseignements. Un petit site n’est pas trop petit : l’attaquant choisit l’exposition, pas la notoriété. L’effet se cumule : un magasin est un incident, des centaines sont une crise nationale, ce qui justifie de relever la classe d’équipements répartis. Enfin, une alarme de température indépendante du contrôleur change l’issue.',
        ],
        keyPoints: [
          'Octobre 2026 : environ 700 magasins français touchés, puis une seconde vague européenne le 2 novembre.',
          'Une alarme indépendante du contrôleur a évité toute perte à l’EFS.',
          'De petits sites identiques forment ensemble une cible nationale.',
        ],
      },
    ],
  },
  {
    id: 'cadre-francais',
    title: 'Cadre français : loi Résilience et ANSSI',
    subtitle: 'Loi de décembre 2026, classes C1 à C4, qualifications',
    emoji: '🇫🇷',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'loi-resilience',
        title: 'La loi Résilience et NIS2',
        duration: '10 min',
        body: [
          'La loi n° 2026-1234 du 23 décembre 2026, publiée au Journal officiel du 24 décembre, transpose trois textes européens : la directive REC sur les entités critiques, NIS2, et la directive qui accompagne DORA pour la finance. Le volet cybersécurité concerne environ 15 000 entités, contre quelques centaines sous NIS1.',
          'Ce volet est en vigueur depuis le 25 décembre 2026, mais les dispositions qui renvoient à un décret attendent sa publication. À la date de rédaction de ce cours, fin décembre 2026, les décrets ne sont pas parus. Le volet sur les entités critiques entrera en vigueur par décret, au plus tard le 23 décembre 2027. Vérifiez toujours l’état du texte sur Légifrance.',
          'Obligations principales : mesures proportionnées au risque, approbation et suivi par les dirigeants, formation, encadrement de la sous-traitance, déclaration des incidents importants à l’ANSSI en trois temps (24 heures, 72 heures, un mois). L’ANSSI prépare un référentiel, le ReCyF, dont une version de travail a été publiée en mars 2026. Commencer maintenant : déterminer son statut, cartographier, désigner un responsable, combler les écarts évidents.',
        ],
        keyPoints: [
          'Loi n° 2026-1234 du 23 décembre 2026 : transposition de REC, NIS2 et du volet financier.',
          'Déclaration en trois temps : 24 heures, 72 heures, un mois.',
          'Les décrets restent à paraître : vérifier l’état du texte sur Légifrance.',
        ],
      },
      {
        id: 'anssi-classes',
        title: 'Classer un système : la méthode ANSSI v2',
        duration: '11 min',
        body: [
          'La version 2 du guide de classification définit quatre classes selon la gravité des conséquences d’une attaque : classe 1 impact faible, classe 2 modéré, classe 3 élevé, classe 4 catastrophique. La vraisemblance n’entre plus dans le calcul : l’ancienne méthode à trois classes conduisait trop souvent à la classe 3 et faisait baisser la classe à mesure qu’on se protégeait.',
          'Démarche : définir le cadre et le périmètre, découper en zones, identifier les événements redoutés et leur gravité (humaine, environnementale, macroéconomique, éventuellement économique). La classe est le maximum obtenu. On ajuste ensuite : zones impossibles à séparer alignées sur la plus haute, sites répartis évalués comme s’ils étaient attaqués tous ensemble, dépendances fonctionnelles traitées.',
          'La méthode s’insère dans l’atelier 1 d’EBIOS RM. Elle n’a pas d’équivalence directe avec les SL de l’IEC 62443 : les classes mesurent la criticité des impacts, les SL le niveau de la menace à contrer. Le guide des mesures détaillées, dont la version 2 date de novembre 2025, donne ensuite les exigences par classe. Pour les classes 3 et 4, une vérification de conformité par un organisme qualifié est recommandée.',
        ],
        keyPoints: [
          'Quatre classes fondées sur la gravité des impacts, sans la vraisemblance.',
          'La classe d’une zone est le maximum des gravités de ses événements redoutés.',
          'Classes ANSSI et SL de l’IEC 62443 ne sont pas directement équivalents.',
        ],
      },
      {
        id: 'acteurs-qualifications',
        title: 'Acteurs, qualifications et interlocuteurs',
        duration: '8 min',
        body: [
          'L’ANSSI est l’autorité nationale. Son centre opérationnel, le CERT-FR, publie alertes et avis et reçoit les déclarations d’incident. Les CSIRT régionaux accompagnent les collectivités et les entreprises de taille moyenne, et 17Cyber oriente les victimes. Certains secteurs ont leur propre CERT, comme la santé. Connaître son interlocuteur avant la crise fait gagner des heures.',
          'Les qualifications de l’ANSSI aident à choisir un prestataire : PASSI pour l’audit, PDIS pour la détection, PRIS pour la réponse à incident, PAMS pour l’administration et la maintenance sécurisées, SecNumCloud pour le cloud. La certification de sécurité de premier niveau (CSPN) et les Critères communs portent sur des produits.',
          'Les opérateurs d’importance vitale (OIV) restent soumis à des obligations renforcées pour leurs systèmes d’information d’importance vitale (SIIV). D’autres règles se cumulent : installations classées et Seveso, règlement Machines, Cyber Resilience Act, exigences des assureurs. Le rôle du spécialiste OT est de relier ces obligations à une seule feuille de route, plutôt que d’ouvrir un projet par texte.',
        ],
        keyPoints: [
          'CERT-FR, CSIRT régional, 17Cyber : identifier son interlocuteur avant la crise.',
          'PASSI audit, PDIS détection, PRIS réponse, PAMS administration, SecNumCloud cloud.',
          'Une seule feuille de route pour toutes les obligations, pas un projet par texte.',
        ],
      },
    ],
  },
  {
    id: 'projet-securite-ot',
    title: 'Conduire un projet de sécurité OT',
    subtitle: 'Feuille de route, achats, recette, indicateurs',
    emoji: '📋',
    level: 'Intermédiaire',
    lessons: [
      {
        id: 'projet-feuille-route',
        title: 'Démarrer : les 90 premiers jours',
        duration: '10 min',
        body: [
          'Mois 1 : écouter et voir. Visites avec les exploitants, inventaire des actifs critiques, schéma des flux réel, liste des accès distants. Mois 2 : réduire les risques évidents. Expositions Internet, comptes partagés de prestataires, mots de passe par défaut, sauvegardes hors ligne. Mois 3 : proposer. Analyse de risque simplifiée, cible d’architecture, budget, gouvernance.',
          'Le SANS résume un programme OT en cinq contrôles critiques : plan de réponse à incident propre à l’ICS, architecture défendable, visibilité et surveillance du réseau, accès distant sécurisé, gestion des vulnérabilités fondée sur le risque. C’est un bon plan de départ, lisible par une direction.',
          'La réussite dépend des relations. L’automaticien connaît le procédé, vous connaissez l’attaque ; aucun n’a raison seul. Parlez d’arrêts évités, de sécurité et de qualité. N’imposez jamais une mesure issue de l’IT sans essai : un antivirus qui analyse le dossier d’une supervision peut la ralentir. Nommez un correspondant par site et faites valider les décisions par le responsable de production.',
        ],
        keyPoints: [
          '90 jours : voir, réduire l’évident, puis proposer une cible.',
          'Cinq contrôles critiques du SANS : réponse, architecture, visibilité, accès distant, vulnérabilités.',
          'Aucune mesure IT n’est transposée en OT sans essai avec l’exploitant.',
        ],
      },
      {
        id: 'projet-achats-recette',
        title: 'Cahier des charges, FAT et SAT',
        duration: '10 min',
        body: [
          'La sécurité coûte peu à la conception et cher après. Inscrivez-la au cahier des charges en vous appuyant sur l’IEC 62443 : partie 2-4 pour les pratiques des intégrateurs, 3-3 pour les exigences du système, 4-1 pour le développement chez le fabricant, 4-2 pour les composants. Demandez une réponse exigence par exigence, avec preuve.',
          'Clauses utiles : inventaire logiciel (SBOM), durée de support et délai de correctifs, absence de compte caché, mots de passe remis au client, remise des projets et codes sources, accès distant uniquement par la solution du site, notification d’incident, liste des flux. Sans remise du projet automate, le client dépend entièrement du fournisseur.',
          'La recette usine (FAT) vérifie sur plateforme : comptes par défaut supprimés, services inutiles arrêtés, journaux envoyés, restauration testée. La recette sur site (SAT) vérifie en réel : règles de pare-feu conformes à la matrice des flux, accès provisoires retirés, sauvegarde finale archivée. Une liste de contrôle signée évite que l’accès « temporaire » de mise en service reste ouvert dix ans.',
        ],
        keyPoints: [
          'IEC 62443-2-4 pour l’intégrateur, 3-3 pour le système, 4-1 et 4-2 pour le fabricant.',
          'Exiger la remise des projets, des mots de passe et de la matrice des flux.',
          'FAT sur plateforme, SAT sur site : retirer les accès provisoires avant signature.',
        ],
      },
      {
        id: 'projet-indicateurs',
        title: 'Budget, indicateurs et maintien',
        duration: '9 min',
        body: [
          'Pour obtenir un budget, comparez le coût d’une mesure au coût d’un arrêt. Demandez à la production le coût d’une heure d’arrêt et la durée réaliste de reprise sans sauvegarde testée. Présentez deux ou trois scénarios avec une fourchette et les hypothèses, plutôt qu’une valeur unique faussement précise.',
          'Indicateurs parlants : part des automates avec sauvegarde restaurée avec succès dans l’année, nombre d’accès distants sans MFA, part des actifs inventoriés, équipements exposés sur Internet (objectif zéro), exercices réalisés, délai de retrait d’un compte de prestataire. Chaque indicateur a un responsable et un seuil qui déclenche une action.',
          'La sécurité se dégrade seule : modifications, nouveaux équipements, départs. Intégrez-la à la vie du site : revue cyber dans chaque demande de modification, revue annuelle des accès et des flux, exercice annuel de conduite dégradée, mise à jour de l’analyse de risque après un changement important ou un incident sectoriel.',
        ],
        keyPoints: [
          'Argumenter avec le coût d’une heure d’arrêt et des hypothèses explicites.',
          'Un indicateur utile a un responsable et un seuil d’action.',
          'Une revue cyber accompagne chaque demande de modification.',
        ],
      },
    ],
  },
  {
    id: 'metier-ot',
    title: 'Faire de la cybersécurité OT son métier',
    subtitle: 'Postes, certifications, laboratoire, entretiens',
    emoji: '💼',
    level: 'Débutant',
    lessons: [
      {
        id: 'metier-postes',
        title: 'Les métiers et leurs livrables',
        duration: '9 min',
        body: [
          'Les postes courants : ingénieur ou architecte cybersécurité OT (zonage, pare-feux, accès distants), consultant (audit, analyse de risque, conformité), analyste SOC OT, spécialiste réponse à incident, auditeur ou pentester, responsable cybersécurité industrielle, spécialiste produit chez un fabricant (IEC 62443-4-1, CRA). Les employeurs : exploitants, intégrateurs, cabinets, éditeurs, fabricants, administrations.',
          'Un recruteur juge ce que vous savez produire. Livrables types : inventaire et matrice des flux, schéma de zones et conduits, analyse de risque, dossier d’architecture, règles de pare-feu, fiche réflexe d’incident, rapport d’audit, clauses contractuelles. Entraînez-vous à en réaliser un exemplaire sur une usine fictive : ce sera votre portfolio.',
          'Deux chemins mènent au métier. Venant de l’automatisme, vous avez le procédé : ajoutez réseau, systèmes et attaque. Venant de l’IT ou de la cybersécurité, ajoutez automates, contraintes d’exploitation et sûreté. Dans les deux cas, la compétence rare est de faire travailler les deux mondes ensemble.',
        ],
        keyPoints: [
          'Architecte, consultant, analyste SOC, réponse à incident, auditeur : des livrables différents.',
          'Un portfolio sur une usine fictive montre ce que vous savez produire.',
          'Automaticien ou informaticien : compléter la moitié qui manque.',
        ],
      },
      {
        id: 'metier-certifications',
        title: 'Certifications et formations',
        duration: '9 min',
        body: [
          'Côté ISA, le programme IEC 62443 comporte quatre certificats : fondamentaux (cours IC32), évaluation des risques (IC33), conception (IC34), maintenance (IC37). Le premier est requis avant les autres ; les quatre donnent le titre d’expert. C’est le parcours le plus parlant pour l’architecture et la conformité en Europe.',
          'Côté GIAC, GICSP couvre les bases à la croisée de l’IT, de l’ingénierie et de la cybersécurité, GRID la défense active et la réponse à incident, GCIP la conformité NERC CIP nord-américaine, peu utile en France. Le format et le score requis évoluent : consultez le site officiel avant de vous inscrire. Ces examens sont coûteux ; faites-les financer si possible.',
          'Gratuit et solide : formations en ligne ICS de la CISA, guides de l’ANSSI, NIST SP 800-82, matrice ATT&CK for ICS, MOOC SecNumacadémie. Une certification ouvre une porte mais ne remplace ni la visite d’atelier ni la pratique. Cette application n’en délivre aucune : elle prépare au vocabulaire et aux raisonnements.',
        ],
        keyPoints: [
          'ISA/IEC 62443 : IC32, puis IC33, IC34 et IC37.',
          'GICSP pour les bases, GRID pour la défense ; GCIP vise l’Amérique du Nord.',
          'Formations CISA, guides ANSSI et NIST SP 800-82 sont gratuits.',
        ],
      },
      {
        id: 'metier-labo-entretien',
        title: 'Laboratoire personnel et entretien',
        duration: '11 min',
        body: [
          'Un laboratoire coûte peu : OpenPLC sur un ordinateur ou un Raspberry Pi, une IHM libre, Factory I/O en version d’essai pour simuler un procédé, Wireshark, un pare-feu virtuel, Conpot comme leurre. Isolez-le de votre réseau domestique et d’Internet. Projet conseillé : une cuve avec pompe, trois zones, une attaque Modbus, sa détection, puis un rapport de deux pages.',
          'En entretien, on teste le jugement autant que le savoir. Question classique : « un automate critique a une vulnérabilité notée 9,8, que faites-vous ? » Bonne structure : exposition et exploitabilité, conséquence sur le procédé, mesure compensatoire immédiate, correctif qualifié au prochain arrêt, suivi. Répondre « j’applique le correctif » montre une méconnaissance de l’OT.',
          'Préparez trois récits courts : un problème, votre action, le résultat, même issu du laboratoire. Sachez expliquer Purdue, zones et conduits, Triton et une attaque récente en deux minutes chacun. Posez aussi des questions : qui décide d’arrêter la production, l’inventaire existe-t-il, à qui le poste est-il rattaché ? Dites « je ne sais pas, voici comment je vérifierais » plutôt que d’inventer.',
        ],
        keyPoints: [
          'OpenPLC, simulateur de procédé et Wireshark suffisent pour un laboratoire isolé.',
          'Structure de réponse : exposition, conséquence, compensation, correctif, suivi.',
          'Admettre une limite et décrire sa vérification inspire confiance.',
        ],
      },
    ],
  },
];
