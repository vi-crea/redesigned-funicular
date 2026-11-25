const dbHelper = require('../database/db');

class Log {
  static record(userId, action, targetType, targetId, details) {
    try {
      dbHelper.run(
        'INSERT INTO audit_logs (user_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)',
        [userId ? Number(userId) : null, action, targetType, targetId ? Number(targetId) : null, details]
      );
    } catch (err) {
      console.error('Erreur journalisation audit:', err.message);
    }
  }

  static getRecent(limit = 15) {
    const sql = `
      SELECT 
        l.*,
        u.name AS user_name,
        u.role AS user_role
      FROM audit_logs l
      LEFT JOIN users u ON l.user_id = u.id
      ORDER BY l.id DESC
      LIMIT ?
    `;
    return dbHelper.query(sql, [limit]);
  }
}

module.exports = Log;
