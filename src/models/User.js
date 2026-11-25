const bcrypt = require('bcryptjs');
const dbHelper = require('../database/db');

class User {
  static findById(id) {
    return dbHelper.get('SELECT id, username, email, name, role, department, active, created_at FROM users WHERE id = ?', [id]);
  }

  static findByUsername(username) {
    return dbHelper.get('SELECT * FROM users WHERE username = ? COLLATE NOCASE', [username]);
  }

  static findByEmail(email) {
    return dbHelper.get('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [email]);
  }

  static getAll() {
    return dbHelper.query('SELECT id, username, email, name, role, department, active, created_at FROM users ORDER BY id ASC');
  }

  static getTechnicians() {
    return dbHelper.query("SELECT id, name, email, role FROM users WHERE role IN ('tech', 'admin') AND active = 1 ORDER BY name ASC");
  }

  static create({ username, email, password, name, role = 'user', department = 'Général' }) {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const result = dbHelper.run(
      'INSERT INTO users (username, email, password, name, role, department, active) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [username.trim().toLowerCase(), email.trim().toLowerCase(), hashedPassword, name.trim(), role, department.trim()]
    );
    return this.findById(Number(result.lastInsertRowid));
  }

  static update(id, { name, role, department, active }) {
    dbHelper.run(
      'UPDATE users SET name = ?, role = ?, department = ?, active = ? WHERE id = ?',
      [name, role, department, active ? 1 : 0, id]
    );
    return this.findById(id);
  }

  static verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compareSync(plainPassword, hashedPassword);
  }
}

module.exports = User;
