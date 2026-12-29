import ChoiceLab, { type LabPhase } from '@/labs/choice-lab';

/** Un objectif par étape (même ordre que PHASES). */
export const OBJECTIVES = [
  'Séparer le domaine OT de l’IT',
  'Protéger les comptes d’administration',
  'Mesurer avant d’interdire NTLM et LDAP simple',
  'Adapter les GPO aux postes de conduite',
  'Déployer par étapes, avec retour arrière',
  'Rétablir les connexions après une panne',
];

/** Étapes du scénario. */
export const PHASES: LabPhase[] = [
  {
    title: 'Un domaine trop accueillant',
    brief: 'Les 40 postes de supervision d’une laiterie sont membres du domaine de la bureautique. Un audit montre que 23 comptes informatiques en sont administrateurs. Par où commencer ?',
    commandLines: [
      '> domaine --creer OT.LAITERIE --controleurs 2',
      '[+] DC-OT1 et DC-OT2 en service dans la zone OT',
      '[+] Relation d’approbation avec l’IT : aucune',
    ],
    choices: [
      { label: 'Créer un domaine OT distinct, avec deux contrôleurs dans l’usine et sans approbation', correct: true, feedback: 'Un administrateur compromis côté IT n’administre plus l’usine, et la perte d’un contrôleur n’empêche pas de se connecter.' },
      { label: 'Garder le domaine et allonger les mots de passe', correct: false, feedback: 'Les 23 comptes gardent tout pouvoir sur la supervision. La longueur du mot de passe ne change pas l’étendue des droits.' },
      { label: 'Sortir les postes du domaine et utiliser partout le même compte local', correct: false, feedback: 'Un seul mot de passe volé ouvrirait alors les 40 postes, sans trace nominative.' },
    ],
  },
  {
    title: 'Les comptes puissants',
    brief: 'Un technicien ouvre une session d’administrateur du domaine sur une IHM pour installer une imprimante. Que changer ?',
    commandLines: [
      '> laps --activer --ou "IHM","Serveurs"',
      '[+] 40 mots de passe locaux uniques, renouvelés tous les 30 jours',
      '[+] Connexion des administrateurs du domaine : contrôleurs uniquement',
    ],
    choices: [
      { label: 'Rien, il a les droits nécessaires', correct: false, feedback: 'Son secret reste exploitable en mémoire sur l’IHM. Un attaquant présent sur ce poste prendrait le domaine.' },
      { label: 'Supprimer tous les comptes d’administration', correct: false, feedback: 'Il faut bien administrer. On sépare et on limite, sans se priver des moyens d’intervenir.' },
      { label: 'Réserver ces comptes aux contrôleurs de domaine et donner à chaque poste un mot de passe local unique avec LAPS', correct: true, feedback: 'La compromission d’un poste reste limitée à ce poste.' },
    ],
  },
  {
    title: 'NTLM et LDAP simple',
    brief: 'Vous voulez interdire ces mécanismes anciens. Le SCADA date de 2015.',
    commandLines: [
      '> audit ntlm,ldap --duree 30j',
      '[!] SCADA-01 : LDAP simple sur 389 (212 connexions)',
      '[!] SRV-RAPPORT : NTLM vers HIST-01',
      '[+] Autres postes : Kerberos',
    ],
    choices: [
      { label: 'Tout bloquer ce soir', correct: false, feedback: 'Le SCADA s’authentifie en LDAP simple : demain matin, plus aucun opérateur ne pourrait se connecter.' },
      { label: 'Journaliser leur usage pendant un mois, corriger les applications concernées, puis restreindre', correct: true, feedback: 'L’audit désigne deux applications. On passe le SCADA en LDAPS et le serveur de rapports en Kerberos avant de fermer.' },
      { label: 'Renoncer, puisque le SCADA est ancien', correct: false, feedback: 'Deux applications seulement en dépendent. Renoncer laisserait tout le parc exposé au relais NTLM.' },
    ],
  },
  {
    title: 'La GPO venue du siège',
    brief: 'Le siège fournit sa stratégie standard : écran verrouillé après 5 minutes, redémarrage automatique après mise à jour, SMBv1 interdit, journaux renforcés.',
    commandLines: [
      '> gpo --creer "OT-IHM" --ou "IHM"',
      '[+] SMBv1 désactivé, journaux renforcés',
      '[+] Verrouillage automatique : exclu, salle sous contrôle d’accès',
      '[+] Redémarrage : manuel, pendant un arrêt planifié',
    ],
    choices: [
      { label: 'L’appliquer telle quelle pour rester homogène', correct: false, feedback: 'Un écran verrouillé masque les alarmes et un redémarrage imprévu coupe la conduite.' },
      { label: 'Garder SMBv1 interdit et les journaux, retirer verrouillage et redémarrage sur les IHM, avec une compensation écrite', correct: true, feedback: 'On garde ce qui protège sans gêner. L’absence de verrouillage est compensée par l’accès contrôlé à la salle.' },
      { label: 'La refuser en bloc', correct: false, feedback: 'La désactivation de SMBv1 et les journaux sont utiles en OT aussi. On adapte, on ne rejette pas tout.' },
    ],
  },
  {
    title: 'Le déploiement',
    brief: 'La GPO est prête. Comment l’étendre aux 40 postes ?',
    commandLines: [
      '> deployer OT-IHM --etape banc',
      '[+] Recette SCADA : 48 essais sur 48',
      '> deployer OT-IHM --etape pilote --poste IHM-07',
      '[+] 7 jours sans anomalie, retour arrière mesuré : 6 min',
    ],
    choices: [
      { label: 'Sur les 40 postes, vendredi soir', correct: false, feedback: 'Un défaut toucherait toutes les lignes à la fois, au moment où le support est absent.' },
      { label: 'Directement en production sur le poste le plus critique, pour être fixé', correct: false, feedback: 'Le premier essai se fait là où l’échec ne coûte rien.' },
      { label: 'Banc d’essai, un poste pilote non critique, puis ligne par ligne avec retour arrière prêt', correct: true, feedback: 'Chaque étape limite les dégâts possibles, et le retour arrière a été chronométré avant d’en avoir besoin.' },
    ],
  },
  {
    title: 'Lundi, 5 h 40 : personne ne se connecte',
    brief: 'Les opérateurs reçoivent une erreur d’authentification. Les contrôleurs de domaine répondent et les mots de passe n’ont pas changé.',
    commandLines: [
      '> w32tm /stripchart /computer:DC-OT1 /samples:1',
      '[!] Écart : 00:07:12',
      '[!] Kerberos : KRB_AP_ERR_SKEW',
      '> ntp --source HORLOGE-OT --resynchroniser',
      '[+] Écart : 00:00:00, connexions rétablies',
    ],
    choices: [
      { label: 'Vérifier l’écart d’horloge entre postes et contrôleurs, puis rétablir la source de temps', correct: true, feedback: 'Sept minutes d’écart dépassent la tolérance par défaut de Kerberos, fixée à cinq. L’horloge devient un service à surveiller et à doubler.' },
      { label: 'Réinitialiser tous les mots de passe', correct: false, feedback: 'Ils sont bons. L’opération prendrait la matinée et ne changerait rien.' },
      { label: 'Relier le domaine OT à celui de l’IT pour dépanner', correct: false, feedback: 'Cela supprimerait la séparation obtenue à la première étape sans traiter la cause.' },
    ],
  },
];

/** Atelier scénarisé « Reprendre la main sur un domaine Windows OT » (moteur ChoiceLab). */
export default function DomaineOtLab({ onCompleted }: { onCompleted: () => void }) {
  return (
    <ChoiceLab
      emoji="🖥️"
      title="Reprendre la main sur un domaine Windows OT"
      intro={
        'Une laiterie partage son Active Directory entre bureaux et supervision.\n\n' +
        'Séparez, durcissez et déployez sans arrêter la conduite. Les commandes affichées sont en partie simulées.'
      }
      objectives={OBJECTIVES}
      phases={PHASES}
      finalNote="À retenir : un domaine OT distinct, des comptes puissants réservés aux contrôleurs, un audit avant chaque interdiction, des GPO adaptées à la conduite, un déploiement par étapes et une horloge fiable pour Kerberos."
      onCompleted={onCompleted}
    />
  );
}
