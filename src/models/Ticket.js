const dbHelper = require('../database/db');

class Ticket {
  static getAll({ status, priority, category, search, onlyMine = false } = {}, currentUser = null) {
    let sql = `
      SELECT 
        t.*,
        u.name AS creator_name,
        u.email AS creator_email,
        u.department AS creator_department,
        tech.name AS assigned_to_name,
        a.asset_tag,
        a.name AS asset_name
      FROM tickets t
      JOIN users u ON t.created_by = u.id
      LEFT JOIN users tech ON t.assigned_to = tech.id
      LEFT JOIN assets a ON t.asset_id = a.id
      WHERE 1=1
    `;
    const params = [];

    // Si l'utilisateur est un simple employé ou a demandé "Mes tickets"
    if (currentUser && (currentUser.role === 'user' || onlyMine)) {
      sql += ' AND t.created_by = ?';
      params.push(currentUser.id);
    }

    if (status) {
      sql += ' AND t.status = ?';
      params.push(status);
    }

    if (priority) {
      sql += ' AND t.priority = ?';
      params.push(priority);
    }

    if (category) {
      sql += ' AND t.category = ?';
      params.push(category);
    }

    if (search) {
      sql += ' AND (t.ticket_number LIKE ? OR t.title LIKE ? OR t.description LIKE ? OR u.name LIKE ? OR a.asset_tag LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term, term);
    }

    sql += ' ORDER BY CASE t.priority WHEN "CRITIQUE" THEN 1 WHEN "HAUTE" THEN 2 WHEN "MOYENNE" THEN 3 ELSE 4 END ASC, t.id DESC';
    return dbHelper.query(sql, params);
  }

  static getById(id) {
    const sql = `
      SELECT 
        t.*,
        u.name AS creator_name,
        u.email AS creator_email,
        u.department AS creator_department,
        tech.name AS assigned_to_name,
        tech.email AS assigned_to_email,
        a.asset_tag,
        a.name AS asset_name,
        a.category AS asset_category,
        a.location AS asset_location
      FROM tickets t
      JOIN users u ON t.created_by = u.id
      LEFT JOIN users tech ON t.assigned_to = tech.id
      LEFT JOIN assets a ON t.asset_id = a.id
      WHERE t.id = ?
    `;
    return dbHelper.get(sql, [id]);
  }

  static getNextTicketNumber() {
    const last = dbHelper.get('SELECT id FROM tickets ORDER BY id DESC LIMIT 1');
    const nextId = (last ? last.id : 0) + 1;
    const year = new Date().getFullYear();
    return `TCK-${year}-${String(nextId).padStart(3, '0')}`;
  }

  static create({ title, description, category, priority = 'MOYENNE', created_by, asset_id = null }) {
    const ticketNumber = this.getNextTicketNumber();
    const sql = `
      INSERT INTO tickets (ticket_number, title, description, category, priority, status, created_by, asset_id)
      VALUES (?, ?, ?, ?, ?, 'NOUVEAU', ?, ?)
    `;
    const result = dbHelper.run(sql, [
      ticketNumber,
      title.trim(),
      description.trim(),
      category,
      priority,
      Number(created_by),
      asset_id ? Number(asset_id) : null
    ]);
    return this.getById(Number(result.lastInsertRowid));
  }

  static updateStatus(id, status, resolutionNotes = null, assignedTo = undefined) {
    let sql = 'UPDATE tickets SET status = ?, updated_at = datetime("now", "localtime")';
    const params = [status];

    if (resolutionNotes !== null) {
      sql += ', resolution_notes = ?';
      params.push(resolutionNotes ? resolutionNotes.trim() : null);
    }

    if (status === 'RESOLU' || status === 'CLOTURE') {
      sql += ', resolved_at = datetime("now", "localtime")';
    }

    if (assignedTo !== undefined) {
      sql += ', assigned_to = ?';
      params.push(assignedTo ? Number(assignedTo) : null);
    }

    sql += ' WHERE id = ?';
    params.push(id);

    dbHelper.run(sql, params);
    return this.getById(id);
  }

  static assign(id, techId) {
    const sql = `
      UPDATE tickets SET 
        assigned_to = ?,
        status = CASE WHEN status = 'NOUVEAU' THEN 'EN_COURS' ELSE status END,
        updated_at = datetime("now", "localtime")
      WHERE id = ?
    `;
    dbHelper.run(sql, [techId ? Number(techId) : null, id]);
    return this.getById(id);
  }

  static update(id, { title, description, category, priority, asset_id }) {
    const sql = `
      UPDATE tickets SET
        title = ?,
        description = ?,
        category = ?,
        priority = ?,
        asset_id = ?,
        updated_at = datetime("now", "localtime")
      WHERE id = ?
    `;
    dbHelper.run(sql, [
      title.trim(),
      description.trim(),
      category,
      priority,
      asset_id ? Number(asset_id) : null,
      id
    ]);
    return this.getById(id);
  }

  static delete(id) {
    return dbHelper.run('DELETE FROM tickets WHERE id = ?', [id]);
  }

  static getStats(currentUser = null) {
    let whereClause = '';
    const params = [];
    if (currentUser && currentUser.role === 'user') {
      whereClause = ' WHERE created_by = ?';
      params.push(currentUser.id);
    }

    const total = dbHelper.get(`SELECT COUNT(*) as count FROM tickets ${whereClause}`, params).count;
    const byStatus = dbHelper.query(
      `SELECT status, COUNT(*) as count FROM tickets ${whereClause} GROUP BY status`,
      params
    );
    const byPriority = dbHelper.query(
      `SELECT priority, COUNT(*) as count FROM tickets ${whereClause} GROUP BY priority`,
      params
    );
    const byCategory = dbHelper.query(
      `SELECT category, COUNT(*) as count FROM tickets ${whereClause} GROUP BY category`,
      params
    );

    // Calculs de synthèse
    const statusMap = {};
    byStatus.forEach(item => { statusMap[item.status] = item.count; });

    const openCount = (statusMap['NOUVEAU'] || 0) + (statusMap['EN_COURS'] || 0) + (statusMap['EN_ATTENTE'] || 0);
    const resolvedCount = (statusMap['RESOLU'] || 0) + (statusMap['CLOTURE'] || 0);
    const resolutionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

    return {
      total,
      openCount,
      resolvedCount,
      resolutionRate,
      byStatus,
      byPriority,
      byCategory
    };
  }

  static getRecent(limit = 5, currentUser = null) {
    let sql = `
      SELECT 
        t.*,
        u.name AS creator_name,
        tech.name AS assigned_to_name
      FROM tickets t
      JOIN users u ON t.created_by = u.id
      LEFT JOIN users tech ON t.assigned_to = tech.id
    `;
    const params = [];
    if (currentUser && currentUser.role === 'user') {
      sql += ' WHERE t.created_by = ?';
      params.push(currentUser.id);
    }
    sql += ' ORDER BY t.id DESC LIMIT ?';
    params.push(limit);
    return dbHelper.query(sql, params);
  }
}

module.exports = Ticket;
