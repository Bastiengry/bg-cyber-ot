import type { CourseModule } from './courses';

/** Module pratique sur la DMZ industrielle, placé après « Architecture sécurisée ». */
export const DMZ_MODULE: CourseModule = {
  id: 'dmz-pratique',
  title: 'DMZ industrielle en pratique',
  subtitle: 'Schéma, flux, règles de pare-feu et pièges',
  emoji: '🚧',
  level: 'Intermédiaire',
  lessons: [
    {
      id: 'dmz-schema',
      title: 'À quoi ressemble une DMZ ?',
      duration: '9 min',
      diagram: {
        caption: 'Chaque côté vient jusqu’à la DMZ ; aucun flux ne la traverse.',
        layers: [
          { title: 'IT · niveaux 4-5', detail: 'Bureautique, ERP, messagerie, accès Internet', tone: 'blue' },
          { title: 'DMZ · niveau 3.5', detail: 'Réplica d’historien, relais de mises à jour, sas de fichiers, bastion', tone: 'amber' },
          { title: 'OT · niveaux 0-3', detail: 'SCADA, historien, ingénierie, automates', tone: 'accent' },
        ],
        links: ['▼ Pare-feu : l’IT se connecte aux relais', '▲ Pare-feu : l’OT dépose et vient chercher'],
      },
      body: [
        'Une DMZ industrielle (IDMZ) est un petit réseau intermédiaire entre l’informatique d’entreprise et l’usine. Son principe tient en une phrase : tout échange s’y arrête. L’IT parle à un serveur de la DMZ, l’OT parle à un serveur de la DMZ, mais jamais l’un à l’autre directement. On parle de rupture de flux.',
        'Pourquoi ne pas se contenter d’un pare-feu avec une règle précise ? Parce qu’une connexion autorisée de bout en bout transporte aussi l’attaque : si l’IT peut joindre l’historien de l’usine, une faille de cet historien donne un pied dans l’OT. Avec un réplica en DMZ, l’attaquant n’atteint que la copie.',
        'Deux montages existent. Un seul pare-feu à trois pattes (IT, DMZ, OT) est simple et économique, mais une erreur de configuration ou une faille ouvre tout. Deux pare-feux en série coûtent plus cher et séparent mieux les responsabilités : l’IT peut gérer le premier, l’OT le second. Le bon choix dépend de la criticité du site ; un pare-feu à trois pattes bien tenu vaut mieux que deux pare-feux jamais relus.',
      ],
      keyPoints: [
        'La DMZ impose une rupture de flux : aucune connexion directe entre IT et OT.',
        'Compromettre une copie en DMZ ne donne pas accès à l’original dans l’usine.',
        'Un pare-feu à trois pattes ou deux en série : choisir selon la criticité et la capacité à les gérer.',
      ],
    },
    {
      id: 'dmz-parefeux',
      title: 'Où placer les pare-feux ?',
      duration: '11 min',
      diagram: {
        caption: 'Un pare-feu à chaque changement de niveau de confiance.',
        layers: [
          { title: 'Internet', detail: 'Prestataires, cloud, attaquants', tone: 'red' },
          { title: 'IT', detail: 'Bureautique, ERP, MES', tone: 'blue' },
          { title: 'DMZ industrielle', detail: 'Relais, bastion, serveur OPC UA agrégateur', tone: 'amber' },
          { title: 'OT · supervision', detail: 'SCADA, historien, serveur OPC UA de l’usine', tone: 'accent' },
          { title: 'OT · cellules', detail: 'Automates, IHM, variateurs', tone: 'accent' },
        ],
        links: ['🧱 A · périmètre de l’entreprise', '🧱 B · protège la DMZ de l’IT', '🧱 C · protège l’usine de la DMZ', '🧱 D · protège chaque cellule'],
      },
      body: [
        'La règle : un pare-feu à chaque frontière entre deux zones qui n’ont pas le même niveau de confiance. Ce qui compte est que chaque passage soit filtré, pas le nombre de boîtiers. Sur un petit site, un seul pare-feu à trois pattes peut tenir les positions B et C ; sur un site critique, deux équipements distincts évitent qu’une seule faille ouvre tout.',
        'S’il faut choisir un ordre, commencez par C, entre la DMZ et l’OT : c’est la dernière barrière avant l’usine. Puis B, entre l’IT et la DMZ. Ensuite D, devant les cellules les plus critiques : sans lui, un poste de supervision infecté atteint tous les automates. Le système instrumenté de sécurité (SIS) mérite sa propre frontière.',
        'Où ne pas en mettre : dans l’échange temps réel entre un automate et ses entrées/sorties, où la latence et une panne du boîtier arrêteraient la machine. En position D, préférez un modèle industriel, rail DIN et température étendue, souvent en mode transparent pour ne pas changer les adresses IP. Commencez en mode apprentissage, puis bloquez pendant un arrêt planifié.',
        'Avant de valider le schéma, cherchez les passages sans pare-feu : machine à deux cartes réseau, routeur 4G, Wi-Fi, liaison entre automates de deux cellules, portable de maintenance. Une frontière contournée ne protège rien. Prévoyez enfin l’administration des pare-feux par un réseau dédié, jamais depuis la bureautique.',
      ],
      keyPoints: [
        'Un pare-feu à chaque changement de niveau de confiance : IT/DMZ, DMZ/OT, supervision/cellules.',
        'Priorité à la frontière DMZ/OT, dernière barrière avant l’usine.',
        'Une seule machine à deux cartes réseau suffit à contourner tous les pare-feux.',
        'En cellule : boîtier industriel, apprentissage d’abord, blocage lors d’un arrêt planifié.',
      ],
    },
    {
      id: 'dmz-services',
      title: 'Quel relais pour quel besoin ?',
      duration: '11 min',
      body: [
        'Données de production : l’historien OT pousse ses mesures vers un réplica en DMZ, et les outils IT lisent ce réplica. Mises à jour : un relais (WSUS, serveur antivirus) en DMZ récupère les fichiers côté IT, et les postes OT viennent les chercher, après validation. Fichiers : un sas en DMZ analyse chaque dépôt avant qu’il soit repris de l’autre côté.',
        'Accès distant : le prestataire arrive par VPN avec MFA sur un bastion en DMZ, qui ouvre ensuite une session enregistrée vers la seule machine prévue. C’est l’exception assumée à la règle « la DMZ n’initie rien vers l’OT » : elle est limitée à une source, une cible, un protocole et une durée.',
        'Deux services méritent une attention particulière. L’annuaire : ne pas étendre le domaine Active Directory de l’entreprise dans l’usine, car un compte administrateur volé côté IT ouvrirait l’OT ; préférer un domaine distinct sans relation d’approbation. L’heure : l’OT a sa propre source ou un relais NTP en DMZ, sinon les journaux deviennent inexploitables.',
        'Ce qui n’a pas sa place en DMZ : un serveur SCADA, un poste d’ingénierie, un poste d’utilisateur, ou la seule copie d’une donnée. Tout ce qui s’y trouve doit pouvoir être perdu et reconstruit.',
      ],
      keyPoints: [
        'Historien : l’OT pousse vers un réplica, l’IT lit le réplica.',
        'Mises à jour et fichiers : un relais en DMZ, que l’OT vient consulter.',
        'Pas de domaine Active Directory commun entre l’entreprise et l’usine.',
        'Un serveur de DMZ doit pouvoir être perdu et reconstruit sans arrêter l’usine.',
      ],
    },
    {
      id: 'dmz-opcua',
      title: 'Cas concret : un serveur OPC UA en DMZ',
      duration: '13 min',
      diagram: {
        caption: 'Montage à deux serveurs. Deux liaisons distinctes : le MES ne connaît que le serveur de la DMZ.',
        layers: [
          { title: 'IT', detail: 'MES, client OPC UA', tone: 'blue' },
          { title: 'DMZ', detail: 'Serveur OPC UA agrégateur, lecture seule', tone: 'amber' },
          { title: 'OT', detail: 'Serveur OPC UA de l’usine, relié aux automates', tone: 'accent' },
        ],
        links: ['🧱 ▼ TCP 4840, ouvert par le MES', '🧱 ▲ TCP 4840, ouvert par l’usine (Reverse Connect)'],
      },
      body: [
        'Il y a bien un serveur OPC UA dans la DMZ : c’est celui que l’IT utilise. La vraie question est de savoir s’il est seul. Montage à deux serveurs, à privilégier : un serveur dans l’OT parle aux automates, et celui de la DMZ, dit agrégateur, est son client et ne republie que les variables utiles, en lecture seule.',
        'Montage à un seul serveur, placé en DMZ : il existe, car il est plus simple et demande une seule licence. Son défaut : ce serveur interroge lui-même les automates, il faut donc ouvrir de la DMZ vers les cellules. Avec Modbus ou S7comm, sans authentification forte, sa compromission expose directement les automates. Le risque baisse si les automates ont leur propre serveur OPC UA sécurisé. Si vous choisissez ce montage : règles limitées à chaque automate, lecture seule imposée côté automate quand c’est possible, et décision écrite dans l’analyse de risque.',
        'En OPC UA classique, le client ouvre la connexion : l’agrégateur devrait donc se connecter vers l’usine, avec un port entrant côté OT. La norme propose une solution, Reverse Connect : le serveur de l’usine ouvre lui-même la connexion TCP et envoie un message ReverseHello, puis le client établit le canal sécurisé dessus. Le pare-feu ne voit qu’une connexion sortante de l’OT.',
        'Tous les produits ne gèrent pas Reverse Connect : vérifiez les deux côtés. Autres solutions : une passerelle dans l’OT qui publie vers un broker en DMZ (OPC UA PubSub ou MQTT), ou, à défaut, une règle DMZ vers OT limitée à une source, une destination et un port, documentée comme exception.',
        'Le pare-feu ne remplace pas la sécurité d’OPC UA. En Sign and Encrypt, il ne voit pas si une requête lit ou écrit. Ce sont les serveurs qui décident : certificats approuvés un par un, compte différent sur chaque liaison, droits en lecture seule. Le serveur de l’usine n’approuve que l’agrégateur, jamais le MES. L’atelier « Un serveur OPC UA en DMZ » fait construire cette architecture.',
      ],
      keyPoints: [
        'Un serveur OPC UA est bien en DMZ ; idéalement, un second reste en OT et parle seul aux automates.',
        'Reverse Connect : le serveur OT ouvre la connexion, sans port entrant côté usine.',
        'Un pare-feu ne distingue pas lecture et écriture dans un échange OPC UA chiffré.',
        'Deux liaisons, deux jeux de certificats et de comptes.',
      ],
    },
    {
      id: 'dmz-regles',
      title: 'Écrire les règles de pare-feu',
      duration: '11 min',
      body: [
        'On commence par une matrice des flux, pas par le pare-feu. Une ligne par besoin : source, destination, port, sens d’ouverture, raison, responsable, date de revue. Exemple : « historien OT vers réplica DMZ, TCP 1433, ouvert par l’OT, reporting de production, responsable exploitation ». Un flux sans raison ni responsable n’est pas ouvert.',
        'Le sens d’ouverture compte plus que le sens des données. Un réplica peut recevoir des mesures par une connexion ouverte depuis l’OT : aucun port n’est alors exposé côté usine. Règle générale : l’OT initie vers la DMZ, l’IT initie vers la DMZ, et la DMZ n’initie vers l’OT que depuis le bastion.',
        'Terminez par un refus général journalisé, dans les deux sens. Bannissez les règles « any », les plages de ports trop larges et les protocoles industriels à travers la DMZ : Modbus, S7comm ou EtherNet/IP n’ont rien à faire entre l’usine et l’IT. Si un même port est ouvert des deux côtés vers le même serveur, vérifiez qu’il s’agit bien d’un relais et non d’un simple passage.',
        'Pensez aussi à la sortie. L’OT et la DMZ n’ont pas d’accès libre à Internet : un serveur de mise à jour joint quelques adresses précises, le reste est bloqué. C’est souvent ce blocage qui empêche un maliciel de contacter son serveur de commande, et le journal de refus qui le révèle.',
      ],
      keyPoints: [
        'Matrice des flux d’abord : source, destination, port, sens, raison, responsable, revue.',
        'Le sens d’ouverture de la connexion importe plus que le sens des données.',
        'Refus général journalisé, aucun « any », aucun protocole automate à travers la DMZ.',
        'Filtrer aussi la sortie vers Internet.',
      ],
    },
    {
      id: 'dmz-pieges',
      title: 'Les pièges et le test de la coupure',
      duration: '10 min',
      body: [
        'Le contournement le plus fréquent est la machine à deux cartes réseau : un serveur de rapports branché à la fois sur l’IT et sur l’OT annule toute la DMZ. Viennent ensuite le routeur 4G d’un prestataire, le portable de maintenance qui passe d’un réseau à l’autre et la règle « temporaire » vieille de trois ans. Un audit commence par ces quatre recherches.',
        'Autre piège : la DMZ fourre-tout. Quand tous les serveurs partagent le même sous-réseau, celui qui tombe attaque ses voisins. On isole donc les services entre eux, surtout le bastion, et l’administration passe par un réseau dédié avec des comptes distincts de ceux de l’IT.',
        'Le meilleur contrôle est le test de la coupure : pendant un arrêt planifié, on débranche le lien entre IT et DMZ, puis entre DMZ et OT. L’usine doit continuer à produire. Si une ligne s’arrête, vous avez trouvé une dépendance cachée : licence vérifiée en ligne, résolution de noms, recettes lues dans l’ERP. Mieux vaut l’apprendre ce jour-là que pendant un rançongiciel.',
        'Une DMZ se maintient : correctifs rapides, car c’est la zone la plus exposée ; journaux envoyés hors de la zone ; revue des règles au moins une fois par an ; procédure d’isolement écrite, avec la personne autorisée à décider et l’ordre des câbles ou des règles à couper.',
      ],
      keyPoints: [
        'Une machine à deux cartes réseau entre IT et OT annule la DMZ.',
        'Isoler les services de la DMZ les uns des autres, en priorité le bastion.',
        'Test de la coupure : l’usine doit produire sans l’IT ni la DMZ.',
        'La DMZ se corrige en premier et ses règles se relisent chaque année.',
      ],
    },
  ],
};
