import type { CourseModule } from './courses';

/**
 * Modules qui complètent le programme en vue des certifications ISA/IEC 62443
 * et GICSP. L'intitulé français des exigences est une traduction libre.
 */

/** Processus : programme de l'exploitant (2-1) et correctifs (2-3). */
export const PROGRAMME_62443_MODULE: CourseModule = {
  id: '62443-programme',
  title: 'IEC 62443 : programme de sécurité et correctifs',
  subtitle: 'Parties 2-1 et 2-3 : éléments du programme, maturité, vie d’un correctif',
  emoji: '📘',
  level: 'Avancé',
  lessons: [
    {
      id: '62443-csms',
      title: 'Du CSMS au programme de sécurité (2-1)',
      duration: '10 min',
      body: [
        'La partie 2-1 s’adresse à l’exploitant : que doit-il organiser pour que la sécurité tienne dans la durée ? L’édition de 2010 décrivait un CSMS, un système de gestion de la cybersécurité : analyser le risque, le traiter, puis surveiller et améliorer. Ce vocabulaire reste courant dans les cours et les questions d’examen.',
        'L’édition 2, publiée en 2024, a changé de structure. Elle parle de programme de sécurité (SP), rangé en huit éléments (SPE) : 1 organisation, 2 gestion de configuration, 3 réseaux et communications, 4 composants, 5 protection des données, 6 contrôle des accès des utilisateurs, 7 événements et incidents, 8 intégrité et disponibilité du système.',
        'Elle évite aussi de refaire ce qu’un système de gestion ISO/IEC 27001 (ISMS) couvre déjà. L’usine s’appuie donc sur l’ISMS de l’entreprise et ajoute ce qui lui est propre : autonomie du réseau, séparation des systèmes de sûreté, supports amovibles dédiés, mode de configuration du SIS.',
        'Pour réviser, vérifiez toujours de quelle édition parle votre support. Une question sur le « CSMS » vise la logique de 2010 ; une question sur les « SPE » vise celle de 2024.',
      ],
      keyPoints: [
        'La 2-1 vise l’exploitant ; la 2-4 vise ses prestataires de services.',
        'Édition 2010 : CSMS. Édition 2024 : programme de sécurité en huit éléments (SPE 1 à 8).',
        'Le programme OT complète l’ISMS de l’entreprise au lieu de le recopier.',
      ],
    },
    {
      id: '62443-spe',
      title: 'Les huit éléments, sur le terrain',
      duration: '11 min',
      body: [
        'SPE 1 à 3 posent le cadre. Organisation : rôles, sensibilisation, sécurité de la chaîne d’approvisionnement, accès physique. Configuration : inventaire, plans du réseau, réglages, maîtrise des changements. Réseaux : séparation du reste de l’entreprise et des systèmes de sûreté, capacité à fonctionner déconnecté, sans-fil et accès distants.',
        'SPE 4 à 6 protègent les moyens. Composants : durcissement, antimaliciel, correctifs. Données : classification, chiffrement, gestion des clés. Utilisateurs : identité, moindre privilège, authentification multifacteur, séparation des tâches.',
        'SPE 7 et 8 préparent le mauvais jour. Événements : détection, journaux, réponse, traitement des vulnérabilités. Disponibilité : continuité, état en cas de défaillance, sauvegardes vérifiées et restaurables.',
        'Exemple : un technicien quitte l’entreprise. SPE 6 impose de retirer son identité, SPE 2 de tracer le changement, SPE 7 de pouvoir relire ses connexions. Un même fait traverse plusieurs éléments : c’est un programme, pas huit classeurs.',
      ],
      keyPoints: [
        'SPE 1-3 : organisation, configuration, réseaux.',
        'SPE 4-6 : composants, données, utilisateurs.',
        'SPE 7-8 : événements et incidents, intégrité et disponibilité.',
      ],
    },
    {
      id: '62443-maturite',
      title: 'Niveau de maturité ou niveau de sécurité ?',
      duration: '9 min',
      body: [
        'Deux échelles de 1 à 4 cohabitent, et les confondre est l’erreur classique. Le niveau de sécurité (SL) qualifie une protection technique : à quel attaquant la zone résiste-t-elle ? Le niveau de maturité (ML) qualifie une façon de travailler : le processus est-il improvisé ou maîtrisé ?',
        'ML 1, initial : on fait au cas par cas, sans trace complète. ML 2, géré : une procédure écrite existe et les personnes sont formées. ML 3, défini et pratiqué : la procédure est appliquée partout et on peut le prouver. ML 4, en amélioration : on mesure les résultats et on progresse.',
        'La différence entre ML 2 et ML 3 se joue sur les preuves. Une belle procédure de sauvegarde sans aucun compte rendu de restauration reste au niveau 2. Avec les comptes rendus de l’année, elle atteint le niveau 3.',
        'Les deux échelles se complètent. Un pare-feu capable de SL 3, dont personne ne relit les règles, protège mal ; une équipe très mûre avec des automates sans authentification aussi.',
      ],
      keyPoints: [
        'SL : force de la protection technique. ML : maîtrise du processus.',
        'ML 1 initial, ML 2 géré, ML 3 défini et pratiqué, ML 4 en amélioration.',
        'Passer de ML 2 à ML 3 demande des preuves d’application.',
      ],
    },
    {
      id: '62443-correctifs',
      title: 'La vie d’un correctif (2-3)',
      duration: '11 min',
      diagram: {
        caption: 'Le fournisseur qualifie, puis l’exploitant autorise et installe.',
        layers: [
          { title: 'Disponible', detail: 'Le correctif existe, personne ne l’a testé', tone: 'red' },
          { title: 'Fournisseur du système', detail: 'En test, puis approuvé, non approuvé ou non applicable', tone: 'blue' },
          { title: 'Publié', detail: 'Le fournisseur le déclare utilisable', tone: 'amber' },
          { title: 'Exploitant', detail: 'En test interne, puis autorisé ou non autorisé', tone: 'accent' },
          { title: 'En vigueur, puis installé', detail: 'Mis à disposition, puis posé pendant un arrêt', tone: 'accent' },
        ],
        links: ['▼ essais de compatibilité', '▼ diffusion', '▼ essais sur une copie de votre installation', '▼ fenêtre de maintenance'],
      },
      body: [
        'La partie 2-3 est un rapport technique : elle recommande une méthode commune aux exploitants et aux fournisseurs. Son idée centrale est de donner un état à chaque correctif, pour que chacun sache où il en est.',
        'Le rapport définit onze états. Côté fournisseur du système : disponible, en test, non approuvé, non applicable, approuvé, publié. Côté exploitant : en test interne, non autorisé, autorisé, en vigueur, installé. « Approuvé » par le fournisseur ne veut donc pas dire « autorisé » chez vous : vos essais restent nécessaires.',
        'Concrètement, l’exploitant tient un inventaire des équipements modifiables et de leurs versions installées, compare régulièrement avec les versions publiées, teste dans un environnement représentatif, puis planifie la pose au prochain arrêt.',
        'Un correctif « non approuvé » ne s’installe pas, même si la faille est grave : il a échoué aux essais du fournisseur. On garde la vulnérabilité ouverte dans le registre et on compense. Avant la pose, on vérifie aussi l’authenticité du fichier : un faux correctif est un excellent cheval de Troie.',
      ],
      keyPoints: [
        'Onze états, du correctif disponible au correctif installé.',
        'Approuvé par le fournisseur n’est pas autorisé par l’exploitant.',
        'Non approuvé : ne pas installer, compenser et suivre la vulnérabilité.',
        'Vérifier l’authenticité d’un correctif avant de le tester.',
      ],
    },
  ],
};

/** Exigences techniques (3-3) et certification ISASecure. */
export const EXIGENCES_62443_MODULE: CourseModule = {
  id: '62443-exigences',
  title: 'IEC 62443 : exigences 3-3 et certification',
  subtitle: 'Les 51 exigences système, les vecteurs de SL et les certificats ISASecure',
  emoji: '📐',
  level: 'Avancé',
  lessons: [
    {
      id: '62443-sr-fr1-3',
      title: 'Lire la 3-3 : identité, usage, intégrité',
      duration: '12 min',
      body: [
        'La partie 3-3 liste ce qu’un système doit savoir faire. Elle décline les sept exigences fondamentales en 51 exigences système, notées SR : 13 pour l’identification, 12 pour le contrôle d’usage, 9 pour l’intégrité, 3 pour la confidentialité, 4 pour les flux, 2 pour la réponse et 8 pour la disponibilité.',
        'Une exigence peut être renforcée par des améliorations, notées RE. Exemple avec SR 1.1, l’identification des personnes : au SL 1, les utilisateurs sont authentifiés, éventuellement par groupe ; au SL 2, chacun a son identité unique (RE 1) ; au SL 3, le multifacteur est exigé depuis un réseau non maîtrisé (RE 2) ; au SL 4, sur tous les réseaux (RE 3).',
        'Dans FR1 on trouve aussi les comptes, les mots de passe, les certificats et l’accès depuis un réseau non fiable (SR 1.13). Dans FR2 : autorisation (SR 2.1), appareils portables (SR 2.3), verrouillage de session (SR 2.5), événements à journaliser (SR 2.8), horodatage (SR 2.11).',
        'FR3 protège ce qui circule et ce qui s’exécute : intégrité des communications (SR 3.1), code malveillant (SR 3.2), intégrité des logiciels (SR 3.4), validation des entrées (SR 3.5). La sortie déterministe (SR 3.6) est typiquement OT : en cas d’attaque, les sorties prennent un état prévu à l’avance.',
      ],
      keyPoints: [
        'La 3-3 contient 51 exigences système (SR), réparties entre les sept FR.',
        'Une amélioration (RE) renforce une SR pour atteindre un SL plus élevé.',
        'SR 1.1 : identité unique dès SL 2, multifacteur sur tous les réseaux au SL 4.',
        'SR 3.6 : les sorties prennent un état prédéfini si le fonctionnement normal est perdu.',
      ],
    },
    {
      id: '62443-sr-fr4-7',
      title: 'Confidentialité, flux, réponse, disponibilité',
      duration: '11 min',
      body: [
        'FR4 tient en trois SR : confidentialité des informations, persistance (effacer les données d’un équipement mis au rebut) et usage de la cryptographie. C’est souvent la famille au SL le plus bas en usine, car une température de four est rarement secrète. Une recette brevetée change la réponse.',
        'FR5 parle d’architecture. SR 5.1 demande la segmentation : logique au SL 1, physique au SL 2. SR 5.2 protège la frontière de zone : au SL 2, tout est refusé par défaut ; au SL 3, la zone sait passer en mode îlot, c’est-à-dire se couper du reste et continuer.',
        'FR6 compte deux SR : accès aux journaux et surveillance continue. FR7 couvre le déni de service, la sauvegarde (SR 7.3), la reprise (SR 7.4), l’alimentation de secours, le moindre service actif (SR 7.7) et l’inventaire (SR 7.8).',
        'Pour chaque SR, posez trois questions : le système sait-il le faire ? Est-ce activé ? Est-ce vérifié ? Un automate capable d’authentifier ses clients mais livré sans mot de passe ne satisfait rien.',
      ],
      keyPoints: [
        'SR 5.2 : refus par défaut au SL 2, mode îlot au SL 3.',
        'FR6 ne compte que deux SR : accès aux journaux et surveillance continue.',
        'SR 7.3 sauvegarde et SR 7.4 reprise : l’une sans l’autre ne suffit pas.',
        'Capable, activé, vérifié : trois questions pour chaque exigence.',
      ],
    },
    {
      id: '62443-vecteur-sl',
      title: 'Les vecteurs SL-T, SL-C et SL-A',
      duration: '10 min',
      body: [
        'Dire « cette zone est SL 2 » est un raccourci. Un niveau de sécurité s’écrit comme un vecteur de sept valeurs, une par exigence fondamentale. Exemple pour une zone de dosage : { 2 2 3 1 2 2 3 }. L’intégrité et la disponibilité y comptent plus que la confidentialité, notée 1.',
        'Trois lettres précisent de quoi on parle. SL-T est la cible, issue de l’analyse de risque. SL-C est la capacité d’un produit ou d’un système bien configuré. SL-A est le niveau réellement atteint sur site. L’objectif est que SL-A rejoigne SL-T.',
        'Comparez toujours valeur par valeur, jamais par moyenne. Avec une cible { 2 2 3 1 2 2 3 } et un niveau atteint { 2 1 3 1 3 2 3 }, il manque FR2, le contrôle d’usage. Le 3 obtenu en FR5 ne rattrape pas ce manque.',
        'Si le produit ne sait pas faire mieux, on ajoute une contre-mesure compensatoire : un pare-feu, un bastion, une procédure. On la documente, car elle devient une partie de la preuve.',
      ],
      keyPoints: [
        'Un SL complet est un vecteur de sept valeurs, de FR1 à FR7.',
        'SL-T cible, SL-C capacité, SL-A atteint.',
        'La comparaison se fait famille par famille : un excès n’efface pas un manque.',
      ],
    },
    {
      id: 'isasecure',
      title: 'Certificats ISASecure : que prouvent-ils ?',
      duration: '9 min',
      body: [
        'ISASecure est le programme de certification lié à l’ISA. Il certifie des produits, des systèmes et des pratiques, pas des personnes. À ne pas confondre avec les certificats ISA/IEC 62443 que vous passez vous-même.',
        'Les principaux : SDLA pour le processus de développement d’un fabricant (partie 4-1), CSA pour un composant (4-2), SSA pour un système (3-3), ICSA pour un composant IIoT. ACSSA vise l’installation en service chez l’exploitant et s’appuie sur les parties 2-1, 2-4, 3-2 et 3-3. L’ancien certificat EDSA a été remplacé par CSA.',
        'Un certificat prouve une capacité : le SL-C d’une version donnée, dans une configuration donnée. Il ne dit rien de votre installation. Un automate certifié, monté avec le mot de passe d’usine et sans pare-feu, n’atteint pas le niveau annoncé.',
        'À la réception d’un certificat, vérifiez quatre points : le modèle exact, la version du micrologiciel, le niveau certifié et sa présence sur la liste publique du programme. D’autres schémas existent, comme celui de l’IECEE.',
      ],
      keyPoints: [
        'SDLA : développement (4-1). CSA : composant (4-2). SSA : système (3-3).',
        'ACSSA évalue une installation en service chez l’exploitant.',
        'Un certificat produit prouve un SL-C, jamais le SL-A de votre site.',
      ],
    },
  ],
};

/** Durcissement des serveurs et postes, axe GICSP. */
export const WINDOWS_LINUX_MODULE: CourseModule = {
  id: 'windows-linux-ot',
  title: 'Durcir Windows et Linux en OT',
  subtitle: 'Domaine, GPO, Kerberos, LDAP, SSH : sans arrêter la supervision',
  emoji: '🖥️',
  level: 'Intermédiaire',
  lessons: [
    {
      id: 'ad-ot',
      title: 'Active Directory et GPO dans l’usine',
      duration: '11 min',
      body: [
        'Un domaine Active Directory centralise comptes et réglages. En OT, il évite les comptes locaux identiques sur chaque poste, mais il devient aussi la cible principale : qui contrôle le domaine contrôle toute la supervision. On garde donc un domaine propre à l’OT, sans relation d’approbation avec celui de la bureautique, et au moins deux contrôleurs de domaine.',
        'Une stratégie de groupe (GPO) applique des réglages à un ensemble de machines : verrouillage, services, pare-feu, journaux. Elles s’appliquent dans l’ordre local, site, domaine, unité d’organisation (OU) ; en cas de conflit, la dernière appliquée gagne. Rangez les postes par rôle : une OU pour les IHM, une pour les serveurs, une pour l’ingénierie.',
        'Le piège OT est la GPO copiée de l’informatique. Un verrouillage d’écran après cinq minutes masque la conduite du procédé ; un redémarrage automatique après mise à jour arrête une IHM en pleine production. On teste chaque GPO sur une machine de banc, puis sur un poste pilote, avant de l’étendre.',
        'Côté comptes : un compte d’administration séparé du compte quotidien, des mots de passe administrateur locaux uniques par machine (Windows LAPS les gère) et aucun administrateur de domaine connecté à une IHM, où son secret pourrait être volé en mémoire.',
      ],
      keyPoints: [
        'Domaine OT distinct, sans approbation avec l’IT, avec deux contrôleurs au moins.',
        'Ordre des GPO : local, site, domaine, OU ; la dernière appliquée l’emporte.',
        'Pas de verrouillage ni de redémarrage automatique aveugle sur un poste de conduite.',
        'LAPS donne à chaque machine son propre mot de passe administrateur local.',
      ],
    },
    {
      id: 'kerberos-ldap',
      title: 'Kerberos, LDAP et NTLM',
      duration: '12 min',
      body: [
        'Kerberos authentifie sans envoyer le mot de passe. L’utilisateur obtient du contrôleur de domaine un ticket initial (TGT), puis l’échange contre un ticket pour chaque service. Kerberos utilise le port 88. Il dépend de l’heure : par défaut, plus de cinq minutes d’écart entre deux machines font échouer la connexion. Une panne NTP peut donc bloquer les ouvertures de session.',
        'Trois attaques à connaître. Le Kerberoasting demande un ticket de service, puis casse hors ligne le mot de passe du compte de service : la parade est un mot de passe long ou un compte de service géré (gMSA). Le « pass-the-ticket » réutilise un ticket volé. Le « golden ticket » en fabrique un avec le secret du compte krbtgt : le domaine entier est alors perdu.',
        'LDAP sert à interroger l’annuaire, sur le port 389. Une authentification simple y passe en clair : on exige LDAPS (port 636) ou StartTLS, et la signature des échanges. Beaucoup d’applications de supervision anciennes utilisent encore LDAP simple : inventoriez-les avant de l’interdire.',
        'NTLM est l’ancien mécanisme de Windows, exposé au relais et au « pass-the-hash ». On commence par journaliser son usage, on corrige les applications qui en dépendent, puis on le restreint. SMBv1, lui, se désactive : c’est la version visée par WannaCry.',
      ],
      keyPoints: [
        'Kerberos échoue par défaut au-delà de cinq minutes d’écart d’horloge.',
        'Kerberoasting : protéger les comptes de service par un gMSA ou un secret long.',
        'LDAP simple passe en clair ; exiger LDAPS ou StartTLS, et la signature.',
        'NTLM : mesurer l’usage, corriger, puis restreindre. SMBv1 : désactiver.',
      ],
    },
    {
      id: 'durcir-linux',
      title: 'Durcir un serveur Linux industriel',
      duration: '10 min',
      body: [
        'Passerelles, historiens, sondes, pare-feux : Linux est partout en OT, parfois sans qu’on le sache. Première étape, réduire : lister les services à l’écoute avec « ss -tulpn », puis désactiver l’inutile avec « systemctl disable --now ».',
        'Ensuite l’accès. SSH par clé, connexion directe de root interdite (PermitRootLogin no), mots de passe refusés une fois les clés en place, écoute limitée au réseau d’administration. Chacun a son compte et utilise sudo, ce qui laisse une trace nominative.',
        'Puis le confinement. Un pare-feu local (nftables) refuse par défaut. SELinux ou AppArmor limite ce qu’un service compromis peut toucher : si une application échoue, on corrige la règle au lieu de tout désactiver. auditd enregistre les actions sensibles, et les journaux partent vers un serveur distant.',
        'Restent les cas embarqués : une passerelle dont le fabricant fournit l’image. Vous n’en gérez ni les paquets ni parfois les comptes. Demandez la durée de support et la SBOM, changez les secrets par défaut, et filtrez autour.',
      ],
      keyPoints: [
        'Lister les services à l’écoute, puis désactiver ceux qui ne servent pas.',
        'SSH par clé, sans root direct, depuis le seul réseau d’administration.',
        'SELinux ou AppArmor : corriger la règle, ne pas couper la protection.',
        'Image fournie par le fabricant : support, SBOM, secrets changés, filtrage autour.',
      ],
    },
    {
      id: 'durcir-sans-casser',
      title: 'Durcir sans casser la production',
      duration: '9 min',
      body: [
        'Partez d’une référence reconnue, comme les CIS Benchmarks, les guides de l’ANSSI ou les bases de sécurité de Microsoft, puis retirez ce que l’éditeur de votre supervision ne supporte pas. Son guide de durcissement passe en premier : s’en écarter peut faire perdre le support.',
        'Sur un poste qui change peu, la liste blanche d’applications est la mesure la plus efficace. AppLocker ou App Control n’autorise que les programmes connus. On commence en mode audit pendant un cycle complet de production, arrêts et maintenance compris, avant de bloquer.',
        'Un système trop ancien pour être corrigé, comme Windows 7 derrière une machine, se traite par l’isolement : aucune navigation, aucun partage, ports filtrés, liste blanche, image disque prête à restaurer et date de remplacement écrite.',
        'La méthode est toujours la même : sauvegarde vérifiée, banc d’essai, poste pilote, extension, contrôle. Et un retour arrière chronométré, car une IHM perdue à trois heures du matin ne laisse pas le temps de chercher.',
      ],
      keyPoints: [
        'Le guide de l’éditeur de la supervision passe avant la référence générique.',
        'Liste blanche : mode audit sur un cycle complet, puis blocage.',
        'Système obsolète : isoler, figer, préparer l’image et dater le remplacement.',
        'Banc, pilote, extension : jamais tout le parc en une fois.',
      ],
    },
  ],
};

/** Niveau 0 et radio industrielle, axe GICSP. */
export const SANS_FIL_CAPTEURS_MODULE: CourseModule = {
  id: 'sans-fil-capteurs',
  title: 'Sans-fil de terrain et capteurs',
  subtitle: 'WirelessHART, ISA100.11a, HART : la sécurité au niveau 0',
  emoji: '📶',
  level: 'Avancé',
  lessons: [
    {
      id: 'capteurs-niveau0',
      title: 'Peut-on croire un capteur ?',
      duration: '10 min',
      body: [
        'Toute la sécurité OT repose sur une hypothèse : la mesure est vraie. Or les capteurs et actionneurs, au niveau 0, n’ont le plus souvent ni authentification ni journal. Un signal 4-20 mA est un courant : rien ne prouve d’où il vient.',
        'HART ajoute un dialogue numérique sur ce même câble 4-20 mA. Il permet de lire un diagnostic, mais aussi de changer l’échelle ou l’amortissement d’un transmetteur, sans authentification dans sa version filaire. Un multiplexeur HART relié au réseau, ou un serveur de gestion d’instruments compromis, atteint alors des centaines d’appareils.',
        'Un exemple d’effet : on change l’échelle d’un transmetteur de niveau de 0-10 m à 0-20 m. Il envoie alors 8 mA au lieu de 12 mA pour 5 m réels. L’automate, resté réglé sur 0-10 m, lit 2,5 m et continue de remplir.',
        'Les parades sont surtout physiques et logiques : cavalier de protection en écriture activé, coffrets fermés, configurateurs portables inventoriés, comparaison périodique des réglages avec une référence. Et la cohérence : un niveau qui baisse alors que la pompe de remplissage tourne doit alerter.',
      ],
      keyPoints: [
        'Au niveau 0, la plupart des appareils n’authentifient personne.',
        'HART filaire permet de modifier un transmetteur sans mot de passe.',
        'Activer le cavalier de protection en écriture après la mise en service.',
        'Croiser les mesures : la physique est un détecteur d’intrusion.',
      ],
    },
    {
      id: 'wirelesshart',
      title: 'WirelessHART',
      duration: '11 min',
      diagram: {
        caption: 'Les appareils se relaient en maillage jusqu’à la passerelle.',
        layers: [
          { title: 'Supervision', detail: 'SCADA, gestion des instruments', tone: 'blue' },
          { title: 'Passerelle et gestionnaire de réseau', detail: 'Admission des appareils, clés, horaires d’émission', tone: 'amber' },
          { title: 'Maillage radio 2,4 GHz', detail: 'Transmetteurs sur pile qui se relaient', tone: 'accent' },
        ],
        links: ['🧱 pare-feu · Modbus TCP, OPC UA ou HART-IP', '📶 messages chiffrés en AES-128'],
      },
      body: [
        'WirelessHART (IEC 62591) relie des transmetteurs par radio à 2,4 GHz. Chaque appareil peut relayer ses voisins : c’est un maillage. Les émissions se font à des instants attribués d’avance et changent sans cesse de canal, ce qui aide à supporter les perturbations.',
        'La sécurité n’est pas une option : le chiffrement AES-128 est toujours actif. Plusieurs clés se partagent le travail. La clé de jonction (join key) sert à entrer dans le réseau. La clé réseau authentifie chaque saut radio. Les clés de session protègent l’échange de bout en bout entre l’appareil et la passerelle.',
        'Le point faible est la clé de jonction. Une même clé pour tout le site, saisie il y a des années et notée dans un classeur, permet d’ajouter un faux appareil. On préfère une clé par appareil, une liste d’appareils admis et un renouvellement après chaque intervention de prestataire.',
        'La norme demande un gestionnaire de sécurité mais laisse à l’utilisateur la manière de gérer les clés. C’est donc à vous d’écrire qui les crée, où elles sont conservées et quand elles changent.',
      ],
      keyPoints: [
        'WirelessHART = IEC 62591 : maillage à 2,4 GHz, AES-128 toujours actif.',
        'Clé de jonction pour entrer, clé réseau par saut, clés de session de bout en bout.',
        'Une clé de jonction par appareil, plutôt qu’une clé commune au site.',
        'La norme laisse la gestion des clés à la charge de l’exploitant.',
      ],
    },
    {
      id: 'isa100-choix',
      title: 'ISA100.11a et choix d’une technologie',
      duration: '9 min',
      body: [
        'ISA100.11a (IEC 62734) répond au même besoin : instrumentation sans fil à 2,4 GHz, chiffrée en AES-128. Sa couche réseau repose sur IPv6 (6LoWPAN) et elle peut transporter plusieurs protocoles d’application. Les deux normes ne dialoguent pas entre elles : un appareil de l’une n’entre pas dans le réseau de l’autre.',
        'Le bon critère n’est pas « laquelle est la plus sûre ? », car leur chiffrement est proche. C’est l’usage : quels instruments, quelle passerelle, quelles compétences sur place, et surtout quelle gestion des clés.',
        'Une règle simple par usage. Surveillance (température de palier, niveau de cuve de secours) : le sans-fil convient. Régulation lente : possible, après étude des délais et de la perte de liaison. Fonction de sécurité (SIS) : le filaire reste le choix de référence.',
        'Dans tous les cas, l’automate doit savoir quoi faire quand la mesure ne vient plus : garder la dernière valeur quelques secondes, passer en repli, alerter. Une donnée périmée affichée comme actuelle est plus dangereuse qu’une alarme.',
      ],
      keyPoints: [
        'ISA100.11a = IEC 62734, bâtie sur IPv6 ; non interopérable avec WirelessHART.',
        'Surveillance oui, régulation après étude, sécurité de préférence en filaire.',
        'Prévoir le comportement de l’automate quand la mesure radio disparaît.',
      ],
    },
    {
      id: 'sans-fil-attaques',
      title: 'Brouillage, faux appareils et passerelles',
      duration: '10 min',
      body: [
        'Le chiffrement protège le contenu, pas la disponibilité. Un brouilleur couvrant la bande de 2,4 GHz coupe les liaisons, quelle que soit la norme. Le saut de fréquence limite un brouillage étroit, pas un brouillage large. La réponse : alarme de perte de liaison, repli sûr, et mesures critiques en filaire.',
        'La passerelle est la vraie cible. Elle détient les clés et parle au SCADA en Modbus TCP ou OPC UA. Interface web avec mot de passe par défaut, micrologiciel ancien : l’attaquant n’a plus besoin de casser l’AES. On la place dans sa propre zone, derrière un pare-feu, administrée depuis un réseau dédié.',
        'Vient ensuite l’accès physique : un appareil volé contient des clés, un port de maintenance permet parfois de les lire. Une disparition se traite donc comme une perte de badge : retirer l’appareil de la liste d’admission et renouveler ce qu’il partageait.',
        'Pour auditer, écoutez avant de chercher : inventaire des appareils admis dans le gestionnaire de réseau, puis relevé radio passif avec l’accord du site. Tout émetteur non répertorié s’explique ou se retire. N’émettez jamais pour tester un brouillage : c’est interdit et dangereux pour le procédé.',
      ],
      keyPoints: [
        'Le chiffrement n’empêche pas le brouillage : prévoir alarme et repli.',
        'La passerelle sans fil détient les clés : zone dédiée et administration séparée.',
        'Appareil perdu ou volé : le retirer de la liste d’admission et changer les clés partagées.',
        'Relevé radio passif uniquement, avec autorisation.',
      ],
    },
  ],
};
