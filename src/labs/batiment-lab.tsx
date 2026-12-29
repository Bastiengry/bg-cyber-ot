import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Découvrir un réseau BACnet',
  'Comprendre la priorité d’écriture',
  'Auditer un broker MQTT',
  'Sécuriser l’IIoT',
  'Segmenter la GTB et prévoir le secours',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Qui répond sur le réseau du bâtiment ?',
    commandLines: [
      '> bacnet who-is --iface gtb0',
      '[+] I-Am device 1201  CTA bloc opératoire',
      '[+] I-Am device 1202  groupe froid',
      '[+] I-Am device 1301  éclairage parking',
    ],
    brief: 'Audit autorisé de la GTB d’une clinique fictive. Vous êtes raccordé au réseau technique, avec l’exploitant. Première action ?',
    choices: [
      {
        label: 'Envoyer un Who-Is et relever les réponses I-Am, avec l’accord de l’exploitant',
        correct: true,
        feedback: 'C’est le mécanisme de découverte normal de BACnet/IP (UDP 47808). Peu intrusif, il fournit l’inventaire des équipements.',
      },
      {
        label: 'Redémarrer les contrôleurs pour voir lesquels reviennent',
        correct: false,
        feedback: 'Le service ReinitializeDevice existe, mais l’utiliser sur la ventilation d’un bloc opératoire serait dangereux.',
      },
      {
        label: 'Chercher un port TCP 443 sur chaque adresse',
        correct: false,
        feedback: 'BACnet/IP utilise UDP 47808. BACnet/SC s’appuie bien sur TLS, mais reste absent de nombreux sites.',
      },
    ],
  },
  {
    title: 'Une consigne qui ne revient pas',
    commandLines: [
      '> bacnet read 1201 analog-output 3 priority-array',
      '[!] priorité 8 : 100 %  (opérateur manuel)',
      '[+] priorité 16 : 42 % (régulation)',
      '> bacnet relinquish 1201 analog-output 3 --priorite 8',
      '[+] Valeur active : 42 %',
    ],
    brief: 'Une vanne reste à 100 % alors que la régulation demande 42 %. Que s’est-il passé ?',
    choices: [
      {
        label: 'La vanne est forcément bloquée mécaniquement',
        correct: false,
        feedback: 'C’est une hypothèse à écarter ensuite, mais le tableau de priorités donne déjà l’explication.',
      },
      {
        label: 'Une écriture en priorité 8 l’emporte sur la régulation en priorité 16, jusqu’à sa libération',
        correct: true,
        feedback: 'BACnet compte 16 priorités, 1 étant la plus forte. Un attaquant peut écrire à une priorité élevée et l’emporter durablement sur l’automatisme.',
      },
      {
        label: 'Le protocole a chiffré la consigne',
        correct: false,
        feedback: 'BACnet/IP classique ne chiffre ni n’authentifie : c’est justement ce qui permet cette écriture.',
      },
    ],
  },
  {
    title: 'Le broker des capteurs',
    commandLines: [
      '> mosquitto_sub -h 10.40.0.9 -p 1883 -t "#" -v',
      '[!] Connexion anonyme acceptée',
      '[!] clinique/pharmacie/temp 4.6',
      '[!] clinique/pharmacie/cmd/consigne 5.0',
    ],
    brief: 'Des capteurs de température publient vers un broker MQTT sur le port 1883. Comment vérifier son niveau de protection sans rien modifier ?',
    choices: [
      {
        label: 'Publier une fausse consigne pour voir si le froid réagit',
        correct: false,
        feedback: 'Vous mettriez des médicaments en danger. L’absence de contrôle se démontre en lecture.',
      },
      {
        label: 'Conclure qu’il est sûr puisqu’il est sur un réseau interne',
        correct: false,
        feedback: 'Tout équipement de ce réseau peut écouter, voire publier. L’emplacement ne remplace pas l’authentification.',
      },
      {
        label: 'Tenter un abonnement anonyme et observer quels sujets sont lisibles',
        correct: true,
        feedback: 'Un abonnement à « # » sans compte montre l’absence d’authentification et révèle un sujet de commande. Aucune écriture n’est nécessaire.',
      },
    ],
  },
  {
    title: 'Corriger le broker',
    commandLines: [
      '> appliquer mosquitto.conf',
      '[+] listener 8883, TLS, certificat client exigé',
      '[+] allow_anonymous false',
      '[+] acl : capteur-17 publie seulement clinique/pharmacie/temp',
    ],
    brief: 'Quelle correction traite réellement le problème ?',
    choices: [
      {
        label: 'TLS, une identité par équipement et des droits limités à ses propres sujets',
        correct: true,
        feedback: 'Un capteur volé ne pourra publier que sa mesure. Les sujets de commande sont réservés à l’application qui en a besoin.',
      },
      {
        label: 'Un mot de passe unique partagé par tous les capteurs',
        correct: false,
        feedback: 'Un seul capteur compromis donne accès à tout, et changer le secret oblige à reconfigurer tout le parc.',
      },
      {
        label: 'Renommer les sujets avec des noms compliqués',
        correct: false,
        feedback: 'Un abonnement à « # » les montrerait tous. Ce n’est pas un contrôle d’accès.',
      },
    ],
  },
  {
    title: 'Architecture et secours',
    commandLines: [
      '> plan --gtb',
      '[+] Zone GTB séparée du réseau médical et de la bureautique',
      '[+] Accès mainteneur via bastion, sur demande',
      '[+] Pharmacie : enregistreur et alarme indépendants',
    ],
    brief: 'La direction demande la mesure qui réduirait le plus les conséquences d’une attaque sur le froid de la pharmacie.',
    choices: [
      {
        label: 'Ajouter un antivirus sur les postes de l’accueil',
        correct: false,
        feedback: 'Utile par ailleurs, mais sans effet sur une commande BACnet ou MQTT envoyée au froid.',
      },
      {
        label: 'Isoler la GTB dans sa zone et ajouter une alarme de température indépendante du contrôleur',
        correct: true,
        feedback: 'La segmentation réduit la probabilité, l’alarme indépendante réduit la conséquence. C’est ce type d’alarme qui a évité des pertes à l’EFS en novembre 2026.',
      },
      {
        label: 'Afficher la température sur la page d’accueil du contrôleur',
        correct: false,
        feedback: 'Si le contrôleur est compromis, son affichage l’est aussi. L’indépendance est le point essentiel.',
      },
    ],
  },
];

/** Atelier scénarisé « Bâtiment et IIoT » (moteur ChoiceLab). */
export default function BatimentLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🏥"
      title="Clinique connectée : BACnet et MQTT"
      intro={
        'Vous auditez, avec autorisation, la gestion technique et les capteurs connectés d’une clinique fictive.\n\n' +
        'Découverte BACnet, priorités d’écriture, broker MQTT ouvert, puis correction et architecture.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : BACnet/IP n’authentifie pas et sa table de priorités peut maintenir une valeur imposée ; un broker MQTT anonyme expose mesures et commandes. Défense : zone dédiée, BACnet/SC quand il est disponible, TLS et droits par sujet, alarme indépendante pour ce qui compte vraiment."
      onCompleted={onCompleted}
    />
  );
}
