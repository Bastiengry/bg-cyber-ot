import CaseLab, { type LabCase } from '@/labs/case-lab';
import type { LabResult } from '@/lib/labs';

/** Constats à qualifier pendant un audit IEC 62443. */
export const CASES: LabCase[] = [
  {
    id: 'vecteur',
    title: 'La zone de dosage est-elle au niveau ?',
    context: 'Le responsable affirme : « En moyenne, on est au-dessus. »',
    evidence: ['          FR1 FR2 FR3 FR4 FR5 FR6 FR7', 'SL-T       2   2   3   1   2   2   3', 'SL-A       3   2   2   2   3   2   3'],
    options: ['Conforme : la moyenne est meilleure', 'Écart sur FR3, l’intégrité du système', 'Écart sur FR4, la confidentialité', 'Il faut relever toute la zone au SL 4'],
    answerIndex: 1,
    why: 'La comparaison se fait famille par famille. FR3 vaut 2 pour une cible de 3 ; les excédents en FR1, FR4 et FR5 ne le compensent pas.',
  },
  {
    id: 'maturite',
    title: 'La procédure de sauvegarde',
    context: 'Quel niveau de maturité retenir ?',
    evidence: ['Procédure PR-12, version 4, signée', 'Formation : 6 techniciens sur 6', 'Comptes rendus de restauration : aucun'],
    options: ['ML 3 : la procédure est signée', 'ML 4 : elle en est à la version 4', 'ML 1 : rien n’existe', 'ML 2 : documenté et formé, mais sans preuve de pratique'],
    answerIndex: 3,
    why: 'Le ML 3 exige de montrer que le processus est réellement pratiqué. Un compte rendu de restauration par trimestre suffirait à le démontrer.',
  },
  {
    id: 'compte-commun',
    title: 'Le compte « operateur »',
    context: 'Toutes les équipes de quart partagent ce compte sur le SCADA. La zone vise SL 2 en FR1.',
    options: ['Écart : au SL 2, chaque personne a une identité unique (SR 1.1 RE 1)', 'Conforme : le mot de passe est long', 'Sans objet : FR1 ne concerne que les automates', 'Écart de FR7, la disponibilité'],
    answerIndex: 0,
    why: 'Un compte commun peut suffire au SL 1. Au SL 2, il faut savoir qui agit. Pour la conduite, une identification individuelle rapide, comme un badge, évite de gêner l’urgence.',
  },
  {
    id: 'certificat',
    title: 'Le certificat du fournisseur',
    context: 'Il est présenté comme preuve que votre atelier est au SL 2.',
    evidence: ['ISASecure CSA, SL 2', 'Produit : contrôleur X200, micrologiciel 3.1', 'Installé sur site : X200, micrologiciel 2.8'],
    options: ['Preuve suffisante', 'Refuser tout produit certifié', 'Insuffisant : autre version, et un certificat prouve une capacité, pas le niveau atteint', 'Demander un certificat SDLA à la place'],
    answerIndex: 2,
    why: 'Deux défauts : la version installée n’est pas celle du certificat, et un SL-C ne devient un SL-A qu’une fois le produit configuré et intégré correctement.',
  },
  {
    id: 'correctif-etat',
    title: 'Le registre des correctifs',
    context: 'Quelle ligne est anormale ?',
    evidence: ['A  fournisseur: approuvé      site: en test interne', 'B  fournisseur: non approuvé  site: installé', 'C  fournisseur: non applicable  site: non installé', 'D  fournisseur: publié        site: autorisé, arrêt du 12'],
    options: ['La ligne A', 'La ligne B', 'La ligne C', 'La ligne D'],
    answerIndex: 1,
    why: 'Un correctif refusé par le fournisseur a été posé en production. Il faut évaluer le retour arrière avec lui et comprendre comment le contrôle a été contourné.',
  },
  {
    id: 'frontiere',
    title: 'La frontière entre supervision et cellule',
    context: 'La zone vise SL 2 en FR5.',
    evidence: ['10 deny   tcp any any eq 23', '20 deny   tcp any any eq 445', '30 permit ip any any'],
    options: ['Conforme : Telnet et SMB sont bloqués', 'Conforme si le pare-feu est récent', 'Il manque un antivirus', 'Écart : tout passe par défaut, alors que SR 5.2 demande l’inverse au SL 2'],
    answerIndex: 3,
    why: 'La règle 30 autorise tout ce qui n’est pas cité. Au SL 2, on autorise les flux nécessaires un par un et on refuse le reste.',
  },
  {
    id: 'prestataire',
    title: 'Les exigences du contrat de maintenance',
    context: 'Quelle partie de la norme citer pour encadrer les pratiques du prestataire ?',
    options: ['La 2-4, exigences pour les prestataires de services', 'La 4-2, exigences sur les composants', 'La 1-1, concepts', 'La 4-1, développement des produits'],
    answerIndex: 0,
    why: 'La 2-4 couvre notamment ses accès distants, son personnel et ses sauvegardes. La 2-1 reste votre responsabilité d’exploitant.',
  },
  {
    id: 'compensation',
    title: 'Un automate de 2004 sans authentification',
    context: 'La zone vise SL 2 et le remplacement est prévu dans trois ans.',
    options: ['Déclarer la zone au SL 0 et passer à autre chose', 'Arrêter la ligne pendant trois ans', 'Isoler l’automate derrière un pare-feu, passer par un bastion nominatif, documenter et dater', 'Écrire que l’automate est conforme'],
    answerIndex: 2,
    why: 'Quand le composant ne sait pas faire, le système peut compenser. L’auditeur attend une justification, un responsable et une échéance.',
  },
];

/** Atelier noté « Auditeur IEC 62443 ». */
export default function Auditeur62443Lab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  return (
    <CaseLab
      cases={CASES}
      unit="Constat"
      passedNote="Vous distinguez capacité et niveau atteint, SL et ML, approuvé et autorisé : ce sont les pièges habituels de l’examen."
      failedNote="Relisez les modules « programme de sécurité et correctifs » et « exigences 3-3 » : comparez famille par famille et cherchez la preuve."
      onComplete={onComplete}
    />
  );
}
