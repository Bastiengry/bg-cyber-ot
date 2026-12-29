# BG Cyber OT

[🇬🇧 English version](./README.md)

Application mobile (React Native + Expo) d'**entraînement à la cybersécurité OT** (Operational
Technology / industrielle), conçue pour préparer à un métier du domaine : cybersécurité OT, SOC
industriel, ingénierie sécurité ICS, audit d'infrastructures SCADA.

L'orientation est la **réalité terrain** : contenu issu du modèle de Purdue, de l'IEC 62443,
du NIST SP 800-82, de MITRE ATT&CK for ICS et d'incidents réels (Stuxnet, Industroyer, TRITON,
Oldsmar).

## Contenu

- **37 modules de cours** (123 leçons) en français : fondamentaux IT/OT, protocoles industriels
  (Modbus, DNP3, S7comm, OPC UA), attaques marquantes, architecture sécurisée, durcissement,
  détection et réponse, référentiels (IEC 62443, NIS2, ATT&CK for ICS), plus des modules
  approfondis **Modbus/TCP**, **sécurité OPC UA**, **mise en œuvre IEC 62443**, **S7comm et
  PROFINET**, **DNP3 et IEC 60870-5-104**, **BACnet et MQTT (GTB/IIoT)**, **sécurité matérielle
  des automates et IHM**, **télémaintenance et accès distants**, et le
  **Cyber Resilience Act (CRA)** appliqué à l'OT, l'**analyse de risque** (CyberPHA, IEC 62443-3-2,
  EBIOS RM), la **gestion des vulnérabilités** (avis ICS, KEV, EPSS, SSVC, patch management) et les
  **menaces récentes** (Industroyer2, Pipedream, CyberAv3ngers, FrostyGoop, Volt Typhoon).
  Modules techniques : **DMZ industrielle en pratique**, **réseaux et analyse de trames**, **programmation sûre des automates**,
  **sûreté fonctionnelle**, **EtherNet/IP et CIP**, **IEC 61850**, **virtualisation, cloud et 5G**.
  Modules métier : **investigation numérique**, **ingénierie de détection**, **audit et test
  d'intrusion**, **menaces 2025-2026**, **cadre français** (loi Résilience, classes ANSSI),
  **conduite de projet**, **métiers, certifications et entretiens**.
  Modules de préparation aux certifications : **programme de sécurité et correctifs** (62443-2-1, 2-3),
  **exigences 3-3 et ISASecure**, **durcissement Windows et Linux**, **sans-fil de terrain et capteurs**.
- **2 examens blancs** chronométrés (type IEC 62443 : 40 questions, 60 min ; type GICSP : 82 questions, 3 h),
  avec score par thème et corrigé. Questions originales.
- **Glossaire** OT avec recherche (onglets Cours et Menu).
- **Quiz de validation** (206 questions aux options mélangées, corrigé commenté, objectif 80 %).
- **27 ateliers pratiques** :
  - **Console Modbus sous attaque** : simulation d'un PLC en Modbus/TCP — inventaire, baseline,
    détection d'une écriture FC6 non autorisée, réponse (restauration de la valeur altérée + blocage de l'intrus).
  - **Pivot IT → OT (attaque + défense)** : rejouez la façon dont un poste bureautique compromis
    rebondit vers le réseau procédé via un serveur de maintenance double patte, puis passez côté
    défense (confinement, deny IT→OT au pare-feu de zone, bastion pour l'accès maintenance).
  - **Dégivrage forcé : Danfoss (incident réel de 2026)** : rejouez l'attaque d'octobre 2026
    contre ≈700 magasins français — contrôleurs exposés sur Internet, contournement
d'authentification, injection de commandes, dégivrage forcé sans limite — puis la défense
    (masquage des interfaces, patch/migration des modèles EOL, niveau de sécurité Strict, alertes
    de température indépendantes du contrôleur).
  - **Stuxnet : centrifugeuses sous sabotage (attaque + défense)** : rejouez l'arme de 2010 contre
    les cascades IR-1 de Natanz — franchissement de l'air gap par USB, injection de blocs dans les
    S7-315/417 avec rootkit Step 7, rejeu des données pour aveugler la salle de contrôle, oscillation
    des fréquences rotor 1 410 / 2 Hz — puis la défense (mesure indépendante du contrôleur, contrôle
    des supports amovibles, blocs de programme signés).
  - **Triage de journaux** : 12 journaux d'un site industriel à classer normal / suspect, avec
    explications.
  - **Passerelle OPC UA (attaque + défense)** : exploitez un serveur SecurityPolicy=None
    (découverte des endpoints, lecture en clair, écriture sans authentification), puis durcissez :
    SignAndEncrypt, confiance par certificats, rôles utilisateurs, conduit réseau verrouillé.
  - **Atelier IEC 62443** : déroulez la méthode complète 62443-3-2 sur un site au réseau plat —
    zones, conduits nommés, Security Levels cibles, puis traduction en VLAN et ACL Cisco.
  - **Cyber Resilience Act : produit OT** : dans la peau d'un fabricant, menez un commutateur-passerelle
    industriel jusqu'au marché — classification (classe I), période de support, SBOM et veille de
    vulnérabilités, signalement 24 h / 72 h / 14 jours d'une faille exploitée, modification substantielle
    par un intégrateur.
  - **Zonage Purdue** : replacer les actifs d'une usine dans les bons niveaux (0-1, 2, 3, 3.5, 4-5).
  - **Triton : désarmer le système qui sauve (attaque + défense)** : rejouez l'attaque de 2017 contre
    un SIS Triconex — compromission du poste d'ingénierie, implant sur le contrôleur de sécurité,
    arrêts de sécurité inexpliqués qui ont révélé l'affaire — puis construisez l'architecture cyber-safety
    (séparation DCS/SIS, surveillance des sessions TriStation).
  - **S7comm : STOP sans mot de passe (attaque + défense)** : cartographiez un S7-1500 (port 102),
    lisez ses DB sans identifiants, rejouez un arrêt CPU non authentifié — puis fermez les portes :
    niveaux de protection TIA Portal, intégrité de connexion, PUT/GET restreints, clé RUN/PROGRAM
    et ACL Cisco réservant le port 102 à l'ingénierie.
  - **Rançongiciel : l'IT tombe, l'usine tient-elle ? (gestion de crise)** : isolez le conduit IT/OT,
    qualifiez l'impact sur le procédé, décidez de la production (leçons Colonial Pipeline et Norsk Hydro),
    restaurez depuis des sauvegardes hors ligne et notifiez (NIS2 : 24 h / 72 h / 1 mois).
  - **Industroyer2 : IEC 104 contre une sous-station (attaque + défense)** : découverte du port 2404,
    télécommandes sans authentification, rejeu de l'attaque d'avril 2022 (CaddyWiper), détection par
    IDS OT puis durcissement IEC 62351, liste blanche des maîtres et reprise manuelle.
  - **Priorisation de vulnérabilités (noté)** : 8 vulnérabilités dans leur contexte d'usine — corriger
    en urgence, appliquer une mesure compensatoire ou planifier (exposition, KEV, impact procédé).
  - **OPC UA : certificat ou mot de passe ? (noté)** : quel verrou agit, avec KEPServerEX comme exemple.
  - **Analyse de trames (noté)** : 10 trames Modbus, S7, GOOSE, IEC 104 et CIP à décoder.
  - **Télémaintenance sous contrôle** : recensement, exposition, architecture, intervention, intrusion.
  - **Analyse de risque d'une usine d'eau** : EBIOS RM et classification ANSSI v2.
  - **Clinique connectée** : priorités BACnet, broker MQTT, alarme indépendante.
  - **Enquête PLC-04** : préservation, comparaison de programme, chronologie en UTC.
  - **Analyste SOC OT (noté)** : emplacement de sonde, règles, qualification d'alertes.
  - **Auditer une verrerie** : autorisation, observation, preuve sur maquette, restitution.
  - **Simulation d'entretien (noté)** : 10 questions de recruteur.
  - **Gardien de la DMZ (noté)** : 8 demandes de flux à relayer, refuser ou corriger.
  - **Un serveur OPC UA en DMZ** : placer serveurs et pare-feux, Reverse Connect, règles, certificats, tests.
  - **Auditeur IEC 62443 (noté)** : 8 constats sur les SL, la maturité, les correctifs et les certificats.
  - **Reprendre la main sur un domaine Windows OT** : séparation, LAPS, NTLM, GPO, déploiement, Kerberos.
- **Progression persistée** localement (AsyncStorage) : leçons lues, meilleurs scores, ateliers
  terminés.
- **Export du cours** : téléchargez le cours complet (ou un seul module) en PDF ou en document
  compatible Word directement depuis l'app (onglet Cours et pages module).

## Démarrage

```bash
npm install
npm start          # Expo Dev Server
```

Puis scanner le QR code avec l'app **Expo Go** (Android/iOS), ou :

```bash
npm run android    # émulateur Android
npm run ios        # simulateur iOS (macOS)
npm run web        # navigateur
```

### Construire un APK

```bash
npx expo prebuild -p android
cd android && ./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

ou via le cloud (nécessite un compte Expo, quota mensuel limité sur l'offre gratuite) :

```bash
npx eas-cli build -p android --profile preview
```

### Construire l'application Windows

```bash
npm run windows
# → desktop/release/BG-Cyber-OT-<version>.exe
```

Exécutable portable (Electron, 64 bits) : aucune installation, fonctionne hors ligne. Il n'est pas
signé : Windows SmartScreen peut afficher un avertissement au premier lancement.

## Vérifications

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
npm test           # tests unitaires (jest-expo)
```

## Tests

L'application embarque une suite de tests unitaires et d'intégration (jest + jest-expo, 357 tests dans 26 suites) :

- **Intégrité des données** — modules de cours, questions de quiz, registre des ateliers et jeux de données (ids uniques, niveaux/réponses valides, chaque module couvert).
- **Export** — génération HTML/PDF/Word : sommaire, ancres, sauts de page, export par module, mocks de partage.
- **Progression** — ProgressProvider sur un AsyncStorage mocké : leçons, meilleurs scores quiz, ateliers, totaux, récupération après stockage corrompu.
- **Kit UI** — Title, Pill, ProgressBar, PrimaryButton, Card, Screen.
- **Ateliers** — moteur ChoiceLab (mélange des choix, réponses erronées, terminal de commandes, animation USB) et parcours complets de tous les ateliers ; cohérence objectifs/étapes de chaque scénario.
- **Examens blancs** — tirage par thème, seuils, minuteur, copie incomplète, meilleur score.
- **Non-régression** — double appui (quiz, ateliers), fin d'atelier prématurée, styles du quiz, nom de fichier d'export, carte de reprise du tableau de bord.
- **Navigation** — vraies routes Expo Router : barre d'onglets visible sur tous les écrans, piles Cours et Ateliers, retours.
- **Qualité du contenu** — aucun point clé dupliqué, ordre et sens des ACL Cisco, faits et coquilles corrigés.
- **Intégration** (`__tests__/integration/`) — parcours complets sur les vrais écrans et le vrai ProgressProvider : leçons → quiz → tableau de bord après redémarrage, atelier noté persistant, stockage corrompu ou obsolète, export PDF/Word.

Lancer avec `npm test` (ajouter `-- --coverage` pour un rapport de couverture, ~99 % de lignes).

## Stack

- Expo (React Native, TypeScript, expo-router)
- AsyncStorage pour la progression
- Interface sombre « salle de contrôle » maison (aucune dépendance UI)

## Structure

```
src/
  app/            # routes expo-router : (tabs) = Accueil, (cours), (ateliers), Menu
  components/     # UI kit maison
  constants/      # thème
  data/           # cours, quiz, données des ateliers
  labs/           # ateliers interactifs
  lib/            # progression persistée, types partagés
```
