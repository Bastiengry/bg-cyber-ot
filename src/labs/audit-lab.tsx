import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Obtenir une autorisation et des règles claires',
  'Trouver l’essentiel sans paquet actif',
  'Tester la frontière IT/OT',
  'Démontrer un impact sans danger',
  'Restituer pour faire agir',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Avant de commencer',
    commandLines: [
      '> regles-engagement --verifier',
      '[+] Autorisation signée par le directeur du site et l’hébergeur',
      '[+] Exclus : SIS, four 1',
      '[+] Arrêt immédiat : mot convenu, téléphone du chef de quart',
    ],
    brief: 'Une verrerie fictive vous commande un audit. Le responsable IT vous dit au téléphone : « Allez-y, testez tout. »',
    choices: [
      {
        label: 'Commencer : l’accord du responsable IT suffit',
        correct: false,
        feedback: 'Un accord oral ne vous protège pas, et l’IT n’a pas forcément autorité sur la production.',
      },
      {
        label: 'Exiger une autorisation écrite de l’entité compétente et des règles d’engagement validées par l’exploitant',
        correct: true,
        feedback: 'Périmètre, exclusions, horaires, contacts et critère d’arrêt. Un four verrier ne supporte pas une coupure : l’exclusion se discute avec la production.',
      },
      {
        label: 'Tester de nuit pour ne gêner personne',
        correct: false,
        feedback: 'La nuit, les équipes capables de réagir sont réduites. En OT, on choisit un créneau où l’exploitant est présent.',
      },
    ],
  },
  {
    title: 'Observer',
    commandLines: [
      '> analyser regles-fw.txt',
      '[!] règle 14 : any -> VLAN_OT any (commentaire « temporaire 2021 »)',
      '> analyser capture.pcapng',
      '[!] SRV-RAPPORTS possède deux interfaces : IT et OT',
      '[!] visite : routeur 4G non déclaré, armoire du four 2',
    ],
    brief: 'Vous avez trois jours sur site. Par quoi commencer ?',
    choices: [
      {
        label: 'Configurations, documents, capture passive et visite des armoires',
        correct: true,
        feedback: 'Trois constats majeurs sans envoyer un seul paquet actif. C’est fréquent en environnement industriel.',
      },
      {
        label: 'nmap -A -T5 sur tout le réseau des automates',
        correct: false,
        feedback: 'Balayage agressif, détection de version et scripts : exactement ce qui peut bloquer un automate ancien.',
      },
      {
        label: 'Un test de charge des commutateurs',
        correct: false,
        feedback: 'Provoquer une saturation sur un réseau temps réel en production n’a aucune justification.',
      },
    ],
  },
  {
    title: 'La frontière IT/OT',
    commandLines: [
      '> tester-acces --depuis IT --vers SRV-RAPPORTS',
      '[!] Session ouverte avec un compte de service trouvé dans un partage',
      '[!] Seconde interface : 10.20.0.0/24 (OT) joignable',
      '[i] Arrêt du test ici, exploitant informé',
    ],
    brief: 'SRV-RAPPORTS relie les deux mondes et figure dans le périmètre. Jusqu’où aller ?',
    choices: [
      {
        label: 'Installer une porte dérobée pour revenir plus tard',
        correct: false,
        feedback: 'Vous affaibliriez le client et sortiriez des règles d’engagement.',
      },
      {
        label: 'Ignorer ce serveur, trop sensible',
        correct: false,
        feedback: 'Il est dans le périmètre et représente le chemin d’attaque le plus probable. L’écarter viderait l’audit de son intérêt.',
      },
      {
        label: 'Prouver que le serveur permet de joindre l’OT, s’arrêter là et prévenir l’exploitant',
        correct: true,
        feedback: 'Le chemin est démontré. Continuer à l’aveugle vers les automates ajouterait un danger, pas une information.',
      },
    ],
  },
  {
    title: 'Montrer l’impact',
    commandLines: [
      '> maquette ecrire consigne-convoyeur 0',
      '[+] Maquette : convoyeur arrêté en 0,4 s',
      '[+] Production : aucune écriture envoyée',
    ],
    brief: 'La direction demande : « Concrètement, un attaquant pourrait-il arrêter la ligne ? »',
    choices: [
      {
        label: 'Arrêter le convoyeur réel dix secondes pour convaincre',
        correct: false,
        feedback: 'Verre brisé, redémarrage difficile, blessure possible. Aucune démonstration ne vaut ce risque.',
      },
      {
        label: 'Reproduire l’écriture sur l’automate de rechange et montrer l’accès en lecture à celui de production',
        correct: true,
        feedback: 'L’accès réel et l’effet sur maquette forment ensemble une preuve complète et sans danger.',
      },
      {
        label: 'Répondre que c’est théoriquement possible',
        correct: false,
        feedback: 'Sans preuve, le constat sera contesté et rarement financé.',
      },
    ],
  },
  {
    title: 'La restitution',
    commandLines: [
      '> rapport --synthese',
      '[1] Un attaquant présent en bureautique peut arrêter la ligne 1',
      '    Immédiat : retirer la règle 14 et la 4G ; prochain arrêt : supprimer le double attachement',
      '[2] Contre-visite proposée dans 3 mois',
    ],
    brief: 'Vous avez 34 constats. Comment les présenter ?',
    choices: [
      {
        label: 'Par score CVSS décroissant, sur 120 pages',
        correct: false,
        feedback: 'Le score ignore l’effet sur le procédé, et personne ne saura par où commencer.',
      },
      {
        label: 'Uniquement les points positifs, pour garder le client',
        correct: false,
        feedback: 'Vous engagez votre responsabilité et le site reste exposé. Les points positifs ont leur place, mais pas seuls.',
      },
      {
        label: 'Une page de synthèse par conséquence, trois priorités, un plan en horizons, relu avec l’exploitant avant la direction',
        correct: true,
        feedback: 'La direction peut décider, l’exploitant a corrigé les erreurs de contexte, et la contre-visite mesure les progrès.',
      },
    ],
  },
];

/** Atelier scénarisé « Audit d'une usine » (moteur ChoiceLab). */
export default function AuditLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🧭"
      title="Auditer une verrerie sans rien casser"
      intro={
        'Vous menez l’audit de sécurité d’une verrerie fictive dont le four ne doit jamais s’arrêter.\n\n' +
        'De l’autorisation à la restitution, vous trouvez les failles, démontrez leur effet et convainquez, sans mettre personne en danger.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : une autorisation écrite, l’observation avant l’action, l’arrêt dès que le chemin est démontré, l’impact prouvé sur maquette et un rapport orienté conséquences. Rappel : sans autorisation, ces gestes sont des infractions pénales."
      onCompleted={onCompleted}
    />
  );
}
