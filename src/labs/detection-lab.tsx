import CaseLab, { type LabCase } from '@/labs/case-lab';
import type { LabResult } from '@/lib/labs';

/** Situations d'ingénierie de détection et de qualification d'alertes. */
export const CASES: LabCase[] = [
  {
    id: 'emplacement',
    title: 'Où placer la sonde ?',
    context: 'Événement redouté : une IHM compromise écrit des consignes dangereuses dans l’automate de sa cellule. Une seule sonde est disponible.',
    options: ['Sur le lien Internet', 'Sur le port miroir du commutateur de la cellule', 'Entre IT et DMZ', 'Sur le réseau Wi-Fi invité'],
    answerIndex: 1,
    why: 'Le trafic entre l’IHM et l’automate ne quitte pas la cellule : seule une capture locale le montre.',
  },
  {
    id: 'regle-source',
    title: 'Que manque-t-il à cette règle ?',
    context: 'Elle déclenche 4 000 fois par jour depuis sa mise en service.',
    evidence: ['alert modbus any any -> $AUTOMATES 502 (', '  msg:"Ecriture Modbus"; modbus: access write;', '  sid:1000001; rev:1;)'],
    options: ['Le blocage automatique', 'Un numéro de règle', 'Un port différent', 'L’exclusion des sources autorisées à écrire'],
    answerIndex: 3,
    why: 'Les IHM écrivent en permanence. Avec !$POSTES_AUTORISES en source, la règle ne signale que l’inattendu, à condition de tenir l’inventaire à jour.',
  },
  {
    id: 'qualification-programme',
    title: 'Chargement de programme à 14 h 10',
    context: 'Alerte : téléchargement de programme vers l’automate de la ligne 3 depuis le poste d’ingénierie déclaré.',
    evidence: ['14:10:22 program download SRC=10.10.20.5 DST=10.10.33.2', 'GMAO : intervention 8841, ligne 3, 14:00-15:00, validée'],
    options: ['Vérifier avec l’automaticien, puis clore en activité planifiée', 'Isoler immédiatement la ligne', 'Supprimer la règle, trop bruyante', 'Redémarrer l’automate'],
    answerIndex: 0,
    why: 'Source connue et intervention validée : probablement légitime. On confirme par un appel, on documente et on met à jour la référence du programme.',
  },
  {
    id: 'mode-automate',
    title: 'Passage en mode programmation à 03 h 12',
    context: 'Aucune intervention prévue. Une connexion VPN de prestataire est active depuis 02 h 55.',
    evidence: ['02:55:04 vpn login user=presta-hvac src=185.x.x.x', '03:12:41 PLC-07 mode RUN -> PROG src=10.10.20.5'],
    options: ['Attendre le matin', 'Clore : le poste source est connu', 'Alerter l’astreinte et l’exploitant, puis couper la session VPN de façon coordonnée', 'Mettre l’automate en STOP à distance'],
    answerIndex: 2,
    why: 'Un poste connu peut être compromis. La corrélation avec un accès distant hors fenêtre fait la gravité. On coupe l’accès de l’attaquant en accord avec l’exploitant, sans agir à l’aveugle sur l’automate.',
  },
  {
    id: 'valeurs-figees',
    title: 'Une température parfaite',
    context: 'L’historien montre une valeur strictement identique depuis 6 heures, alors qu’elle oscille d’ordinaire de ± 0,3 °C.',
    evidence: ['TT-204  71,40  71,40  71,40  71,40  71,40  71,40'],
    options: ['Le procédé est enfin stable', 'Mesure figée : défaut capteur ou valeur falsifiée, à comparer avec une lecture locale', 'L’historien compresse, rien à faire', 'Il faut baisser la consigne'],
    answerIndex: 1,
    why: 'Une mesure réelle a du bruit. Capteur défaillant ou mesure rejouée, la lecture locale indépendante tranche rapidement.',
  },
  {
    id: 'technique',
    title: 'Associer la technique ATT&CK for ICS',
    context: 'Un attaquant relève le seuil d’alarme haute d’un réacteur sans toucher au programme.',
    options: ['Program Download (T0843)', 'Remote System Discovery (T0846)', 'Device Restart/Shutdown (T0816)', 'Modify Parameter (T0836)'],
    answerIndex: 3,
    why: 'Il change un paramètre, pas la logique. La détection doit donc surveiller les écritures de seuils, car la comparaison de programme peut ne rien montrer.',
  },
  {
    id: 'faux-positif',
    title: 'Le balayage du lundi',
    context: 'Chaque lundi à 6 h, l’outil d’inventaire interroge tous les automates et déclenche l’alerte de reconnaissance.',
    options: ['Exception limitée à cette source, cet horaire et ces fonctions de lecture', 'Désactiver la règle', 'Ignorer toutes les alertes du lundi', 'Bloquer l’outil d’inventaire'],
    answerIndex: 0,
    why: 'L’exception étroite et documentée garde la détection active pour toute autre source et pour toute écriture venant de l’outil lui-même.',
  },
  {
    id: 'sortie-internet',
    title: 'Un automate qui appelle l’extérieur',
    context: 'Première connexion observée d’un automate vers une adresse publique, sur TCP 443.',
    evidence: ['first-seen 10.10.31.8 -> 203.0.113.44:443 bytes_out=48 Mo'],
    options: ['Normal : 443 est chiffré', 'Sans importance si la production tourne', 'Prioritaire : bloquer à la frontière, préserver les traces et enquêter', 'Changer l’adresse de l’automate'],
    answerIndex: 2,
    why: 'Un automate n’a normalement aucune raison de joindre Internet, encore moins d’envoyer 48 Mo : exfiltration, tunnel ou service cloud non déclaré. Bloquer en sortie n’affecte en principe pas le procédé, à confirmer avec l’exploitant.',
  },
];

/** Atelier noté « Analyste SOC OT ». */
export default function DetectionLab({ onComplete }: { onComplete: (result: LabResult) => void }) {
  return (
    <CaseLab
      cases={CASES}
      unit="Situation"
      passedNote="Vous raisonnez en analyste OT : point d’observation, contexte, corrélation, puis action concertée avec l’exploitant."
      failedNote="Trois réflexes : la sonde voit-elle ce trafic, la source et l’horaire sont-ils attendus, et l’action proposée est-elle sans danger pour le procédé ?"
      onComplete={onComplete}
    />
  );
}
