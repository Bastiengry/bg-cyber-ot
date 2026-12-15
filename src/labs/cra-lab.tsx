import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

const OBJECTIVES = [
  'Classer un produit OT selon le CRA',
  'Fixer une période de support réaliste',
  'Produire le SBOM et surveiller les vulnérabilités',
  'Signaler une vulnérabilité activement exploitée dans les délais',
  'Identifier qui devient fabricant chez l’intégrateur',
];

const PHASES: LabPhase[] = [
  {
    title: 'Classer le produit',
    commandLines: [
      '> # Fiche produit — IGW-400',
      '[+] Commutateur Ethernet industriel managé 8 ports (VLAN, ACL)',
      '[+] Passerelle Modbus/TCP ↔ OPC UA intégrée',
      '[+] Interface web d’administration, mises à jour firmware',
      '[+] Marché visé : UE, durée d’usage chez les clients ≈ 15-20 ans',
    ],
    brief:
      'Vous êtes responsable sécurité produit chez un fabricant d’équipements industriels. Votre nouveau commutateur-passerelle IGW-400 doit être vendu en Europe après décembre 2027. Première question du comité produit : dans quelle catégorie CRA tombe-t-il, et quelle voie d’évaluation en découle ?',
    choices: [
      {
        label: 'Produit important de classe I (fonctionnalité principale : commutateur) : auto-évaluation seulement si une norme harmonisée est appliquée intégralement, sinon organisme notifié',
        correct: true,
        feedback:
          'Le CRA classe selon la fonctionnalité principale : un commutateur figure à l’annexe III, classe I. Sans norme harmonisée appliquée en totalité, il faut un organisme notifié. Anticipez : les délais des organismes notifiés seront tendus à l’approche de décembre 2027.',
      },
      {
        label: 'Hors champ : c’est un équipement industriel destiné à des professionnels',
        correct: false,
        feedback:
          'Le CRA ne distingue pas grand public et professionnels : tout produit comportant des éléments numériques avec une connexion de données est concerné. Seuls quelques secteurs déjà régis par leur propre réglementation (dispositifs médicaux, automobile, aviation, défense…) sont exclus.',
      },
      {
        label: 'Catégorie par défaut : on rédige une auto-déclaration et c’est terminé',
        correct: false,
        feedback:
          'Ce serait vrai pour un capteur ou un variateur sans fonction listée, mais un commutateur est en classe I. Et même en catégorie par défaut, l’auto-évaluation suppose de satisfaire toutes les exigences essentielles, documentation technique comprise.',
      },
    ],
  },
  {
    title: 'Période de support',
    commandLines: [
      '> # Proposition du service commercial',
      '[!] « Support sécurité : 2 ans, extension payante ensuite »',
      '[+] Durée de vie constatée des générations précédentes : 18 ans',
      '[+] Base installée IGW-300 encore en production : 12 000 unités',
    ],
    brief:
      'Le service commercial propose 2 ans de correctifs inclus, puis un contrat payant. Le CRA impose d’annoncer la période de support au moment de l’achat. Que retenez-vous ?',
    choices: [
      {
        label: 'Fixer la période de support selon la durée d’usage attendue (bien au-delà du minimum de 5 ans), l’afficher clairement et fournir gratuitement les correctifs de sécurité pendant cette période',
        correct: true,
        feedback:
          'Le minimum légal est de 5 ans, mais la période doit refléter la durée d’usage attendue : pour un équipement installé 15 à 20 ans, 5 ans serait difficile à défendre. Les correctifs de sécurité sont gratuits ; seules les évolutions fonctionnelles peuvent être facturées.',
      },
      {
        label: 'Garder 2 ans de support et facturer les correctifs de sécurité ensuite',
        correct: false,
        feedback:
          'Doublement non conforme : en dessous du minimum de 5 ans, et les mises à jour de sécurité doivent être fournies gratuitement pendant la période de support. C’est aussi la recette du parc vulnérable que l’OT connaît depuis 20 ans.',
      },
      {
        label: 'Ne rien annoncer : on décidera au cas par cas selon les vulnérabilités découvertes',
        correct: false,
        feedback:
          'La date de fin de support doit être indiquée au moment de l’achat. C’est précisément ce qui permet à l’exploitant de planifier le renouvellement de son parc.',
      },
    ],
  },
  {
    title: 'SBOM et veille des vulnérabilités',
    commandLines: [
      '$ syft igw400-fw-2.1.0.bin -o cyclonedx-json > sbom.json',
      '[+] 214 composants identifiés (busybox, openssl, lighttpd, open62541…)',
      '$ grype sbom:./sbom.json --only-fixed',
      '[!] lighttpd 1.4.59 — vulnérabilité HIGH, correctif disponible',
      '[+] Aucune autre vulnérabilité exploitable connue',
    ],
    brief:
      'Avant la mise sur le marché, l’annexe I exige qu’aucune vulnérabilité exploitable connue ne subsiste et que le fabricant tienne un SBOM. Votre analyse du firmware révèle un serveur web vulnérable.',
    choices: [
      {
        label: 'Corriger lighttpd avant la sortie, versionner le SBOM lisible par machine dans la documentation technique, publier une politique CVD avec un point de contact et brancher le SBOM sur une veille continue',
        correct: true,
        feedback:
          'Le SBOM n’est pas un livrable ponctuel : régénéré à chaque firmware et croisé en continu avec les bases de vulnérabilités, il devient votre système d’alerte. La politique CVD donne aux chercheurs un canal officiel au lieu d’une divulgation publique sauvage.',
      },
      {
        label: 'Livrer tel quel : l’interface web est sur un VLAN de management, le risque est faible',
        correct: false,
        feedback:
          'Le CRA exige l’absence de vulnérabilité exploitable connue à la mise sur le marché. Le contexte de déploiement chez le client n’est pas sous votre contrôle — et l’interface web est souvent la première exposée.',
      },
      {
        label: 'Produire le SBOM une fois pour le dossier, puis l’archiver',
        correct: false,
        feedback:
          'Un SBOM figé devient faux à la première mise à jour. Il doit suivre chaque version de firmware et servir à la gestion des vulnérabilités pendant toute la période de support.',
      },
    ],
  },
  {
    title: 'Vendredi 18 h : vulnérabilité activement exploitée',
    commandLines: [
      '[!] Alerte d’un client (exploitant d’eau potable) : écritures OPC UA non autorisées',
      '[!] Analyse : contournement d’authentification sur la passerelle OPC UA (firmware ≤ 2.1.0)',
      '[!] Exploitation constatée chez au moins deux clients',
      '[+] Correctif estimé : 10 jours',
    ],
    brief:
      'Une vulnérabilité de votre passerelle est exploitée sur le terrain. Les obligations de signalement du CRA s’appliquent depuis le 11 septembre 2026, à tous les produits déjà installés. Que faites-vous ?',
    choices: [
      {
        label: 'Alerte précoce sous 24 h via la plateforme unique ENISA au CSIRT coordinateur (CERT-FR), notification sous 72 h, informer les clients avec des mesures d’atténuation, rapport final 14 jours au plus tard après le correctif',
        correct: true,
        feedback:
          'C’est la séquence 24 h / 72 h / 14 jours. Les clients reçoivent sans attendre les mesures d’atténuation (filtrer le port 4840, désactiver l’endpoint OPC UA si possible) : ce sont eux qui protègent le procédé pendant les 10 jours de développement du correctif.',
      },
      {
        label: 'Attendre le correctif pour tout annoncer en même temps, afin d’éviter la panique',
        correct: false,
        feedback:
          'Dix jours de silence alors que l’exploitation est en cours : c’est une violation directe de l’obligation des 24 h, et des clients laissés sans atténuation. Le CRA a été conçu contre ce réflexe.',
      },
      {
        label: 'Prévenir uniquement le client qui a signalé l’incident',
        correct: false,
        feedback:
          'Tous les utilisateurs du produit affecté sont exposés, et le signalement aux autorités est obligatoire. Le CSIRT coordinateur peut aussi relayer l’alerte aux opérateurs NIS2 concernés.',
      },
    ],
  },
  {
    title: 'Chez l’intégrateur : qui est fabricant ?',
    commandLines: [
      '> # Demande d’un intégrateur partenaire',
      '[!] « Nous voulons un firmware IGW-400 avec authentification désactivée',
      '[!]   pour simplifier la mise en service, livré sous notre marque »',
    ],
    brief:
      'Un intégrateur veut revendre votre passerelle sous sa propre marque, avec un firmware modifié. Côté exploitant, ses clients ne verront que son nom. Quelle réponse donner ?',
    choices: [
      {
        label: 'Expliquer qu’en revendant sous sa marque et en modifiant substantiellement le produit, il devient fabricant au sens du CRA — et refuser de désactiver l’authentification, contraire au « secure by default »',
        correct: true,
        feedback:
          'Le CRA suit la responsabilité : celui qui met sur le marché sous son nom ou modifie substantiellement porte les obligations de fabricant (évaluation de conformité, SBOM, support, signalement). Et un produit livré sans authentification viole l’exigence de configuration sécurisée par défaut.',
      },
      {
        label: 'Accepter : la responsabilité reste chez le fabricant d’origine',
        correct: false,
        feedback:
          'Non : en apposant sa marque et en modifiant le firmware, l’intégrateur endosse les obligations de fabricant. Vous resteriez en outre associé à un produit dégradé dont vous ne maîtrisez plus la sécurité.',
      },
      {
        label: 'Accepter si l’exploitant final signe une décharge',
        correct: false,
        feedback:
          'Les obligations du CRA sont réglementaires : un contrat privé ne peut pas les écarter. La simplification de mise en service passe par une procédure d’enrôlement sécurisée, pas par la suppression de l’authentification.',
      },
    ],
  },
];

/** Atelier scénarisé « Cyber Resilience Act : produit OT » (moteur ChoiceLab). */
export default function CraLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🇪🇺"
      title="Atelier CRA : mettre un produit OT sur le marché"
      intro="Vous êtes responsable sécurité produit chez un fabricant de commutateurs-passerelles industriels. De la classification au signalement d’une vulnérabilité exploitée, vous menez votre produit IGW-400 à travers les obligations du Cyber Resilience Act."
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : le CRA fait peser la sécurité sur le fabricant, pendant toute la vie du produit. Classement selon la fonctionnalité principale, période de support alignée sur la durée d’usage, SBOM vivant, signalement 24 h / 72 h / 14 jours, et attention à la modification substantielle qui fait de l’intégrateur un fabricant. Côté exploitant : exigez tout cela dans vos achats."
      onCompleted={onCompleted}
    />
  );
}
