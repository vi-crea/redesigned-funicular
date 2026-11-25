const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const config = require('../config/config');

// S'assurer que le dossier data/ existe
if (!fs.existsSync(config.DB_DIR)) {
  fs.mkdirSync(config.DB_DIR, { recursive: true });
}

// Initialisation de la connexion SQLite
const db = new DatabaseSync(config.DB_PATH);

// Activer les clés étrangères et le mode WAL pour la performance
db.exec('PRAGMA foreign_keys = ON;');

/**
 * Initialise les tables si elles n'existent pas
 */
function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
}

// Exécuter l'initialisation du schéma
initDatabase();

module.exports = {
  db,
  /**
   * Récupère une liste d'enregistrements (SELECT multiple)
   */
  query(sql, params = []) {
    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },

  /**
   * Récupère un seul enregistrement (SELECT unique)
   */
  get(sql, params = []) {
    const stmt = db.prepare(sql);
    const result = stmt.all(...params);
    return result.length > 0 ? result[0] : null;
  },

  /**
   * Exécute une requête d'insertion, mise à jour ou suppression (INSERT/UPDATE/DELETE)
   */
  run(sql, params = []) {
    const stmt = db.prepare(sql);
    return stmt.run(...params);
  },

  /**
   * Exécute du SQL brut (plusieurs instructions)
   */
  exec(sql) {
    return db.exec(sql);
  }
};
