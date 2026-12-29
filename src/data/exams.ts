import { QUIZ_QUESTIONS, type QuizQuestion } from './quizzes';

/** Thème d'un examen : `count` questions tirées parmi celles de `modules`. */
export type ExamTheme = { title: string; modules: string[]; count: number };

/** Examen blanc. Le format imite l'épreuve visée ; les questions sont originales. */
export type Exam = {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  minutes: number;
  /** Seuil de réussite de l'entraînement, dans [0, 1]. */
  passRatio: number;
  /** D'où viennent la durée, le nombre de questions et le seuil. */
  formatNote: string;
  themes: ExamTheme[];
};

/** [module, énoncé, options, index de la bonne réponse, explication] */
type Entry = [moduleId: string, prompt: string, options: string[], answerIndex: number, explanation: string];

/** Questions réservées aux examens blancs, absentes des quiz de module. */
const ENTRIES: Entry[] = [
  ['iec-62443', 'Un intégrateur assure la maintenance d’une usine. Quelle partie fixe les exigences qui le concernent ?',
    ['4-2', '2-4', '3-2', '1-1'], 1,
    'La 2-4 s’adresse aux prestataires de services : intégration et maintenance.'],
  ['iec-62443', 'Quelle partie décrit le cycle de développement sécurisé d’un produit ?',
    ['2-1', '3-3', '4-1', '2-3'], 2,
    'La 4-1 porte sur le processus du fabricant, la 4-2 sur les exigences techniques du composant.'],
  ['iec-62443', 'Quel énoncé décrit un conduit ?',
    ['Un groupe de communications entre zones soumis à des exigences communes', 'Un chemin de câbles', 'Une liste d’utilisateurs', 'Un automate de secours'], 0,
    'Un conduit est logique : il peut regrouper plusieurs liaisons physiques.'],
  ['referentiels', 'Un client demande « un automate conforme à la 3-3 ». Que lui répondre ?',
    ['C’est exact', 'La 3-3 ne concerne que les bâtiments', 'Seule la 2-1 vise les automates', 'La 3-3 vise un système ; pour un composant, la référence est la 4-2'], 3,
    'Système : 3-3. Composant (automate, logiciel, équipement réseau) : 4-2.'],
  ['62443-programme', 'Quel élément du programme demande de tester la restauration des sauvegardes ?',
    ['SPE 1, organisation', 'SPE 3, réseaux', 'SPE 8, intégrité et disponibilité', 'SPE 5, données'], 2,
    'SPE 8 couvre la continuité, la sauvegarde, sa vérification et la restauration.'],
  ['62443-programme', 'Deux sites appliquent la même procédure et l’un d’eux mesure ses délais pour les réduire chaque année. Quel niveau vise ce dernier ?',
    ['ML 4', 'ML 1', 'SL 4', 'ML 2'], 0,
    'Mesurer puis améliorer en continu caractérise le ML 4.'],
  ['62443-programme', 'Dans la vie d’un correctif, qui décide de l’état « autorisé » ?',
    ['Le CERT national', 'Le fabricant du système d’exploitation', 'L’organisme de certification', 'L’exploitant'], 3,
    'Le fournisseur approuve et publie ; l’exploitant autorise après ses propres essais.'],
  ['62443-programme', 'Un correctif concerne un module logiciel que votre système n’utilise pas. Quel état lui donne le fournisseur du système ?',
    ['Installé', 'Non applicable', 'En vigueur', 'Autorisé'], 1,
    'Le correctif n’est pas pertinent pour ce système : on le trace, sans l’installer.'],
  ['62443-exigences', 'Quelle exigence fondamentale ne compte que deux exigences système ?',
    ['FR1', 'FR3', 'FR6', 'FR7'], 2,
    'FR6 : accès aux journaux (SR 6.1) et surveillance continue (SR 6.2).'],
  ['62443-exigences', 'Le SL-A d’une zone est inférieur au SL-T et le produit ne peut pas faire mieux. Que faire ?',
    ['Ajouter une contre-mesure compensatoire documentée', 'Déclarer que SL-T vaut SL-A', 'Supprimer la zone du dossier', 'Attendre la prochaine édition de la norme'], 0,
    'Un pare-feu, un bastion ou une procédure peut combler l’écart, à condition d’être justifié et suivi.'],
  ['62443-exigences', 'Effacer la mémoire d’un automate avant sa mise au rebut répond à quelle famille ?',
    ['FR7, disponibilité', 'FR4, confidentialité des données', 'FR1, identification', 'FR6, réponse aux événements'], 1,
    'C’est la persistance de l’information (SR 4.2).'],
  ['62443-exigences', 'Une zone doit pouvoir se couper du reste du réseau et continuer à fonctionner. Quel nom porte cette capacité ?',
    ['Mode kiosque', 'Mode miroir', 'Mode dégradé du SIS', 'Mode îlot'], 3,
    'Le mode îlot est une amélioration de SR 5.2, attendue à partir du SL 3.'],
  ['analyse-risque', 'Dans la méthode 3-2, que définit-on en premier ?',
    ['Les règles du pare-feu', 'Le budget', 'Le système considéré (SuC) et son périmètre', 'La marque des automates'], 2,
    'Sans périmètre clair, les zones, les conduits et les risques sont mal posés.'],
  ['analyse-risque', 'Pourquoi une analyse initiale évalue-t-elle le risque sans tenir compte des protections ?',
    ['Pour connaître la pire conséquence et guider le découpage en zones', 'Pour aller plus vite', 'Parce que les protections sont secrètes', 'Pour réduire le nombre d’actifs'], 0,
    'On découpe d’après l’enjeu réel ; l’analyse détaillée intègre ensuite les contre-mesures.'],
];

/** Questions propres aux examens, au même format que celles des quiz. */
export const EXAM_ONLY_QUESTIONS: QuizQuestion[] = ENTRIES.map(([moduleId, prompt, options, answerIndex, explanation], i) => ({
  id: `x-${moduleId}-${i + 1}`,
  moduleId,
  prompt,
  options,
  answerIndex,
  explanation,
}));

/** Banque des examens : quiz de module et questions réservées. */
export const EXAM_QUESTIONS: QuizQuestion[] = [...QUIZ_QUESTIONS, ...EXAM_ONLY_QUESTIONS];

/** Examens blancs proposés dans l'onglet Cours. */
export const EXAMS: readonly Exam[] = [
  {
    id: 'iec-62443',
    emoji: '📝',
    title: 'Examen blanc IEC 62443',
    subtitle: 'Fondamentaux : norme, programme, risque, exigences, architecture',
    minutes: 60,
    passRatio: 0.8,
    formatNote: 'Format d’entraînement propre à l’application : consultez l’ISA pour celui de l’épreuve officielle.',
    themes: [
      { title: 'Norme et acteurs', modules: ['iec-62443', 'referentiels'], count: 8 },
      { title: 'Programme, maturité et correctifs', modules: ['62443-programme'], count: 8 },
      { title: 'Analyse de risque', modules: ['analyse-risque'], count: 6 },
      { title: 'Exigences et niveaux de sécurité', modules: ['62443-exigences'], count: 8 },
      { title: 'Zones, conduits et DMZ', modules: ['architecture-securisee', 'dmz-pratique'], count: 6 },
      { title: 'Produits et vulnérabilités', modules: ['cra', 'vulnerabilites-ot'], count: 4 },
    ],
  },
  {
    id: 'gicsp',
    emoji: '🎯',
    title: 'Examen blanc type GICSP',
    subtitle: 'Technique et large : protocoles, automates, systèmes, incidents',
    minutes: 180,
    passRatio: 0.71,
    formatNote: 'Nombre de questions, durée et seuil annoncés par GIAC fin 2026 ; vérifiez-les avant de vous inscrire. Le vrai examen est en anglais.',
    themes: [
      { title: 'Fondamentaux et architecture', modules: ['fondamentaux-ot', 'architecture-securisee', 'dmz-pratique'], count: 12 },
      {
        title: 'Réseaux et protocoles',
        modules: ['reseaux-ot', 'protocoles-industriels', 'modbus-tcp', 'opc-ua', 's7comm-profinet', 'dnp3-iec104', 'bacnet-mqtt', 'ethernet-ip-cip', 'iec-61850'],
        count: 18,
      },
      { title: 'Automates, capteurs et sans-fil', modules: ['automates-programmation', 'plc-ihm-durcissement', 'sans-fil-capteurs', 'surete-fonctionnelle'], count: 14 },
      { title: 'Serveurs, postes et accès', modules: ['windows-linux-ot', 'durcissement', 'telemaintenance', 'cloud-5g-virtualisation'], count: 12 },
      { title: 'Risque et gouvernance', modules: ['analyse-risque', 'referentiels', 'iec-62443', 'projet-securite-ot'], count: 10 },
      {
        title: 'Menaces, détection et incidents',
        modules: ['attaques-marquantes', 'menaces-actuelles', 'detection-reponse', 'ingenierie-detection', 'forensique-ot', 'vulnerabilites-ot'],
        count: 16,
      },
    ],
  },
];
