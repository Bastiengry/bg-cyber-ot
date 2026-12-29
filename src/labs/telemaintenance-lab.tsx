import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Recenser les accès distants réels',
  'Traiter une exposition Internet en urgence',
  'Concevoir un accès distant maîtrisé',
  'Encadrer une intervention de prestataire',
  'Réagir à une session anormale',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Combien d’accès distants avez-vous ?',
    commandLines: [
      '> comparer factures-operateur.csv inventaire.csv',
      '[!] 3 cartes SIM actives absentes de l’inventaire',
      '> comparer regles-pare-feu.txt contrats.csv',
      '[!] 2 VPN de prestataires dont le contrat est terminé',
      '[!] 1 logiciel de prise en main sur le poste SCADA-02',
    ],
    brief: 'Une usine d’embouteillage affirme n’avoir « qu’un VPN ». Vous devez vérifier avant de sécuriser. Comment procéder ?',
    choices: [
      {
        label: 'Croiser règles de pare-feu, factures d’opérateur, contrats de maintenance, visite des armoires et logiciels installés',
        correct: true,
        feedback: 'Bonne méthode : chaque source révèle des accès que les autres ignorent. Les modems cellulaires, par exemple, ne figurent dans aucun pare-feu.',
      },
      {
        label: 'Se fier au schéma réseau de 2019',
        correct: false,
        feedback: 'Un schéma décrit une intention, à une date donnée. Les accès ajoutés en dépannage n’y figurent presque jamais.',
      },
      {
        label: 'Désactiver tous les accès et attendre les réclamations',
        correct: false,
        feedback: 'Vous pourriez priver le site d’une assistance pendant une panne. On recense d’abord, puis on ferme avec l’exploitant.',
      },
    ],
  },
  {
    title: 'Un automate visible depuis Internet',
    commandLines: [
      '> show nat | include 44818',
      '[!] 198.51.100.24:44818 -> 192.168.1.10:44818 (routeur 4G palettiseur)',
      '> fermer-redirection --routeur 4G-palettiseur --port 44818',
      '[+] Redirection supprimée, production inchangée',
      '> comparer-programme palettiseur --reference 2026-06',
    ],
    brief: 'Le routeur 4G du palettiseur redirige le port 44818 vers l’automate CompactLogix. La ligne produit. Que faites-vous ?',
    choices: [
      {
        label: 'Changer le port externe pour 50444',
        correct: false,
        feedback: 'Des moteurs de recherche spécialisés balayent tous les ports et reconnaissent le protocole. L’exposition reste entière.',
      },
      {
        label: 'Planifier le sujet au prochain arrêt annuel',
        correct: false,
        feedback: 'C’est exactement le type d’accès utilisé contre les services d’eau américains en 2026. L’urgence se compte en heures.',
      },
      {
        label: 'Prévenir l’exploitant, supprimer la redirection maintenant, puis comparer programme et valeurs à la référence',
        correct: true,
        feedback: 'Supprimer la redirection n’affecte pas la production. La comparaison est indispensable : l’automate a pu être modifié avant votre passage.',
      },
    ],
  },
  {
    title: 'Concevoir la solution cible',
    commandLines: [
      '> valider-architecture acces-distant.yaml',
      '[+] VPN + MFA -> bastion en DMZ -> poste de rebond -> cellule',
      '[+] Comptes nominatifs, session enregistrée',
      '[+] Accès fermé par défaut, ouvert par l’exploitant',
    ],
    brief: 'Six prestataires interviennent sur le site. Quelle architecture retenir ?',
    choices: [
      {
        label: 'Un VPN par prestataire, directement dans le réseau des automates',
        correct: false,
        feedback: 'Un poste de prestataire infecté atteindrait tout le réseau. Chaque VPN multiplie aussi les configurations à maintenir.',
      },
      {
        label: 'Un point d’entrée unique : VPN avec MFA, bastion en DMZ industrielle, accès limité à l’équipement concerné',
        correct: true,
        feedback: 'Un seul point à surveiller, des sessions enregistrées et aucun flux direct du prestataire vers la cellule.',
      },
      {
        label: 'Un logiciel de prise en main gratuit sur chaque poste, avec un mot de passe long',
        correct: false,
        feedback: 'Pas de contrôle central, pas de journal exploitable, accès permanent. Un compte partagé ne permet pas de savoir qui a agi.',
      },
    ],
  },
  {
    title: 'Le jour de l’intervention',
    commandLines: [
      '> ouvrir-acces --demande 7712 --cible ENCAISSEUSE --duree 2h',
      '[+] Accès actif jusqu’à 16:00, session enregistrée',
      '> cloturer-acces --demande 7712',
      '[+] Accès fermé. Programme sauvegardé et comparé : 1 bloc modifié (prévu)',
    ],
    brief: 'Le fabricant de l’encaisseuse doit modifier un paramètre. Il demande un accès permanent « pour gagner du temps ».',
    choices: [
      {
        label: 'Accorder un accès permanent, le fabricant est de confiance',
        correct: false,
        feedback: 'Le risque vient surtout du vol de ses identifiants. Un accès permanent reste exploitable toute l’année.',
      },
      {
        label: 'Refuser toute intervention à distance',
        correct: false,
        feedback: 'La maintenance à distance a une vraie valeur. L’interdire pousse à créer des accès cachés.',
      },
      {
        label: 'Ouvrir deux heures sur demande validée, sous surveillance d’un exploitant, puis fermer et comparer le programme',
        correct: true,
        feedback: 'Besoin précis, durée limitée, présence sur site pour la sécurité des personnes et vérification après coup.',
      },
    ],
  },
  {
    title: 'Dimanche, 23 h 40',
    commandLines: [
      '> bastion sessions --actives',
      '[!] presta-froid  depuis 203.0.113.90  cible PLC-FROID  sans demande',
      '> bastion couper presta-froid && compte desactiver presta-froid',
      '[+] Session coupée, enregistrement conservé',
    ],
    brief: 'Le compte d’un prestataire est connecté sans demande d’intervention. Il parcourt le programme de l’automate du froid.',
    choices: [
      {
        label: 'Appeler le prestataire au numéro du contrat et l’exploitant, couper la session, désactiver le compte, conserver l’enregistrement, vérifier l’automate',
        correct: true,
        feedback: 'Le numéro vient du contrat, pas de la session. Couper l’accès distant n’arrête pas le froid, et l’enregistrement servira à l’enquête.',
      },
      {
        label: 'Envoyer un courriel au prestataire et attendre lundi',
        correct: false,
        feedback: 'Sa messagerie peut être compromise, et quelques minutes suffisent pour modifier une consigne.',
      },
      {
        label: 'Couper l’alimentation de l’automate',
        correct: false,
        feedback: 'Vous provoqueriez vous-même la perte du froid et perdriez des traces volatiles. On coupe l’accès, pas le procédé.',
      },
    ],
  },
];

/** Atelier scénarisé « Télémaintenance sous contrôle » (moteur ChoiceLab). */
export default function TelemaintenanceLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🛰️"
      title="Télémaintenance sous contrôle"
      intro={
        'Vous prenez en charge les accès distants d’une usine d’embouteillage fictive.\n\n' +
        'Vous recensez l’existant, fermez une exposition dangereuse, concevez une architecture, encadrez une intervention puis réagissez à une intrusion.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : on ne sécurise que les accès que l’on connaît. Un point d’entrée unique avec MFA et bastion, fermé par défaut, ouvert sur demande et enregistré, couvre l’essentiel. Livrables à reproduire : registre des accès, schéma cible, procédure d’ouverture et fiche réflexe."
      onCompleted={onCompleted}
    />
  );
}
