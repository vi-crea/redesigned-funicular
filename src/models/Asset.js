const dbHelper = require('../database/db');

class Asset {
  static getAll({ status, category, search } = {}) {
    let sql = `
      SELECT 
        a.*,
        u.name AS assigned_to_name,
        u.department AS assigned_to_dept,
        (SELECT COUNT(*) FROM tickets t WHERE t.asset_id = a.id) AS ticket_count
      FROM assets a
      LEFT JOIN users u ON a.assigned_to = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND a.status = ?';
      params.push(status);
    }

    if (category) {
      sql += ' AND a.category = ?';
      params.push(category);
    }

    if (search) {
      sql += ' AND (a.asset_tag LIKE ? OR a.name LIKE ? OR a.serial_number LIKE ? OR a.location LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY a.id DESC';
    return dbHelper.query(sql, params);
  }

  static getById(id) {
    const sql = `
      SELECT 
        a.*,
        u.name AS assigned_to_name,
        u.email AS assigned_to_email,
        u.department AS assigned_to_dept
      FROM assets a
      LEFT JOIN users u ON a.assigned_to = u.id
      WHERE a.id = ?
    `;
    return dbHelper.get(sql, [id]);
  }

  static getByTag(tag) {
    return dbHelper.get('SELECT * FROM assets WHERE asset_tag = ?', [tag]);
  }

  static create({ asset_tag, name, category, serial_number, ip_address, location, purchase_date, warranty_end, status = 'DISPONIBLE', assigned_to = null, notes = null }) {
    const sql = `
      INSERT INTO assets (asset_tag, name, category, serial_number, ip_address, location, purchase_date, warranty_end, status, assigned_to, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = dbHelper.run(sql, [
      asset_tag.trim().toUpperCase(),
      name.trim(),
      category,
      serial_number ? serial_number.trim() : null,
      ip_address ? ip_address.trim() : null,
      location ? location.trim() : 'Siège Social',
      purchase_date || null,
      warranty_end || null,
      status,
      assigned_to ? Number(assigned_to) : null,
      notes ? notes.trim() : null
    ]);
    return this.getById(Number(result.lastInsertRowid));
  }

  static update(id, { name, category, serial_number, ip_address, location, purchase_date, warranty_end, status, assigned_to, notes }) {
    const sql = `
      UPDATE assets SET
        name = ?,
        category = ?,
        serial_number = ?,
        ip_address = ?,
        location = ?,
        purchase_date = ?,
        warranty_end = ?,
        status = ?,
        assigned_to = ?,
        notes = ?
      WHERE id = ?
    `;
    dbHelper.run(sql, [
      name.trim(),
      category,
      serial_number ? serial_number.trim() : null,
      ip_address ? ip_address.trim() : null,
      location ? location.trim() : 'Siège Social',
      purchase_date || null,
      warranty_end || null,
      status,
      assigned_to ? Number(assigned_to) : null,
      notes ? notes.trim() : null,
      id
    ]);
    return this.getById(id);
  }

  static delete(id) {
    return dbHelper.run('DELETE FROM assets WHERE id = ?', [id]);
  }

  static getLinkedTickets(assetId) {
    const sql = `
      SELECT 
        t.*,
        u.name AS creator_name,
        tech.name AS tech_name
      FROM tickets t
      LEFT JOIN users u ON t.created_by = u.id
      LEFT JOIN users tech ON t.assigned_to = tech.id
      WHERE t.asset_id = ?
      ORDER BY t.created_at DESC
    `;
    return dbHelper.query(sql, [assetId]);
  }

  static getStats() {
    const total = dbHelper.get('SELECT COUNT(*) as count FROM assets').count;
    const byStatus = dbHelper.query('SELECT status, COUNT(*) as count FROM assets GROUP BY status');
    const byCategory = dbHelper.query('SELECT category, COUNT(*) as count FROM assets GROUP BY category');
    return { total, byStatus, byCategory };
  }
}

module.exports = Asset;
