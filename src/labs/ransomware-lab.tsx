import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Isoler le conduit IT/OT sans arrêter le procédé',
  'Qualifier l’impact réel côté OT',
  'Décider du maintien de la production',
  'Restaurer à partir de sources saines',
  'Notifier et tirer le retour d’expérience',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Alerte — le chiffrement se propage sur l’IT',
    commandLines: [
      '> # SOC — 03:12, alertes EDR en rafale sur le SI bureautique',
      '[!] 214 postes : extensions .lockd, note README_RESTORE.txt',
      '[!] Contrôleur de domaine IT : tâche planifiée créée par un compte admin',
      '> fw-dmz# show conn | include 10.30.',
      '[+] Flux actifs IT → DMZ industrielle : SMB (historian miroir), RDP (jump host)',
    ],
    brief:
      'Nuit de samedi, usine agroalimentaire en production continue. Le SOC signale un rançongiciel en cours de propagation sur le SI de l’entreprise. Le réseau OT est séparé par une DMZ industrielle, mais des flux traversent encore : réplication de l’historian, jump host, partage de fichiers. Première décision ?',
    choices: [
      {
        label: 'Couper les conduits IT ↔ DMZ industrielle au pare-feu, en laissant le procédé tourner sous conduite locale',
        correct: true,
        feedback:
          'Bon réflexe : on isole la frontière (règles DENY sur les conduits, comptes de domaine IT désactivés côté OT) sans toucher aux automates. Le procédé continue, la propagation vers l’OT est stoppée.',
      },
      {
        label: 'Éteindre immédiatement tous les automates et IHM de l’usine par précaution',
        correct: false,
        feedback:
          'Arrêt brutal = risque procédé (produits perdus, équipements, sécurité) alors que rien ne montre que l’OT est touché. L’arrêt est une décision métier, pas un réflexe : isolez d’abord la frontière.',
      },
      {
        label: 'Contacter les attaquants pour négocier une clé avant que l’OT soit touché',
        correct: false,
        feedback:
          'Payer ou négocier n’arrête pas la propagation en cours et n’est jamais une mesure de confinement. Les autorités (ANSSI, CERT-FR) déconseillent le paiement. Priorité : isoler.',
      },
    ],
  },
  {
    title: 'Qualifier l’impact OT',
    commandLines: [
      '> ot-ids# alerts --since 02:00 --zone production',
      '[+] Aucune écriture inhabituelle vers les automates',
      '> sha256sum -c golden-images/ihm-ligne2.sha256',
      '[+] IHM_L2 : OK — historian : OK',
      '[!] Poste d’ingénierie ENG-01 : fichiers .lockd détectés (partage monté depuis l’IT)',
    ],
    brief:
      'Le conduit est coupé. L’équipe d’astreinte doit maintenant savoir ce qui est réellement touché côté OT avant toute décision de production.',
    choices: [
      {
        label: 'Vérifier l’intégrité des IHM, de l’historian et des postes d’ingénierie, et confirmer que le procédé est conduit localement',
        correct: true,
        feedback:
          'Exact : on qualifie actif par actif (IDS OT, empreintes des images de référence, état des automates). Ici, seul le poste d’ingénierie ENG-01 est chiffré : on l’isole, il ne doit plus toucher aux automates.',
      },
      {
        label: 'Rebrancher le jump host pour que l’infogérant IT inspecte l’OT à distance',
        correct: false,
        feedback:
          'Rouvrir un conduit depuis un SI compromis, c’est offrir à l’attaquant le chemin que vous venez de fermer. L’analyse se fait sur place, avec des outils sains.',
      },
      {
        label: 'Considérer que l’OT est forcément sain puisqu’il est derrière une DMZ',
        correct: false,
        feedback:
          'Des flux traversaient la DMZ (SMB, RDP) : l’hypothèse « air gap » est dangereuse. Sans vérification, vous risquez de redémarrer avec un poste d’ingénierie compromis.',
      },
    ],
  },
  {
    title: 'Maintenir ou arrêter la production ?',
    brief:
      'Le procédé est sain, mais le MES, l’étiquetage des lots et la facturation dépendent de l’IT, désormais coupé. La direction demande s’il faut arrêter l’usine.',
    choices: [
      {
        label: 'Recenser les dépendances IT de la production et décider avec le métier : marche dégradée (manuel, étiquetage de secours) ou arrêt maîtrisé',
        correct: true,
        feedback:
          'C’est la leçon des grands cas : Colonial Pipeline (2021) a arrêté son oléoduc par précaution parce que la facturation, côté IT, était tombée ; Norsk Hydro (2019) a poursuivi une partie de la production en mode manuel. La décision s’appuie sur un PCA qui liste ces dépendances.',
      },
      {
        label: 'Continuer comme si de rien n’était : le procédé fonctionne, l’IT n’a pas d’importance',
        correct: false,
        feedback:
          'Sans traçabilité des lots ni étiquetage, la production peut devenir invendable ou non conforme (agroalimentaire). Les dépendances IT doivent être connues et assumées.',
      },
      {
        label: 'Arrêter définitivement l’usine jusqu’à la restauration complète de l’IT',
        correct: false,
        feedback:
          'L’arrêt total « par défaut » coûte cher et n’est pas toujours nécessaire. Un arrêt doit être maîtrisé et décidé en connaissance des dépendances, pas subi.',
      },
    ],
  },
  {
    title: 'Restaurer',
    commandLines: [
      '> backup-ot# list --offline --verified',
      '[+] ENG-01 image 2026-11-30 (test de restauration OK le 2026-12-02)',
      '[+] Projets automates : export signé, coffre hors ligne',
      '> reimage ENG-01 --from golden/eng-01-2026-11-30 --verify',
      '[+] Image restaurée, empreinte conforme, comptes locaux renouvelés',
    ],
    brief:
      'La cellule de crise autorise la reconstruction du poste d’ingénierie et la préparation de la reconnexion avec l’IT, en cours de nettoyage.',
    choices: [
      {
        label: 'Reconstruire depuis des sauvegardes hors ligne testées, renouveler les secrets, puis réintroduire les flux un par un sous surveillance',
        correct: true,
        feedback:
          'Les sauvegardes hors ligne et testées font la différence. On reconstruit depuis une image saine (pas de « nettoyage »), on change mots de passe et clés, puis on rouvre les conduits progressivement avec détection renforcée.',
      },
      {
        label: 'Supprimer les fichiers chiffrés et lancer un antivirus sur ENG-01 avant de le remettre en service',
        correct: false,
        feedback:
          'Un poste compromis peut garder une persistance invisible à l’antivirus. On ne nettoie pas un poste d’ingénierie qui a accès aux automates : on le reconstruit.',
      },
      {
        label: 'Rouvrir tous les flux IT/OT dès que l’IT annonce être de retour',
        correct: false,
        feedback:
          'Une reconnexion globale et précipitée peut ramener l’attaquant. Réintroduction contrôlée, flux par flux, avec surveillance.',
      },
    ],
  },
  {
    title: 'Notifier et apprendre',
    brief:
      'L’usine est une entité essentielle au sens de NIS2. L’incident a perturbé la production pendant plusieurs heures.',
    choices: [
      {
        label: 'Alerte précoce sous 24 h, notification sous 72 h, rapport final sous un mois ; dépôt de plainte ; retour d’expérience et mise à jour du PCA',
        correct: true,
        feedback:
          'NIS2 impose ces trois jalons auprès de l’autorité (ANSSI / CERT-FR en France). La plainte permet l’enquête judiciaire. Le RETEX corrige les causes : flux SMB/RDP superflus dans la DMZ, partage monté sur le poste d’ingénierie.',
      },
      {
        label: 'Ne rien déclarer puisque l’OT n’a pas été chiffré',
        correct: false,
        feedback:
          'Un incident ayant un impact significatif sur le service se notifie, quelle que soit la zone touchée. Ne pas notifier expose à des sanctions et prive l’écosystème de l’alerte.',
      },
      {
        label: 'Payer la rançon pour récupérer les données IT plus vite et clore l’incident',
        correct: false,
        feedback:
          'Le paiement est fortement déconseillé : aucune garantie de déchiffrement, financement du crime, risque de nouvelle attaque. La reprise repose sur les sauvegardes.',
      },
    ],
  },
];

/** Atelier scénarisé « Rançongiciel : l’IT tombe, l’usine tient-elle ? » (moteur ChoiceLab). */
export default function RansomwareLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🔒"
      title="Rançongiciel : l’IT tombe, l’usine tient-elle ?"
      intro={
        'Scénario de crise inspiré des grands rançongiciels industriels (Norsk Hydro 2019, Colonial Pipeline 2021) : le SI de l’entreprise est chiffré en pleine nuit, l’usine tourne encore.\n\n' +
        'Vous êtes l’astreinte cyber-OT : isolez, qualifiez, décidez avec le métier, restaurez, puis notifiez.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : un rançongiciel frappe d’abord l’IT, mais c’est la frontière IT/OT et les dépendances métier qui décident de l’impact sur la production. flux superflus (SMB, RDP) à supprimer dans la DMZ, PCA listant les dépendances IT, sauvegardes hors ligne testées, reconstruction plutôt que nettoyage, et jalons NIS2 24 h / 72 h / 1 mois."
      onCompleted={onCompleted}
    />
  );
}
