import CaseLab, { type LabCase } from '@/labs/case-lab';
import type { LabResult } from '@/lib/labs';

/** Trames à analyser. Les octets sont des messages complets, longueurs comprises. */
export const CASES: LabCase[] = [
  {
    id: 'modbus-lecture',
    title: 'Une requête toutes les secondes',
    context: 'Charge utile TCP vers le port 502, de l’IHM (10.10.20.11) à l’automate (10.10.30.5). Que demande-t-elle ?',
    evidence: ['00 01 00 00 00 06 01 03 00 00 00 0A'],
    options: ['Écrire 10 registres', 'Lire 10 registres de maintien à partir du 40001', 'Lire 3 bobines', 'Arrêter l’automate'],
    answerIndex: 1,
    why: 'Après l’en-tête MBAP de 7 octets (terminé par l’unité 01) vient la fonction 03 : lecture de registres de maintien. Adresse 0000, soit 40001, quantité 000A, soit 10. C’est une scrutation normale.',
  },
  {
    id: 'modbus-ecriture',
    title: 'Un portable inconnu parle à l’automate',
    context: 'Même automate, mais la source est 10.10.20.87, absente de l’inventaire. Que fait la trame ?',
    evidence: ['00 2A 00 00 00 06 01 06 00 10 03 E8'],
    options: ['Elle lit 1 000 registres', 'Elle demande l’identité de l’automate', 'Elle ouvre une session', 'Elle écrit 1000 dans le registre 40017'],
    answerIndex: 3,
    why: 'Fonction 06 : écriture d’un registre. Adresse 0010, soit 16 en décimal, donc 40017 ; valeur 03E8, soit 1000. Écriture depuis une source inconnue : alerte prioritaire.',
  },
  {
    id: 'modbus-exception',
    title: 'La réponse de l’automate',
    context: 'Cette réponse suit une tentative de lecture. Comment l’interpréter ?',
    evidence: ['00 2B 00 00 00 03 01 83 02'],
    options: ['Exception : adresse de données illégale', 'Lecture réussie de 2 registres', 'Écriture acceptée', 'Automate en STOP'],
    answerIndex: 0,
    why: 'Le bit de poids fort est ajouté au code fonction : 0x83 signale une erreur sur la fonction 03. Le code 02 signifie adresse illégale. Une série d’exceptions trahit souvent une cartographie à l’aveugle.',
  },
  {
    id: 'modbus-bobine',
    title: 'Deux octets qui changent tout',
    context: 'La trame vise un automate de pompage. Quel est son effet ?',
    evidence: ['00 2C 00 00 00 06 01 05 00 05 FF 00'],
    options: ['Lecture de 5 bobines', 'Mise à 0 de la bobine 00006', 'Mise à 1 de la bobine 00006', 'Écriture de 65280 dans un registre'],
    answerIndex: 2,
    why: 'Fonction 05 : écriture d’une bobine. L’adresse 0005 correspond à 00006. FF00 signifie ON, 0000 signifie OFF ; toute autre valeur est refusée.',
  },
  {
    id: 'modbus-identite',
    title: 'Une fonction inhabituelle',
    context: 'Une même source envoie cette requête à 40 automates en 20 secondes. Que se passe-t-il ?',
    evidence: ['00 31 00 00 00 05 01 2B 0E 01 00'],
    options: ['Une mise à jour de micrologiciel', 'Une reconnaissance : lecture de l’identité des équipements', 'Une sauvegarde de programme', 'Une synchronisation horaire'],
    answerIndex: 1,
    why: 'Fonction 2B avec le type 0E : lecture d’identification (fabricant, produit, révision). Légitime venant d’un outil d’inventaire planifié, suspecte venant d’une source inconnue.',
  },
  {
    id: 's7-connexion',
    title: 'Le début d’un échange Siemens',
    context: 'Première charge utile après l’établissement TCP, vers le port 102. À quoi sert-elle ?',
    evidence: ['03 00 00 16 11 E0 00 00 00 01 00', 'C0 01 0A C1 02 01 00 C2 02 01 02'],
    options: ['Demande de connexion COTP vers le rack 0, emplacement 2', 'Arrêt du processeur', 'Écriture d’un bloc de données', 'Message GOOSE'],
    answerIndex: 0,
    why: '03 00 est l’en-tête TPKT et 0016 la longueur (22 octets). E0 est la demande de connexion COTP. Le TSAP de destination 0102 vise le rack 0, emplacement 2, typique d’un S7-300.',
  },
  {
    id: 's7-stop',
    title: 'Une chaîne de caractères révélatrice',
    context: 'Message S7comm capturé juste avant l’arrêt d’une ligne. Que contient-il ?',
    evidence: [
      '03 00 00 21 02 F0 80 32 01 00 00 00 05 00 10 00 00',
      '29 00 00 00 00 00 09 50 5F 50 52 4F 47 52 41 4D',
      'ASCII : ……………….P_PROGRAM',
    ],
    options: ['Une lecture du tampon de diagnostic', 'Une demande d’heure', 'Un ordre d’arrêt (PLC Stop)', 'Une réponse d’erreur'],
    answerIndex: 2,
    why: '32 identifie S7comm, 01 une requête, et la fonction 29 est PLC Stop, appliquée à P_PROGRAM. À corréler avec la source, la position de la clé et le tampon de diagnostic.',
  },
  {
    id: 'goose',
    title: 'Pas d’adresse IP dans cette trame',
    context: 'Trame vue sur le réseau d’un poste électrique. Quel protocole et quel point vérifier ?',
    evidence: ['Dst 01:0C:CD:01:00:01  Src 00:50:C2:4F:91:0B', 'EtherType 88 B8', 'stNum=4211 (précédent : 17)  sqNum=0'],
    options: ['MMS : vérifier le port 102', 'PROFINET : vérifier le nom de station', 'ARP : vérifier la passerelle', 'GOOSE : vérifier le saut anormal de stNum et l’adresse source'],
    answerIndex: 3,
    why: '0x88B8 est l’EtherType de GOOSE et 01:0C:CD:01 sa plage multicast. stNum augmente d’une unité par changement d’état : passer de 17 à 4211 suggère un message usurpé.',
  },
  {
    id: 'iec104',
    title: 'Six octets sur le port 2404',
    context: 'Premier message envoyé par le centre de conduite après la connexion TCP. Que signifie-t-il ?',
    evidence: ['68 04 07 00 00 00'],
    options: ['Ouverture d’un disjoncteur', 'STARTDT act : activation du transfert de données', 'Interrogation générale', 'Fin de session'],
    answerIndex: 1,
    why: '68 marque le début, 04 la longueur, et 07 est la trame de type U « STARTDT act ». Normal depuis un maître déclaré ; depuis une autre source, c’est le prélude à des commandes.',
  },
  {
    id: 'enip-identite',
    title: 'Sans session, une réponse complète',
    context: 'Requête vers le port 44818 d’un automate. Quel est l’objectif ?',
    evidence: ['63 00 00 00 00 00 00 00 00 00 00 00', '00 00 00 00 00 00 00 00 00 00 00 00'],
    options: ['Télécharger un programme', 'Écrire une étiquette', 'ListIdentity : obtenir modèle, révision et numéro de série', 'Fermer toutes les sessions'],
    answerIndex: 2,
    why: 'La commande d’encapsulation 0x63 (octets 63 00, petit-boutiste) est ListIdentity. Elle ne demande aucune session, d’où sa popularité pour recenser les automates exposés.',
  },
];

/** Atelier noté « Analyse de trames ». */
export default function TramesLab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  return (
    <CaseLab
      cases={CASES}
      unit="Trame"
      passedNote="Vous savez lire l’essentiel : protocole, fonction, adresse, valeur, et surtout la source. Exercez-vous maintenant dans Wireshark sur des captures publiques."
      failedNote="Méthode : repérer le protocole (port ou EtherType), sauter l’en-tête, lire le code fonction, puis l’adresse et la valeur. Le module « Réseaux industriels et analyse de trames » détaille la démarche."
      onComplete={onComplete}
    />
  );
}
