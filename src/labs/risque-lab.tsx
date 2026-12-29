import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Fixer le périmètre et la valeur métier',
  'Formuler et coter un événement redouté',
  'Déterminer la classe ANSSI',
  'Construire un scénario réaliste',
  'Décider du traitement et du risque résiduel',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Cadrer l’étude',
    commandLines: [
      '> perimetre --afficher',
      '[+] Valeurs métier : produire l’eau, garantir sa qualité, alerter',
      '[+] Supports : automate chloration, SCADA, télégestion, poste d’ingénierie',
    ],
    brief: 'Usine d’eau potable fictive, 120 000 habitants. Vous animez l’analyse de risque. Que faites-vous dans le premier atelier ?',
    choices: [
      {
        label: 'Lister toutes les vulnérabilités logicielles du parc',
        correct: false,
        feedback: 'Trop tôt : sans savoir ce qui compte pour la mission, vous ne pourrez pas les hiérarchiser.',
      },
      {
        label: 'Réunir exploitant, qualité, sûreté et IT pour définir mission, valeurs métier et biens supports',
        correct: true,
        feedback: 'L’analyse part de la mission. Les exploitants connaissent les conséquences, l’IT les supports : il faut les deux dans la salle.',
      },
      {
        label: 'Remplir seul un modèle repris d’une autre usine',
        correct: false,
        feedback: 'Un modèle aide à ne rien oublier, mais une analyse faite sans l’exploitant ne sera ni juste ni suivie.',
      },
    ],
  },
  {
    title: 'Formuler l’événement redouté',
    commandLines: [
      '> evenement --ajouter "Eau distribuée avec un dosage de chlore dangereux"',
      '[+] Humain : 2   Macroéconomique : 2   Environnement : 1',
      '[+] Barrière existante : analyseur en ligne et arrêt de pompe câblé',
    ],
    brief: 'Quelle formulation est exploitable pour coter la gravité ?',
    choices: [
      {
        label: '« Attaque par rançongiciel »',
        correct: false,
        feedback: 'C’est un moyen, pas une conséquence. L’événement redouté décrit ce qui arrive à la mission.',
      },
      {
        label: '« Le SCADA est vulnérable »',
        correct: false,
        feedback: 'C’est l’état d’un support. Impossible d’en déduire une gravité pour les habitants.',
      },
      {
        label: '« De l’eau est distribuée avec un dosage de chlore dangereux pour la population »',
        correct: true,
        feedback: 'Une conséquence concrète, que l’exploitant sait coter. Notez aussi les barrières physiques existantes, comme un arrêt de pompe câblé.',
      },
    ],
  },
  {
    title: 'Déterminer la classe',
    commandLines: [
      '> classe --methode ANSSI-v2 --gravites 2,2,1',
      '[+] max(2, 2, 1) = 2 -> classe 2',
      '[i] À réviser si le système ou le périmètre change',
    ],
    brief: 'Gravités retenues pour la zone, tous événements confondus : humaine 2, macroéconomique 2, environnementale 1. Quelle classe selon la méthode ANSSI v2 ?',
    choices: [
      {
        label: 'Classe 2 : le maximum des gravités',
        correct: true,
        feedback: 'La classe est la gravité la plus élevée. La vraisemblance n’intervient pas dans cette version de la méthode.',
      },
      {
        label: 'Classe 1 : une attaque est peu probable',
        correct: false,
        feedback: 'La version 2 exclut justement la vraisemblance, qui faisait varier la classe au fil du temps.',
      },
      {
        label: 'Classe 4 : l’addition des gravités donne 5, ramené au maximum',
        correct: false,
        feedback: 'On n’additionne pas des échelles d’impact : on retient la plus élevée.',
      },
    ],
  },
  {
    title: 'Construire le scénario',
    commandLines: [
      '> scenario --afficher S1',
      '[1] Vol des identifiants du prestataire de télégestion',
      '[2] Connexion VPN sans MFA jusqu’au poste d’ingénierie',
      '[3] Modification de la consigne de dosage (T0836)',
      '[4] Alarme de seuil relevée pour masquer la dérive',
    ],
    brief: 'Vous devez décrire comment l’événement pourrait se produire. Quel scénario retenir en priorité ?',
    choices: [
      {
        label: 'Un État développe une arme sur mesure contre cette usine',
        correct: false,
        feedback: 'Possible en théorie, mais ce scénario conduit à des mesures hors de portée et masque les chemins simples.',
      },
      {
        label: 'Un attaquant utilise les identifiants volés du prestataire de télégestion, puis modifie la consigne et le seuil d’alarme',
        correct: true,
        feedback: 'Réaliste, étape par étape et relié à des supports identifiés. Chaque étape suggère une mesure et une détection.',
      },
      {
        label: 'Une panne de courant arrête la station',
        correct: false,
        feedback: 'C’est un risque réel, traité par la sûreté et la continuité, mais ce n’est pas un scénario de cyberattaque.',
      },
    ],
  },
  {
    title: 'Traiter le risque',
    commandLines: [
      '> plan --afficher',
      '[+] Immédiat : MFA et accès prestataire sur demande',
      '[+] Prochain arrêt : bornes de consigne dans l’automate, clé sur RUN',
      '[+] Projet : zone dédiée au dosage, alarme indépendante',
      '[+] Risque résiduel accepté par le directeur, revue dans 12 mois',
    ],
    brief: 'Le budget ne permet pas tout. Comment conclure l’analyse ?',
    choices: [
      {
        label: 'Transférer tout le risque à l’assureur',
        correct: false,
        feedback: 'L’assurance couvre une part du coût, jamais la santé des habitants ni la responsabilité de l’exploitant.',
      },
      {
        label: 'Accepter vous-même le risque restant pour avancer',
        correct: false,
        feedback: 'Le consultant ou l’ingénieur conseille ; seul le responsable de la mission peut accepter un risque.',
      },
      {
        label: 'Proposer des mesures par horizon, puis faire accepter formellement le risque résiduel par la direction',
        correct: true,
        feedback: 'Des mesures ordonnées, un responsable et une date de revue. L’acceptation signée du risque résiduel est un livrable essentiel.',
      },
    ],
  },
];

/** Atelier scénarisé « Analyse de risque » (moteur ChoiceLab). */
export default function RisqueLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="⚖️"
      title="Analyse de risque d’une usine d’eau"
      intro={
        'Vous animez l’analyse de risque d’une usine d’eau potable fictive de 120 000 habitants, en suivant EBIOS RM et la classification ANSSI v2.\n\n' +
        'Du cadrage à la décision de la direction, chaque étape correspond à un livrable que vous devrez savoir produire.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : mission, événement redouté, gravité, scénario, traitement, risque résiduel accepté. La qualité dépend surtout des personnes réunies autour de la table. Exercice conseillé : refaites cette analyse par écrit sur trois pages pour votre portfolio."
      onCompleted={onCompleted}
    />
  );
}
