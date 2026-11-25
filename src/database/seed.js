const bcrypt = require('bcryptjs');
const dbHelper = require('./db');

function seedDatabase() {
  console.log('🌱 Initialisation des données de démonstration TechTrack...');

  // Réinitialiser les données existantes pour un jeu d'essai propre
  dbHelper.exec(`
    DELETE FROM audit_logs;
    DELETE FROM ticket_comments;
    DELETE FROM tickets;
    DELETE FROM assets;
    DELETE FROM users;
  `);

  // 1. Utilisateurs
  const passwordAdmin = bcrypt.hashSync('admin123', 10);
  const passwordTech = bcrypt.hashSync('tech123', 10);
  const passwordUser = bcrypt.hashSync('user123', 10);

  const insertUser = `
    INSERT INTO users (id, username, email, password, name, role, department, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `;

  dbHelper.run(insertUser, [1, 'admin', 'sophie.laurent@techtrack.local', passwordAdmin, 'Sophie Laurent', 'admin', 'Direction des Systèmes d’Information (DSI)']);
  dbHelper.run(insertUser, [2, 'tech', 'marc.dupont@techtrack.local', passwordTech, 'Marc Dupont', 'tech', 'Support Informatique & Réseau']);
  dbHelper.run(insertUser, [3, 'user', 'lucas.moreau@techtrack.local', passwordUser, 'Lucas Moreau', 'user', 'Service Comptabilité & Finance']);
  dbHelper.run(insertUser, [4, 'cbernard', 'camille.bernard@techtrack.local', passwordUser, 'Camille Bernard', 'user', 'Ressources Humaines']);
  dbHelper.run(insertUser, [5, 'tpetit', 'thomas.petit@techtrack.local', passwordUser, 'Thomas Petit', 'user', 'Logistique & Achats']);

  // 2. Parc Informatique (Assets)
  const insertAsset = `
    INSERT INTO assets (id, asset_tag, name, category, serial_number, ip_address, location, purchase_date, warranty_end, status, assigned_to, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  dbHelper.run(insertAsset, [1, 'AST-NB-001', 'Dell Latitude 5530 (Intel i7, 16GB)', 'PC_PORTABLE', 'SN-DEL-98421', '192.168.1.101', 'Bureau 201 - Comptabilité', '2025-02-15', '2028-02-15', 'ATTRIBUE', 3, 'Poste principal comptabilité']);
  dbHelper.run(insertAsset, [2, 'AST-NB-002', 'Lenovo ThinkPad T14 Gen 4', 'PC_PORTABLE', 'SN-LEN-45120', '192.168.1.102', 'Bureau 104 - RH', '2025-06-10', '2028-06-10', 'ATTRIBUE', 4, 'Équipement nomade RH']);
  dbHelper.run(insertAsset, [3, 'AST-PC-001', 'HP ProDesk 400 G7 SFF', 'PC_FIXE', 'SN-HP-87612', '192.168.1.103', 'Accueil / Réception', '2024-09-01', '2027-09-01', 'ATTRIBUE', 5, 'Poste standard avec double écran']);
  dbHelper.run(insertAsset, [4, 'AST-SRV-001', 'Dell PowerEdge R750 (VMware ESXi)', 'SERVEUR', 'SN-DEL-SRV-01', '192.168.1.10', 'Salle Serveurs (Baie A)', '2024-01-20', '2029-01-20', 'ATTRIBUE', 1, 'Hôte principal des machines virtuelles']);
  dbHelper.run(insertAsset, [5, 'AST-SRV-002', 'Synology DiskStation DS923+ (NAS)', 'SERVEUR', 'SN-SYN-92301', '192.168.1.15', 'Salle Serveurs (Baie B)', '2024-03-12', '2027-03-12', 'ATTRIBUE', 1, 'Sauvegardes automatiques quotidiennes']);
  dbHelper.run(insertAsset, [6, 'AST-PRN-001', 'HP LaserJet Pro M404dn Réseau', 'IMPRIMANTE', 'SN-PRN-10023', '192.168.1.50', 'Couloir Étage 1', '2024-11-05', '2026-11-05', 'ATTRIBUE', 2, 'Imprimante partagée services administratifs']);
  dbHelper.run(insertAsset, [7, 'AST-SW-001', 'Cisco Catalyst 2960-X (48 Ports PoE)', 'RESEAU', 'SN-CSCO-2960', '192.168.1.2', 'Baie Brassage RDC', '2023-10-15', '2028-10-15', 'ATTRIBUE', 1, 'Switch cœur de réseau d’étage']);
  dbHelper.run(insertAsset, [8, 'AST-SCR-001', 'Dell UltraSharp U2722D 27" 2K', 'ECRAN', 'SN-DEL-U27-01', null, 'Stock Informatique', '2025-01-10', '2028-01-10', 'DISPONIBLE', null, 'Écran de rechange en stock']);
  dbHelper.run(insertAsset, [9, 'AST-NB-003', 'Apple MacBook Pro 14" M3', 'PC_PORTABLE', 'SN-APL-MBP-99', '192.168.1.109', 'Atelier Support', '2025-05-18', '2027-05-18', 'MAINTENANCE', null, 'En réparation : remplacement connecteur USB-C']);

  // 3. Tickets HelpDesk
  const insertTicket = `
    INSERT INTO tickets (id, ticket_number, title, description, category, priority, status, created_by, assigned_to, asset_id, resolution_notes, resolved_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))
  `;

  dbHelper.run(insertTicket, [
    1,
    'TCK-2026-001',
    'Écran bleu récurrent (BSOD) au démarrage',
    'Depuis ce matin, mon PC portable plante avec un écran bleu (SYSTEM_SERVICE_EXCEPTION) après 5 minutes d’utilisation du logiciel comptable.',
    'MATERIEL',
    'CRITIQUE',
    'EN_COURS',
    3, // Lucas Moreau
    2, // Assigné à Marc Dupont (Tech)
    1, // AST-NB-001
    null,
    null,
    '-2 days',
    '-1 hours'
  ]);

  dbHelper.run(insertTicket, [
    2,
    'TCK-2026-002',
    'Demande d’accès au dossier partagé \\\\SRV-DATA\\RH',
    'Bonjour, suite à ma prise de fonction sur les dossiers de recrutement, j’ai besoin des droits d’écriture sur le répertoire partagé RH.',
    'ACCES',
    'MOYENNE',
    'NOUVEAU',
    4, // Camille Bernard
    null,
    null,
    null,
    null,
    '-1 days',
    '-1 days'
  ]);

  dbHelper.run(insertTicket, [
    3,
    'TCK-2026-003',
    'Bourrage papier récurrent sur imprimante étage 1',
    'Le bac 2 signale un bourrage papier systématique même lorsqu’aucune feuille n’est coincée visiblement. Plusieurs impressions sont en attente.',
    'MATERIEL',
    'HAUTE',
    'EN_ATTENTE',
    5, // Thomas Petit
    2, // Marc Dupont
    6, // AST-PRN-001
    null,
    null,
    '-3 days',
    '-30 minutes'
  ]);

  dbHelper.run(insertTicket, [
    4,
    'TCK-2026-004',
    'Alerte licence antivirus expirant dans 7 jours',
    'Le client antivirus affiche un pop-up jaune indiquant que la licence de flotte d’entreprise expire sous peu.',
    'LOGICIEL',
    'BASSE',
    'RESOLU',
    3, // Lucas Moreau
    2, // Marc Dupont
    1, // AST-NB-001
    'Renouvellement de la clé de licence de groupe effectué via la console d’administration centrale.',
    '2026-11-25 16:30:00',
    '-5 days',
    '-1 days'
  ]);

  dbHelper.run(insertTicket, [
    5,
    'TCK-2026-005',
    'Déconnexions réseau WiFi intempestives bureau 201',
    'Perte de connexion réseau par intermittence lors des visioconférences. Le ping vers la passerelle dépasse parfois 800ms.',
    'RESEAU',
    'HAUTE',
    'CLOTURE',
    3, // Lucas Moreau
    1, // Sophie Laurent (Admin)
    7, // AST-SW-001
    'Redémarrage de la borne Wifi Unifi et mise à jour du firmware 6.5.62. Test de stabilité validé.',
    '2026-11-24 11:15:00',
    '-7 days',
    '-2 days'
  ]);

  dbHelper.run(insertTicket, [
    6,
    'TCK-2026-006',
    'Ralentissement global suite à la mise à jour Windows',
    'L’ouverture des fichiers volumineux sous Excel prend plus de 2 minutes. Utilisation disque mesurée à 100% dans le gestionnaire des tâches.',
    'LOGICIEL',
    'MOYENNE',
    'NOUVEAU',
    4, // Camille Bernard
    null,
    2, // AST-NB-002
    null,
    null,
    '-4 hours',
    '-4 hours'
  ]);

  // 4. Commentaires sur les tickets
  const insertComment = `
    INSERT INTO ticket_comments (ticket_id, user_id, content, is_internal, created_at)
    VALUES (?, ?, ?, ?, datetime('now', ?))
  `;

  dbHelper.run(insertComment, [1, 2, 'Diagnostic en cours : vérification des fichiers dump de crash mémoire (minidump Windows).', 1, '-1 days']);
  dbHelper.run(insertComment, [1, 2, 'Bonjour Lucas, j’ai identifié un conflit entre le pilote graphique et l’accélération matérielle. Je prépare un correctif de pilote.', 0, '-4 hours']);
  dbHelper.run(insertComment, [1, 3, 'Merci Marc, j’attends votre passage pour appliquer la mise à jour.', 0, '-2 hours']);
  dbHelper.run(insertComment, [3, 2, 'Commande du kit de galets d’entraînement (rollers) passée auprès du fournisseur. En attente de livraison.', 1, '-30 minutes']);

  // 5. Journal d'audit (Audit Trail)
  const insertLog = `
    INSERT INTO audit_logs (user_id, action, target_type, target_id, details, created_at)
    VALUES (?, ?, ?, ?, ?, datetime('now', ?))
  `;

  dbHelper.run(insertLog, [1, 'SYSTEM_INIT', 'SYSTEM', 0, 'Initialisation du socle de données TechTrack', '-7 days']);
  dbHelper.run(insertLog, [3, 'TICKET_CREATE', 'TICKET', 1, 'Création du ticket TCK-2026-001 par Lucas Moreau', '-2 days']);
  dbHelper.run(insertLog, [2, 'TICKET_ASSIGN', 'TICKET', 1, 'Ticket TCK-2026-001 pris en charge par Marc Dupont', '-1 days']);
  dbHelper.run(insertLog, [2, 'STATUS_CHANGE', 'TICKET', 1, 'Statut modifié en EN_COURS', '-1 days']);
  dbHelper.run(insertLog, [4, 'TICKET_CREATE', 'TICKET', 2, 'Création du ticket TCK-2026-002 par Camille Bernard', '-1 days']);
  dbHelper.run(insertLog, [2, 'STATUS_CHANGE', 'TICKET', 4, 'Ticket TCK-2026-004 marqué comme RESOLU', '-1 days']);

  console.log('✅ Base de données initialisée avec succès avec des données réalistes !');
}

// Exécuter si appelé directement
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
