const dbHelper = require('../database/db');

class Comment {
  static getByTicketId(ticketId, includeInternal = false) {
    let sql = `
      SELECT 
        c.*,
        u.name AS author_name,
        u.role AS author_role
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.ticket_id = ?
    `;
    const params = [ticketId];

    if (!includeInternal) {
      sql += ' AND c.is_internal = 0';
    }

    sql += ' ORDER BY c.created_at ASC';
    return dbHelper.query(sql, params);
  }

  static create({ ticket_id, user_id, content, is_internal = 0 }) {
    const sql = `
      INSERT INTO ticket_comments (ticket_id, user_id, content, is_internal)
      VALUES (?, ?, ?, ?)
    `;
    const result = dbHelper.run(sql, [
      Number(ticket_id),
      Number(user_id),
      content.trim(),
      is_internal ? 1 : 0
    ]);
    return dbHelper.get(`
      SELECT c.*, u.name AS author_name, u.role AS author_role
      FROM ticket_comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [Number(result.lastInsertRowid)]);
  }
}

module.exports = Comment;
