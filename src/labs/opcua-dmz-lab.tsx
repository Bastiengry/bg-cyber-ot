import { LayerDiagram } from '@/components/layer-diagram';
import type { LessonDiagram } from '@/data/courses';
import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Placer les serveurs OPC UA',
  'Placer les pare-feux',
  'Choisir qui ouvre la connexion',
  'Écrire les règles',
  'Régler certificats et comptes',
  'Tester l’architecture',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Un ou deux serveurs OPC UA ?',
    commandLines: [
      '> architecture --afficher',
      '[+] OT  : OPCUA-USINE, relié aux automates',
      '[+] DMZ : OPCUA-DMZ, agrégateur en lecture seule',
      '[+] IT  : MES, client de OPCUA-DMZ',
    ],
    brief: 'Le MES de l’entreprise (IT) veut 200 mesures fournies par le serveur OPC UA de l’usine, lui-même relié aux automates. Le site est critique et ses automates ne parlent que S7comm. Il faut un serveur OPC UA en DMZ : quelle disposition est la plus sûre ?',
    choices: [
      {
        label: 'Un seul serveur, déplacé en DMZ, qui interrogera les automates depuis là',
        correct: false,
        feedback: 'Ce montage existe et peut convenir à un petit site peu critique. Ici, il faudrait ouvrir S7comm de la DMZ vers la cellule : compromettre ce serveur donnerait un accès direct aux automates.',
      },
      {
        label: 'Deux serveurs : un en OT près des automates, un en DMZ qui republie les seules mesures utiles',
        correct: true,
        feedback: 'Le serveur de DMZ est un agrégateur : client côté usine, serveur côté IT. Il n’expose que les 200 mesures choisies, en lecture seule.',
      },
      {
        label: 'Laisser le MES se connecter au serveur de l’usine, puisqu’OPC UA est chiffré',
        correct: false,
        feedback: 'Le chiffrement protège l’échange, pas le serveur. Un MES compromis atteindrait directement l’usine : il n’y a plus de rupture de flux.',
      },
    ],
  },
  {
    title: 'Où placer les pare-feux ?',
    commandLines: [
      '> pare-feu --placer',
      '[+] PF1 : entre IT et DMZ',
      '[+] PF2 : entre DMZ et OT',
      '[+] PF3 : entre supervision OT et cellule d’automates',
    ],
    brief: 'L’IT, la DMZ, la supervision OT et la cellule d’automates sont prêtes. Où filtrer ?',
    choices: [
      {
        label: 'Un seul, entre l’entreprise et Internet',
        correct: false,
        feedback: 'Il ne voit pas ce qui circule entre bureautique et usine. Un poste victime d’hameçonnage est déjà derrière lui.',
      },
      {
        label: 'Un seul entre IT et DMZ ; derrière, l’OT est de confiance',
        correct: false,
        feedback: 'Si le serveur de la DMZ est compromis, plus rien ne protège l’usine. Le passage DMZ–OT est le plus important des deux.',
      },
      {
        label: 'De chaque côté de la DMZ, plus un filtrage devant la cellule d’automates',
        correct: true,
        feedback: 'PF1 protège la DMZ de l’IT, PF2 protège l’usine de la DMZ, PF3 limite un incident interne à l’OT. PF1 et PF2 peuvent être un seul boîtier à trois pattes sur un petit site : la règle est que chaque passage soit filtré.',
      },
    ],
  },
  {
    title: 'Qui ouvre la connexion entre DMZ et OT ?',
    commandLines: [
      '> opcua-usine reverse-connect --vers opc.tcp://OPCUA-DMZ:4840',
      '[+] Connexion TCP sortante : OT -> DMZ',
      '[+] ReverseHello envoyé, canal sécurisé ouvert par OPCUA-DMZ',
      '[+] PF2 : aucun port entrant ouvert vers l’OT',
    ],
    brief: 'Normalement, le client OPC UA ouvre la connexion : ici, OPCUA-DMZ irait vers l’usine. Vous voulez éviter tout port entrant côté OT. Que faire ?',
    choices: [
      {
        label: 'Utiliser Reverse Connect : le serveur de l’usine ouvre la connexion TCP vers OPCUA-DMZ',
        correct: true,
        feedback: 'Prévu par la norme (message ReverseHello) : la connexion sort de l’OT, puis le client établit le canal sécurisé dessus. Vérifiez que vos deux produits le gèrent. Sinon : une passerelle OT qui pousse les données, ou une règle DMZ vers OT limitée à une source, une destination et un port.',
      },
      {
        label: 'Ouvrir le port 4840 de toute la DMZ vers toute l’usine',
        correct: false,
        feedback: 'N’importe quel serveur compromis de la DMZ pourrait alors viser tous les serveurs OPC UA de l’usine.',
      },
      {
        label: 'Ajouter à OPCUA-DMZ une seconde carte réseau branchée dans l’OT',
        correct: false,
        feedback: 'La machine contournerait PF2. C’est le piège classique du double attachement.',
      },
    ],
  },
  {
    title: 'Écrire les règles',
    commandLines: [
      '> regles --afficher',
      '[PF1] MES -> OPCUA-DMZ          TCP 4840  autorisé',
      '[PF2] OPCUA-USINE -> OPCUA-DMZ  TCP 4840  autorisé',
      '[PF3] OPCUA-USINE -> PLC-01/02  TCP 102   autorisé',
      '[***] tout le reste             refusé et journalisé',
    ],
    brief: 'Le port d’écoute choisi en DMZ est TCP 4840. Quel jeu de règles convient ?',
    choices: [
      {
        label: 'IT vers DMZ et DMZ vers OT : tout autorisé sur 4840, dans les deux sens',
        correct: false,
        feedback: 'Un pare-feu à états laisse déjà passer les réponses : ouvrir l’autre sens ajoute un accès sans rien apporter.',
      },
      {
        label: 'Une règle par flux, de machine à machine, dans le seul sens d’ouverture, puis un refus général journalisé',
        correct: true,
        feedback: 'Trois flux, trois règles. Le MES n’apparaît ni sur PF2 ni sur PF3 : il ne peut pas atteindre l’usine.',
      },
      {
        label: 'Compter sur l’inspection OPC UA du pare-feu pour bloquer les écritures',
        correct: false,
        feedback: 'En Sign and Encrypt, le pare-feu ne voit pas le contenu. Il filtre qui parle à qui ; les droits de lecture et d’écriture se règlent sur les serveurs.',
      },
    ],
  },
  {
    title: 'Certificats et comptes',
    commandLines: [
      '> confiance --afficher',
      '[+] OPCUA-DMZ approuve : MES, OPCUA-USINE',
      '[+] OPCUA-USINE approuve : OPCUA-DMZ uniquement',
      '[+] Comptes : mes-lecture (DMZ), dmz-lecture (usine)',
      '[+] Anonyme : refusé des deux côtés',
    ],
    brief: 'Il y a deux liaisons OPC UA indépendantes : MES–DMZ et DMZ–usine. Comment les sécuriser ?',
    choices: [
      {
        label: 'Le même compte et le même mot de passe partout, pour simplifier',
        correct: false,
        feedback: 'Un mot de passe volé sur le MES ouvrirait aussi une session sur le serveur de l’usine, si un chemin existait.',
      },
      {
        label: 'Sécuriser seulement la liaison avec l’IT ; l’autre est interne',
        correct: false,
        feedback: 'La DMZ est la zone la plus exposée : la liaison vers l’usine mérite au moins le même niveau.',
      },
      {
        label: 'Sign and Encrypt sur chaque liaison, certificats approuvés un par un, un compte en lecture seule différent de chaque côté',
        correct: true,
        feedback: 'Le serveur de l’usine n’approuve que OPCUA-DMZ, jamais le MES. Et son compte étant en lecture seule, même un agrégateur compromis ne peut pas écrire une consigne.',
      },
    ],
  },
  {
    title: 'Mettre à l’épreuve',
    commandLines: [
      '> test --depuis MES --vers OPCUA-USINE:4840',
      '[+] Refusé par PF1, journalisé',
      '> test --depuis OPCUA-DMZ --ecrire Ligne1.Consigne',
      '[+] BadUserAccessDenied',
      '> couper PF2',
      '[+] MES : données figées signalées. Usine : production normale',
    ],
    brief: 'Tout communique. Que tester avant la mise en service ?',
    choices: [
      {
        label: 'Les refus autant que le fonctionnement : accès direct, écriture interdite, coupure de la liaison',
        correct: true,
        feedback: 'Une architecture se juge sur ce qu’elle bloque. Vérifiez aussi que le MES signale des données périmées au lieu d’afficher la dernière valeur comme actuelle.',
      },
      {
        label: 'Seulement que les 200 mesures arrivent',
        correct: false,
        feedback: 'Avec une règle « any », elles arriveraient aussi. Ce test ne dit rien de la sécurité.',
      },
      {
        label: 'Un arrêt de l’automate envoyé depuis le MES',
        correct: false,
        feedback: 'Pas d’essai destructif sur la production : une écriture sur une variable de test suffit à prouver le refus.',
      },
    ],
  },
];

/** Schéma correspondant à l'avancement : les pare-feux apparaissent une fois placés. */
export function architectureAt(phaseIdx: number): LessonDiagram {
  const firewalls = phaseIdx >= 2;
  const reversed = phaseIdx >= 3;
  return {
    caption: firewalls ? '🧱 = pare-feu. Chaque passage est filtré.' : 'Aucun filtrage pour l’instant : à vous de placer les pare-feux.',
    layers: [
      { title: 'IT', detail: 'MES (client OPC UA)', tone: 'blue' },
      { title: 'DMZ', detail: phaseIdx >= 1 ? 'OPCUA-DMZ (agrégateur, lecture seule)' : 'Vide', tone: 'amber' },
      { title: 'OT · supervision', detail: 'OPCUA-USINE', tone: 'accent' },
      { title: 'OT · cellule', detail: 'Automates PLC-01 et PLC-02', tone: 'accent' },
    ],
    links: [
      firewalls ? '🧱 PF1 · ▼ le MES se connecte' : '? passage non filtré',
      firewalls ? (reversed ? '🧱 PF2 · ▲ l’usine ouvre (Reverse Connect)' : '🧱 PF2 · qui ouvre la connexion ?') : '? passage non filtré',
      firewalls ? '🧱 PF3 · ▼ lecture des automates' : '? passage non filtré',
    ],
  };
}

/** Atelier scénarisé « Un serveur OPC UA en DMZ » (moteur ChoiceLab). */
export default function OpcuaDmzLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🧱"
      title="Un serveur OPC UA en DMZ"
      intro={
        'L’entreprise veut lire des mesures de l’usine en OPC UA, sans donner accès à l’usine.\n\n' +
        'Placez les serveurs, puis les pare-feux, choisissez le sens des connexions, écrivez les règles et testez. Le schéma se complète à chaque étape.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      visual={(phaseIdx) => <LayerDiagram diagram={architectureAt(phaseIdx)} />}
      finalNote="À retenir : l’IT utilise un serveur OPC UA placé en DMZ. Sur un site critique, il agrège en lecture seule les données d’un second serveur resté en OT. Un serveur unique en DMZ est plus simple, mais ouvre un chemin vers les automates. Un pare-feu de chaque côté de la DMZ, un filtrage devant la cellule. L’usine ouvre la connexion grâce à Reverse Connect quand les produits le permettent. Deux liaisons, donc deux jeux de certificats et de comptes."
      onCompleted={onCompleted}
    />
  );
}
