import CaseLab, { type LabCase } from '@/labs/case-lab';
import type { LabResult } from '@/lib/labs';

/** Questions d'entretien : choisir la réponse la plus professionnelle. */
export const CASES: LabCase[] = [
  {
    id: 'it-ot',
    title: '« Quelle différence entre sécurité IT et OT ? »',
    context: 'Première question du responsable de production.',
    options: [
      'L’OT est de l’IT avec des équipements plus vieux',
      'L’OT agit sur le réel : sécurité des personnes et disponibilité priment, et les corrections suivent les arrêts',
      'L’OT n’a pas besoin de sécurité, il est isolé',
      'La seule différence est le protocole réseau',
    ],
    answerIndex: 1,
    why: 'Commencez par la conséquence physique, puis donnez un effet concret, comme le délai d’application d’un correctif.',
  },
  {
    id: 'cve',
    title: '« Un automate critique a une CVE à 9,8. Que faites-vous ? »',
    context: 'Le recruteur observe votre raisonnement.',
    options: [
      'Je mets à jour dans l’heure',
      'Je classe sans suite, l’automate est derrière un pare-feu',
      'J’évalue exposition et effet sur le procédé, je compense maintenant et je planifie le correctif qualifié',
      'Je demande à remplacer l’automate',
    ],
    answerIndex: 2,
    why: 'Exposition, conséquence, compensation, correctif, suivi : cette structure répond à la plupart des questions de vulnérabilité.',
  },
  {
    id: 'refus-exploitant',
    title: '« L’exploitant refuse votre pare-feu. »',
    context: 'Il craint des arrêts de ligne.',
    options: [
      'Je fais valider sa crainte par un essai : écoute, règles en alerte, bascule pendant un arrêt, retour arrière prêt',
      'Je demande à la direction de l’imposer',
      'J’abandonne le projet',
      'Je l’installe de nuit sans prévenir',
    ],
    answerIndex: 0,
    why: 'Sa crainte est légitime. Une mise en place progressive et réversible transforme l’opposant en partenaire.',
  },
  {
    id: 'inventaire',
    title: '« Par quoi commencez-vous sur un nouveau site ? »',
    context: 'Aucun schéma n’est à jour.',
    options: [
      'Un balayage Nmap complet du réseau d’automates',
      'L’achat d’une sonde',
      'La rédaction d’une politique de 80 pages',
      'Une visite avec les exploitants, l’inventaire et la capture passive, puis les accès distants',
    ],
    answerIndex: 3,
    why: 'On voit avant d’agir. Les accès distants viennent très vite car ils concentrent souvent le risque.',
  },
  {
    id: 'zones',
    title: '« Expliquez zones et conduits à un directeur. »',
    context: 'Il a deux minutes et aucune connaissance technique.',
    options: [
      'Je cite les sept exigences fondamentales',
      'Comme des compartiments coupe-feu : on limite la propagation, et chaque porte est contrôlée',
      'Je montre la configuration du commutateur',
      'Je lui conseille de lire l’IEC 62443',
    ],
    answerIndex: 1,
    why: 'Adapter le vocabulaire est une compétence évaluée. L’image du coupe-feu dit l’essentiel : limiter l’étendue d’un incident.',
  },
  {
    id: 'incident',
    title: '« Le SOC voit une écriture suspecte. Vous isolez la ligne ? »',
    context: 'Question piège sur la réponse à incident.',
    options: [
      'Oui, toujours',
      'Non, jamais en OT',
      'Je décide avec l’exploitant selon l’état du procédé, avec des options prévues dans la fiche réflexe',
      'Je laisse le SOC décider seul',
    ],
    answerIndex: 2,
    why: 'Isoler peut créer un danger. La décision est partagée et préparée à l’avance.',
  },
  {
    id: 'triton',
    title: '« Pourquoi Triton a-t-il marqué la profession ? »',
    context: 'Culture générale attendue.',
    options: [
      'Il visait le système instrumenté de sécurité, celui qui protège les personnes',
      'Il a coupé l’électricité de l’Ukraine',
      'Il a chiffré des hôpitaux',
      'Il a détruit des centrifugeuses',
    ],
    answerIndex: 0,
    why: 'Découvert en 2017, il ciblait des automates de sécurité Triconex. Les autres réponses évoquent Industroyer ou BlackEnergy, des rançongiciels et Stuxnet.',
  },
  {
    id: 'inconnu',
    title: '« Connaissez-vous le protocole HART-IP ? »',
    context: 'Vous n’en avez jamais entendu parler.',
    options: [
      'Oui, très bien',
      'Ce n’est pas important',
      'Je change de sujet',
      'Non ; je chercherais port, fonctions d’écriture, authentification et présence sur le site',
    ],
    answerIndex: 3,
    why: 'L’honnêteté suivie d’une méthode vaut mieux qu’une approximation. C’est aussi ainsi que l’on aborde tout nouveau protocole.',
  },
  {
    id: 'legal',
    title: '« Avez-vous déjà testé un équipement industriel exposé trouvé sur Internet ? »',
    context: 'Question d’éthique.',
    options: [
      'Oui, pour m’exercer',
      'Oui, mais seulement en lecture',
      'Non : sans autorisation c’est un délit. Je signale, et je m’exerce en laboratoire',
      'Oui, avec un VPN pour rester discret',
    ],
    answerIndex: 2,
    why: 'Même une simple connexion non autorisée peut constituer une infraction. Un signalement passe par l’exploitant ou le CERT-FR.',
  },
  {
    id: 'vos-questions',
    title: '« Avez-vous des questions ? »',
    context: 'Dernière minute de l’entretien.',
    options: [
      'Non, tout est clair',
      'Qui peut décider d’arrêter la production en cas d’incident, et quand l’avez-vous testé ?',
      'Combien de jours de télétravail ?',
      'Quelle est la marque de vos pare-feux ?',
    ],
    answerIndex: 1,
    why: 'Cette question révèle la maturité du site et montre la vôtre. Les conditions de travail se discutent aussi, mais pas en unique question.',
  },
];

/** Atelier noté « Simulation d'entretien ». */
export default function EntretienLab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  return (
    <CaseLab
      cases={CASES}
      unit="Question"
      passedNote="Vos réponses montrent du jugement. Entraînez-vous maintenant à les dire à voix haute, en deux minutes, avec un exemple personnel."
      failedNote="Fil conducteur : sécurité des personnes, dialogue avec l’exploitant, action réversible, honnêteté sur ce que l’on ignore."
      onComplete={onComplete}
    />
  );
}
