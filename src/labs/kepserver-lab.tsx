import CaseLab, { type LabCase } from '@/labs/case-lab';
import type { LabResult } from '@/lib/labs';

/** Diagnostics d'accès OPC UA : quel verrou agit, certificat ou compte ? */
export const CASES: LabCase[] = [
  {
    id: 'croix-rouge',
    title: 'Le nouveau client n’arrive pas à se connecter',
    context: 'Un historien se connecte pour la première fois à KEPServerEX, avec un compte et un mot de passe corrects.',
    evidence: ['Client : BadCertificateUntrusted', 'OPC UA Configuration Manager > Trusted Clients', '  ✘ (croix rouge)  CN=Historian  empreinte 3F:A1:…'],
    options: [
      'Vérifier l’empreinte avec l’administrateur de l’historien, puis cliquer sur Trust',
      'Changer le mot de passe du compte',
      'Autoriser la connexion anonyme',
      'Passer l’endpoint en None',
    ],
    answerIndex: 0,
    why: 'Le blocage vient du certificat : l’application n’est pas encore approuvée. Le mot de passe n’est même pas en cause. On compare l’empreinte par un autre canal avant d’approuver.',
  },
  {
    id: 'jeton-refuse',
    title: 'Certificat approuvé, connexion refusée',
    context: 'Le certificat du client est bien dans Trusted Clients, sans croix rouge.',
    evidence: ['Client : jeton utilisateur = Anonymous', 'Serveur : BadIdentityTokenRejected', 'Project Properties > OPC UA > Allow anonymous login = No'],
    options: [
      'Réémettre le certificat du serveur',
      'Ouvrir le port 4840',
      'Configurer dans le client un compte créé dans le User Manager',
      'Supprimer le certificat du client',
    ],
    answerIndex: 2,
    why: 'Le premier verrou est passé, le second bloque : aucun utilisateur n’est fourni. No est le réglage par défaut et le bon ; c’est le client qu’il faut configurer.',
  },
  {
    id: 'ecriture-supervision',
    title: 'La supervision peut écrire partout',
    context: 'Le certificat du client est approuvé et l’endpoint est en Sign and Encrypt. Pourtant, ce client de lecture a pu modifier une consigne.',
    options: [
      'Le certificat est expiré',
      'Le compte appartient à un groupe qui autorise l’écriture des étiquettes : créer un groupe en lecture seule',
      'Le chiffrement est trop faible',
      'Il faut un second certificat',
    ],
    answerIndex: 1,
    why: 'Le certificat laisse entrer l’application, il ne limite pas ses actions. Ce sont les permissions du groupe de l’utilisateur, dans le User Manager, qui accordent lecture et écriture.',
  },
  {
    id: 'none',
    title: 'Un endpoint oublié',
    context: 'Que reste-t-il comme protection sur le second endpoint ?',
    evidence: ['Server Endpoints', '  opc.tcp://SRV-KEP:49320  Basic256Sha256 (Sign and Encrypt)', '  opc.tcp://SRV-KEP:49320  None'],
    options: [
      'Le certificat, toujours vérifié',
      'Le chiffrement, hérité du premier',
      'Aucune différence entre les deux',
      'Seulement le compte et le réseau : ni certificat pour protéger l’échange, ni chiffrement',
    ],
    answerIndex: 3,
    why: 'Avec None, le canal n’est ni signé ni chiffré et le certificat ne joue plus son rôle. Il ne reste que l’utilisateur, dont le mot de passe n’est plus protégé par la politique de l’endpoint. À supprimer.',
  },
  {
    id: 'compte-partage',
    title: 'Qui a écrit cette valeur ?',
    context: 'Trois applications utilisent le compte Administrator « pour que ça marche ».',
    options: [
      'Un compte par application, dans un groupe OPC UA au moindre privilège',
      'Un mot de passe plus long pour Administrator',
      'Un certificat commun aux trois applications',
      'Désactiver les comptes',
    ],
    answerIndex: 0,
    why: 'Un compte Administrator donne aussi des droits de configuration, et un compte partagé interdit toute traçabilité. Le guide de déploiement sécurisé recommande un groupe dédié à l’interface OPC UA et aucun partage d’identifiants.',
  },
  {
    id: 'reemission',
    title: 'Lundi matin, plus aucun client connecté',
    context: 'Personne n’a touché aux comptes. Un technicien a cliqué sur Reissue certificate vendredi.',
    options: [
      'Les mots de passe ont expiré',
      'Le certificat du serveur a changé : les clients doivent approuver le nouveau',
      'Les automates sont en STOP',
      'Il faut autoriser l’accès anonyme',
    ],
    answerIndex: 1,
    why: 'Réémettre invalide les relations de confiance existantes. La confiance va dans les deux sens : le client approuve aussi le serveur. Les certificats auto-signés de l’outil expirent après trois ans : planifiez leur renouvellement.',
  },
  {
    id: 'poste-vole',
    title: 'Le portable de l’intégrateur est volé',
    context: 'Il contenait un client OPC UA approuvé, sa clé privée et le mot de passe enregistré.',
    options: [
      'Changer seulement le mot de passe',
      'Rejeter seulement le certificat',
      'Rejeter le certificat dans Trusted Clients, désactiver le compte et rechercher ses connexions récentes',
      'Rien : le disque était peut-être chiffré',
    ],
    answerIndex: 2,
    why: 'Les deux verrous sont compromis, il faut changer les deux. Le certificat rejeté bloque l’application, le compte désactivé bloque l’utilisateur depuis n’importe quel autre client.',
  },
  {
    id: 'liste-ideale',
    title: 'Valider la configuration finale',
    context: 'Quelle configuration retenir pour un client de supervision en lecture seule ?',
    options: [
      'None + mot de passe de 20 caractères',
      'Sign and Encrypt + connexion anonyme',
      'Approbation automatique de tous les certificats + compte Administrator',
      'Basic256Sha256 Sign and Encrypt, certificat approuvé, compte dédié d’un groupe en lecture seule, port limité au client',
    ],
    answerIndex: 3,
    why: 'Chaque couche répond à une question : le réseau (d’où), le certificat (quelle application), le compte (qui), le groupe (que peut-il faire). Aucune ne remplace les autres.',
  },
];

/** Atelier noté « KEPServerEX : certificat ou mot de passe ? ». */
export default function KepserverLab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  return (
    <CaseLab
      cases={CASES}
      unit="Situation"
      passedNote="Vous distinguez les deux verrous de la norme OPC UA, valables chez tous les fabricants : le certificat autorise l’application, le compte et son groupe filtrent ce qu’elle peut lire ou écrire."
      failedNote="Le principe vient de la norme OPC UA ; seuls les écrans sont propres à KEPServerEX. Repère : erreur de certificat = Trusted Clients ; erreur d’identité = compte du User Manager ; droits trop larges = permissions du groupe."
      onComplete={onComplete}
    />
  );
}
