import CaseLab, { type LabCase } from '@/labs/case-lab';
import type { LabResult } from '@/lib/labs';

/** Demandes de flux à trancher par le responsable de la DMZ. */
export const CASES: LabCase[] = [
  {
    id: 'reporting',
    title: 'Le contrôle de gestion veut les cadences',
    context: 'Il demande un accès direct à l’historien de l’usine depuis son tableur.',
    evidence: ['Demande : PC-GESTION (IT) -> HIST-01 (OT)  TCP 1433'],
    options: ['Ouvrir le flux pour son seul PC', 'Répliquer l’historien en DMZ, par une connexion ouverte depuis l’OT', 'Installer le tableur sur le SCADA', 'Refuser tout partage de données'],
    answerIndex: 1,
    why: 'Le besoin est légitime, le chemin ne l’est pas. L’IT lit une copie : la compromettre ne donne pas accès à l’historien de l’usine.',
  },
  {
    id: 'correctifs',
    title: 'Les postes SCADA doivent recevoir leurs correctifs',
    context: 'Quel chemin pour les mises à jour Windows ?',
    options: ['Accès Internet direct, limité à la nuit', 'WSUS de l’entreprise, joint à travers les deux pare-feux', 'Clé USB personnelle du technicien', 'Un relais en DMZ, que les postes OT viennent consulter après validation'],
    answerIndex: 3,
    why: 'Le relais récupère les fichiers d’un côté, l’OT les prend de l’autre. La validation évite qu’un correctif arrête la supervision.',
  },
  {
    id: 'double-attachement',
    title: 'Le serveur de rapports a deux cartes réseau',
    context: 'Il est « bien pratique depuis 2018 ».',
    evidence: ['SRV-RAPPORT', '  eth0  10.1.4.20    (bureautique)', '  eth1  172.16.3.20  (SCADA)'],
    options: ['Le retirer de l’OT et le placer en DMZ, alimenté par une réplication', 'Installer un antivirus plus récent', 'Changer son nom', 'Désactiver son écran de veille'],
    answerIndex: 0,
    why: 'Cette machine contourne les pare-feux : la compromettre depuis la bureautique suffit pour être dans l’OT.',
  },
  {
    id: 'regle-any',
    title: 'Relisez cette règle',
    context: 'Elle figure dans le pare-feu entre DMZ et OT.',
    evidence: ['n° 12  source: DMZ-NET  dest: OT-NET  service: any', '       action: autoriser  commentaire: "temporaire mise en service"'],
    options: ['La garder, la DMZ est une zone sûre', 'La déplacer en fin de liste', 'Identifier les flux réellement utilisés, les ouvrir un par un, puis la supprimer', 'La supprimer immédiatement sans vérifier'],
    answerIndex: 2,
    why: 'Elle donne toute l’usine à quiconque compromet un serveur de DMZ. On observe d’abord ses usages, car un flux de production peut s’y cacher, puis on la remplace.',
  },
  {
    id: 'mainteneur',
    title: 'Le mainteneur du robot doit intervenir',
    context: 'Il propose que son VPN aboutisse directement dans la cellule.',
    options: ['Accepter : le VPN est chiffré', 'Le faire arriver sur le bastion en DMZ avec MFA, puis vers le seul robot, session enregistrée', 'Lui donner le mot de passe du bastion partagé', 'Mettre le robot en DMZ'],
    answerIndex: 1,
    why: 'Le chiffrement protège le trajet, pas l’usine : un portable infecté arriverait dans la cellule. Le bastion est le seul point de la DMZ autorisé à ouvrir vers l’OT.',
  },
  {
    id: 'annuaire',
    title: 'L’IT propose d’étendre son Active Directory à l’usine',
    context: 'Argument : un seul mot de passe pour tout le monde.',
    options: ['Accepter, c’est plus simple', 'Accepter si les mots de passe font 14 caractères', 'Mettre tous les automates dans le domaine', 'Garder un domaine OT distinct, sans relation d’approbation'],
    answerIndex: 3,
    why: 'Avec un domaine commun, un administrateur compromis côté IT administre aussi l’usine : la DMZ ne filtre plus rien d’utile.',
  },
  {
    id: 'coupure',
    title: 'Le jour du test de coupure',
    context: 'Vous débranchez le lien IT–DMZ. Deux minutes plus tard, la ligne 4 s’arrête.',
    evidence: ['Ligne 4 : "Recette introuvable"', 'Source : \\\\ERP-FILES\\recettes\\L4.xml'],
    options: ['Déposer les recettes dans un stockage local à l’OT, alimenté via la DMZ', 'Interdire les futurs tests', 'Ouvrir un accès direct et permanent à l’ERP', 'Conclure que la DMZ ne sert à rien'],
    answerIndex: 0,
    why: 'Le test a rempli son rôle : il révèle une dépendance cachée. L’OT doit garder en local tout ce dont il a besoin pour produire.',
  },
  {
    id: 'incident',
    title: 'Le réplica d’historien est compromis',
    context: 'Alerte à 11 h. La production tourne normalement.',
    evidence: ['EDR HIST-DMZ : outil de vol d’identifiants détecté', 'Pare-feu DMZ/OT : 37 tentatives refusées vers TCP 3389'],
    options: ['Arrêter toute l’usine', 'Redémarrer le serveur et clore', 'Couper les liens de la DMZ selon la procédure, conserver les traces et vérifier l’OT', 'Attendre la fin du poste'],
    answerIndex: 2,
    why: 'La DMZ joue son rôle de tampon : l’usine continue sans elle. Les refus montrent une tentative de rebond ; il faut vérifier qu’aucun autre chemin n’a réussi avant de reconstruire le serveur.',
  },
];

/** Atelier noté « Gardien de la DMZ ». */
export default function DmzLab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  return (
    <CaseLab
      cases={CASES}
      unit="Demande"
      passedNote="Vous tenez la DMZ : chaque besoin trouve un relais, aucun flux ne traverse, et l’usine produit même liens coupés."
      failedNote="Trois questions à se poser : le flux s’arrête-t-il en DMZ, qui ouvre la connexion, et l’usine continue-t-elle si on coupe ?"
      onComplete={onComplete}
    />
  );
}
