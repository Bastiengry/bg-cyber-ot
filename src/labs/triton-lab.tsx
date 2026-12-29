import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

const OBJECTIVES = [
  'Distinguer le DCS (contrôle) du SIS (safety)',
  'Rejouer la compromission initiale jusqu’au poste d’ingénierie SIS',
  'Comprendre l’implant déposé sur le contrôleur SIS',
  'Identifier l’indicateur qui a révélé Triton',
  'Recommander une architecture cyber-safety',
];

const PHASES: LabPhase[] = [
  {
    title: 'Comprendre la frontière DCS / SIS',
    commandLines: [
      '> # Topologie d’une unité pétrochimique (2017)',
      '[+] DCS : contrôle du procédé (Honeywell Experion, niveau 1-2)',
      '[+] SIS : Safety Instrumented System (Triconex) — arrêts d’urgence',
      '[+] Détecteurs gaz/feu → SIS → vannes de délestage, coupe-flamme',
      '[!] Sur le papier : DCS et SIS séparés physiquement et logiquement',
    ],
    brief:
      'Vous êtes ingénieur cyber chez un exploitant pétrochimique au Moyen-Orient. Le site sépare le contrôle du procédé (DCS) du système instrumenté de sécurité (SIS). Un prestataire vous demande à quoi sert exactement le SIS, et pourquoi on insiste pour ne jamais le connecter au reste. Que répondez-vous ?',
    choices: [
      {
        label: 'Le SIS amène le procédé en état sûr quand les seuils critiques sont dépassés : c’est la dernière barrière avant catastrophe. Le rendre indisponible ou muet, c’est retirer la dernière ligne de défense physique',
        correct: true,
        feedback:
          'Exact. Un SIS n’optimise pas la production : il déclenche les arrêts d’urgence (vannes, coupe-flamme, délestage). C’est le principe de la défense en profondeur : le DCS peut être compromis sans catastrophe, le SIS ne le peut pas. TRITON a précisément visé cette barrière.',
      },
      {
        label: 'Le SIS est un DCS redondant : on peut donc le considérer comme une sauvegarde du contrôle',
        correct: false,
        feedback:
          'Non : le SIS ne contrôle pas le procédé en régime normal, il le conduit en état sûr en cas de danger. Le confondre avec une redondance de contrôle conduit à des choix d’architecture catastrophiques, comme partager postes et réseaux entre DCS et SIS.',
      },
      {
        label: 'Le SIS gère la traçabilité qualité et le batch : sa disponibilité est importante mais pas critique',
        correct: false,
        feedback:
          'Vous décrivez le MES. Le SIS est l’inverse du non-critique : ses fonctions sont certifiées SIL selon l’IEC 61511 précisément parce qu’une défaillance peut blesser des personnes. C’est l’équipement le plus sensible du site.',
      },
    ],
  },
  {
    title: 'La compromission initiale',
    commandLines: [
      '> # Point d’entrée observé dans TRITON (rapport FireEye, 2017)',
      '[!] Poste d’ingénierie SIS (TriStation) compromis',
      '[+] Accès initial via l’IT, pivot progressif vers la DMZ industrielle',
      '$ mimikatz # sekurlsa::logonpasswords',
      '[+] Identifiants d’ingénierie récupérés sur le poste',
    ],
    brief:
      'L’attaquant (attribué à un institut de recherche étatique) n’attaque pas le contrôleur SIS directement depuis l’IT. Quel est son premier objectif sur le site ?',
    choices: [
      {
        label: 'Compromettre le poste d’ingénierie SIS : c’est lui qui parle nativement au contrôleur avec le protocole TriStation, donc c’est le tremplin légitime',
        correct: true,
        feedback:
          'Exact. TRITON a commencé par le poste d’ingénierie du SIS, seul client légitime du protocole TriStation. En le compromettant, l’attaquant se déguise en trafic d’ingénierie banal. Leçon : le poste d’ingénierie est l’équipement le plus surveillé d’un site sérieux.',
      },
      {
        label: 'Attaquer frontalement les détecteurs de gaz pour provoquer une fausse alerte',
        correct: false,
        feedback:
          'Les détecteurs sont des capteurs câblés, difficilement adressables depuis le réseau. La vraie menace est logicielle : contrôler le SIS pour qu’il ne déclenche plus les arrêts. C’est le scénario TRITON, pas la manipulation de capteurs.',
      },
      {
        label: 'Chiffrer les serveurs de supervision pour un ransomware rapide et rentable',
        correct: false,
        feedback:
          'C’est le vecteur le plus fréquent (Danfoss, Colonial Pipeline), mais pas TRITON : c’était un acteur étatique préparant un sabotage futur. TRITON ne chiffre rien — il installe une porte dérobée et attend.',
      },
    ],
  },
  {
    title: 'L’implant sur le contrôleur SIS',
    commandLines: [
      '> # Ce que l’implant TRITON faisait sur le Triconex',
      '$ TriStation : check teim_syntax → analyse mémoire',
      '[!] Déploiement d’un code malveillant en mémoire du contrôleur',
      '[!] Objectif : contrôler les sorties SIS... ou les rendre muettes',
      '[!] Tentative d’injection : ÉCHEC (état de sécurité du contrôleur)',
    ],
    brief:
      'L’implant déployé sur le Triconex tente d’exécuter du code arbitraire dans le contrôleur de sécurité. Quel était l’objectif final de l’attaquant ?',
    choices: [
      {
        label: 'Rendre le SIS muet ou manipulé : pouvoir saboter le procédé via le DCS sans que le SIS ne déclenche l’arrêt d’urgence qui sauverait l’installation',
        correct: true,
        feedback:
          'C’est tout le cynisme de TRITON : le but n’était pas d’arrêter l’usine, mais de désarmer le système qui l’arrêterait. Un saboteur qui touche le procédé d’abord et le SIS ensuite rend l’incident potentiellement mortel. La tentative d’injection a échoué — le contrôleur est passé en état sûr et s’est arrêté (fail-safe).',
      },
      {
        label: 'Voler la recette de fabrication pour la revendre à un concurrent',
        correct: false,
        feedback:
          'De l’espionnage industriel ne nécessite pas d’attaquer un contrôleur certifié SIL. L’effort technique de TRITON (implant spécifique Triconex, protocole TriStation) ne s’explique que par un objectif de sabotage.',
      },
      {
        label: 'Déclencher immédiatement les arrêts d’urgence pour arrêter la production',
        correct: false,
        feedback:
          'Déclencher un arrêt d’urgence est bruyant, coûteux... mais sûr : le SIS fait son travail et amène le procédé en état sûr. Le scénario redouté est l’inverse : un SIS muet pendant qu’on sabote le procédé.',
      },
    ],
  },
  {
    title: 'L’indicateur qui a tout révélé',
    commandLines: [
      '> # Comment TRITON a été découvert',
      '[!] Contrôleurs Triconex passés en état sûr : arrêt d’urgence sans cause procédé',
      '[!] Trafic TriStation jamais observé hors des fenêtres de maintenance',
      '[+] Un premier arrêt, quelques mois plus tôt, avait été pris pour une panne',
      '[+] Analyse : implant TRITON, tentative d’exécution de code sur le SIS',
    ],
    brief:
      'La découverte de TRITON n’est pas venue d’un IDS. Quel indicateur, visible par les équipes locales, a déclenché l’investigation ?',
    choices: [
      {
        label: 'Des arrêts d’urgence inexpliqués, déclenchés par les contrôleurs SIS eux-mêmes passés en état sûr : une anomalie que l’exploitant a fini par faire analyser',
        correct: true,
        feedback:
          'Oui — en août 2017, une erreur dans l’attaque a fait échouer une vérification entre les processeurs redondants des Triconex, qui se sont mis en état sûr et ont arrêté l’unité. L’enquête a alors mis au jour l’implant. Morale : un arrêt de sécurité sans cause procédé doit aussi être investigué sous l’angle cyber.',
      },
      {
        label: 'Une alerte antivirus sur le poste d’ingénierie qui a détecté l’implant',
        correct: false,
        feedback:
          'L’implant était spécifique et discret ; il n’a pas été détecté par signature. C’est l’observation humaine d’un dysfonctionnement récurrent qui a ouvert l’affaire.',
      },
      {
        label: 'Un audit externe annuel de conformité qui a révélé la backdoor',
        correct: false,
        feedback:
          'Un audit de conformité ne détecte pas un implant en activité. Ici, la détection est opérationnelle : un comportement anormal, constaté en production, escaladé puis analysé.',
      },
    ],
  },
  {
    title: 'L’architecture cyber-safety à recommander',
    commandLines: [
      '> # Recommandations après incident (inspirées des avis CERT)',
      '[+] Séparation physique DCS / SIS : pas de flux direct, conduit dédié minimal',
      '[+] Postes d’ingénierie SIS : accès nominatif, MFA, EDR, journalisation forte',
      '[+] Surveillance : toute session TriStation hors fenêtre = alerte critique',
      '[+] Intégrité : versions et checksums du contrôleur suivis, tests de sécurité périodiques',
      '[+] IEC 61511 + IEC 62443-3-3 SL3 appliqués conjointement au périmètre SIS',
    ],
    brief:
      'La direction vous demande un plan cyber-safety pour le SIS. Quels sont les deux piliers non négociables ?',
    choices: [
      {
        label: 'Séparer DCS et SIS (pas de flux direct, poste d’ingénierie dédié et durci) et surveiller activement le SIS (toute session TriStation hors fenêtre = alerte critique, intégrité suivie)',
        correct: true,
        feedback:
          'C’est le socle. TRITON a nécessité un accès réseau au poste d’ingénierie SIS : une séparation réelle aurait multiplié les détections, un monitoring TriStation aurait tué l’attaque dès la première session anormale. On combine 61511 (safety) et 62443 (cyber).',
      },
      {
        label: 'Ajouter un pare-feu applicatif entre DCS et SIS, et considérer le sujet clos',
        correct: false,
        feedback:
          'Un filtre ne suffit pas : si DCS et SIS partagent postes, VLAN et administrateurs, l’attaquant qui tient le DCS tient le SIS. Sans monitoring ni gestion des postes d’ingénierie, la séparation n’est que théorique.',
      },
      {
        label: 'Migrer le SIS vers un modèle plus récent : le matériel moderne résoudra le problème',
        correct: false,
        feedback:
          'Triton visait un contrôleur pourtant certifié pour la sécurité. Le renouvellement matériel ne remplace pas l’architecture (séparation, durcissement, surveillance) ni les processus (gestion des accès, fenêtres, tests).',
      },
    ],
  },
];

/** Atelier scénarisé « Triton : désarmer le système qui sauve » (moteur ChoiceLab). */
export default function TritonLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="☢️"
      title="Triton : désarmer le système qui sauve"
      intro="Moyen-Orient, 2017. Une installation pétrochimique est ciblée par un malware unique en son genre : TRITON ne cherche pas à arrêter l’usine, il cherche à désactiver le système conçu pour l’arrêter. Vous rejouez l’attaque — puis vous construisez la défense."
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="Triton est le rappel permanent de la cyber-safety : le pire scénario n’est pas l’indisponibilité, c’est la sécurité fonctionnelle détruite en silence. Séparation DCS/SIS, postes d’ingénierie verrouillés et surveillance du trafic SIS sont la triple défense qui l’aurait stoppé."
      onCompleted={onCompleted}
    />
  );
}
