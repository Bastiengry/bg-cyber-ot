import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Sécuriser la situation et préserver les traces',
  'Prélever dans le bon ordre',
  'Analyser l’automate',
  'Reconstituer la chronologie',
  'Conclure et préparer la reprise',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Arrivée sur site, 06 h 30',
    commandLines: [
      '> journal-enquete ouvrir INC-2026-014',
      '[+] 06:34 procédé en manuel, état sûr confirmé par le chef de quart',
      '[+] 06:36 photo : clé de PLC-04 sur REM, IHM figée',
      '[+] 06:41 accès distants coupés à la frontière',
    ],
    brief: 'Une pompe s’est emballée cette nuit dans une station de traitement fictive. L’équipe veut redémarrer l’automate. Que demandez-vous ?',
    choices: [
      {
        label: 'Redémarrer tout de suite pour reprendre la production',
        correct: false,
        feedback: 'Vous perdriez des traces volatiles, et relanceriez peut-être un programme modifié.',
      },
      {
        label: 'Confirmer l’état sûr avec le chef de quart, passer en manuel, photographier, couper les accès distants, ouvrir un journal',
        correct: true,
        feedback: 'Personnes et procédé d’abord, puis conservation. La photo de la clé sur REM est déjà un indice important.',
      },
      {
        label: 'Éteindre tous les équipements pour figer les preuves',
        correct: false,
        feedback: 'Couper efface la mémoire volatile et peut mettre le procédé en danger.',
      },
    ],
  },
  {
    title: 'Que prélever en premier ?',
    commandLines: [
      '> prelever --ordre volatil',
      '[+] PLC-04 tampon de diagnostic + programme en ligne',
      '[+] ENG-01 mémoire vive, puis image disque',
      '[+] pare-feu, VPN, historien : export des journaux',
      '> sha256sum * > empreintes.txt',
    ],
    brief: 'L’exploitant vous donne une heure avant la reprise. Dans quel ordre collecter ?',
    choices: [
      {
        label: 'Tampon et programme de l’automate, mémoire du poste d’ingénierie, puis journaux et images disque, avec empreintes',
        correct: true,
        feedback: 'Du plus volatil au plus stable. L’empreinte prouve ensuite que l’élément n’a pas changé.',
      },
      {
        label: 'Les sauvegardes du mois dernier d’abord',
        correct: false,
        feedback: 'Elles serviront de référence, mais elles ne vont pas disparaître dans l’heure.',
      },
      {
        label: 'L’image complète du serveur SCADA, soit huit heures de copie',
        correct: false,
        feedback: 'Pendant ce temps, le tampon circulaire de l’automate serait écrasé.',
      },
    ],
  },
  {
    title: 'Le programme en ligne diffère',
    commandLines: [
      '> comparer PLC-04-en-ligne PLC-04-reference',
      '[!] FC21 modifié : limite de vitesse 1450 -> 2900 tr/min',
      '[!] Alarme de survitesse désactivée',
      '> tampon-diagnostic PLC-04',
      '[!] 01:38:12 STOP  01:38:40 chargement  01:39:02 RUN (heure automate)',
    ],
    brief: 'Vous comparez le programme de l’automate à la référence. Comment travailler proprement ?',
    choices: [
      {
        label: 'Ouvrir le projet sur ENG-01, le poste d’ingénierie du site',
        correct: false,
        feedback: 'Ce poste est peut-être compromis. Il pourrait fausser la lecture, et l’utiliser modifierait les preuves.',
      },
      {
        label: 'Recharger la référence, puis chercher les différences',
        correct: false,
        feedback: 'Vous écraseriez la principale preuve de l’attaque.',
      },
      {
        label: 'Comparer une copie du programme à la référence hors ligne, depuis un poste d’analyse sain',
        correct: true,
        feedback: 'La limite de vitesse a doublé et l’alarme a été désactivée : une action délibérée, qui demande de connaître le procédé.',
      },
    ],
  },
  {
    title: 'Aligner les horloges',
    commandLines: [
      '> decalage PLC-04 --reference ntp',
      '[+] PLC-04 : UTC+1, en retard de 7 min 30 s',
      '> chronologie --utc',
      '[1] 00:21:50  VPN presta-pompes (sans MFA)',
      '[2] 00:33:15  ENG-01 ouverture de session 4624',
      '[3] 00:46:10  PLC-04 chargement de programme (T0843)',
      '[4] 00:52:00  historien : début de la survitesse',
    ],
    brief: 'L’automate indique un chargement à 01:38:40. Le VPN, en UTC, montre une connexion à 00:21:50. Que faire ?',
    choices: [
      {
        label: 'Conclure que les deux événements ne sont pas liés',
        correct: false,
        feedback: 'Vous comparez deux horloges différentes. Il faut les aligner avant toute conclusion.',
      },
      {
        label: 'Mesurer le décalage de l’automate, convertir en UTC, puis ordonner toutes les sources',
        correct: true,
        feedback: '01:38:40 à UTC+1, avec 7 min 30 s de retard, donne 00:46:10 UTC. La séquence devient cohérente : VPN, poste, chargement, effet.',
      },
      {
        label: 'Régler l’automate à l’heure, puis relire son tampon',
        correct: false,
        feedback: 'Vous modifieriez la preuve. On mesure le décalage et on le note, sans corriger.',
      },
    ],
  },
  {
    title: 'Conclure',
    commandLines: [
      '> rapport --generer INC-2026-014',
      '[+] Faits : 4 événements corrélés, confiance élevée',
      '[+] Hypothèse : identifiants du prestataire volés (à confirmer)',
      '[+] Reprise : référence vérifiée, comptes renouvelés, VPN avec MFA',
    ],
    brief: 'La direction veut savoir si l’on peut redémarrer et qui est le coupable.',
    choices: [
      {
        label: 'Désigner le prestataire, puisque son compte a servi',
        correct: false,
        feedback: 'Un compte utilisé ne prouve pas qui l’utilisait. Le vol d’identifiants est plus probable et reste une hypothèse.',
      },
      {
        label: 'Autoriser la reprise dès que la pompe tourne',
        correct: false,
        feedback: 'L’accès de l’attaquant et le poste compromis seraient toujours là.',
      },
      {
        label: 'Séparer faits et hypothèses, puis conditionner la reprise : programme vérifié, poste reconstruit, comptes renouvelés, accès protégé',
        correct: true,
        feedback: 'Vous donnez une réponse utile sans surinterpréter. Pensez aussi à la plainte, à l’assureur et aux déclarations obligatoires.',
      },
    ],
  },
];

/** Atelier scénarisé « Enquête sur un automate » (moteur ChoiceLab). */
export default function ForensiqueLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🔎"
      title="Enquête : qui a modifié PLC-04 ?"
      intro={
        'Une pompe s’est emballée cette nuit dans une station de traitement fictive. Défaut technique ou attaque ?\n\n' +
        'Vous préservez les traces, comparez le programme, alignez les horloges et rédigez une conclusion défendable.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : état sûr, collecte du plus volatil au plus stable, analyse sur copie depuis un poste sain, chronologie en UTC, et séparation stricte entre faits et hypothèses. Exercice conseillé : rédigez le rapport de cette enquête en deux pages."
      onCompleted={onCompleted}
    />
  );
}
