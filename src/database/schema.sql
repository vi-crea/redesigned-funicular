-- Schéma de Base de Données Relational (SQLite 3)
-- Application: TechTrack - HelpDesk & Gestion de Parc Informatique
-- Conforme aux spécifications BTS SIO SLAM

PRAGMA foreign_keys = ON;

-- Table 1: Utilisateurs et Droits (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'tech', 'user')) DEFAULT 'user',
    department TEXT NOT NULL DEFAULT 'Général',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- Table 2: Matériel / Parc Informatique (Assets)
CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_tag TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('PC_PORTABLE', 'PC_FIXE', 'ECRAN', 'SERVEUR', 'IMPRIMANTE', 'RESEAU', 'AUTRE')),
    serial_number TEXT,
    ip_address TEXT,
    location TEXT NOT NULL DEFAULT 'Siège Social',
    purchase_date TEXT,
    warranty_end TEXT,
    status TEXT NOT NULL CHECK(status IN ('DISPONIBLE', 'ATTRIBUE', 'MAINTENANCE', 'REFORME')) DEFAULT 'DISPONIBLE',
    assigned_to INTEGER,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- Table 3: Tickets d'Incidents / Assistance HelpDesk
CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_number TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('MATERIEL', 'LOGICIEL', 'RESEAU', 'ACCES', 'AUTRE')) DEFAULT 'AUTRE',
    priority TEXT NOT NULL CHECK(priority IN ('BASSE', 'MOYENNE', 'HAUTE', 'CRITIQUE')) DEFAULT 'MOYENNE',
    status TEXT NOT NULL CHECK(status IN ('NOUVEAU', 'EN_COURS', 'EN_ATTENTE', 'RESOLU', 'CLOTURE')) DEFAULT 'NOUVEAU',
    created_by INTEGER NOT NULL,
    assigned_to INTEGER,
    asset_id INTEGER,
    resolution_notes TEXT,
    resolved_at TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE SET NULL
);

-- Table 4: Commentaires & Fil de discussion sur les tickets
CREATE TABLE IF NOT EXISTS ticket_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    is_internal INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table 5: Traçabilité & Journal d'Audit Sécurité
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    target_type TEXT,
    target_id INTEGER,
    details TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Index pour optimiser les performances des requêtes
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_created_by ON tickets(created_by);
CREATE INDEX IF NOT EXISTS idx_tickets_assigned_to ON tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_assets_assigned_to ON assets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_comments_ticket_id ON ticket_comments(ticket_id);
