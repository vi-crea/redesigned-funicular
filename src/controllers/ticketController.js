const Ticket = require('../models/Ticket');
const Comment = require('../models/Comment');
const Asset = require('../models/Asset');
const User = require('../models/User');
const Log = require('../models/Log');

class TicketController {
  static list(req, res) {
    try {
      const { status, priority, category, search, onlyMine } = req.query;
      const currentUser = req.session.user;

      const tickets = Ticket.getAll({
        status,
        priority,
        category,
        search,
        onlyMine: onlyMine === 'true'
      }, currentUser);

      return res.json({ success: true, count: tickets.length, tickets });
    } catch (err) {
      console.error('Erreur listTickets:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static getDetail(req, res) {
    try {
      const ticketId = Number(req.params.id);
      const currentUser = req.session.user;
      const ticket = Ticket.getById(ticketId);

      if (!ticket) {
        return res.status(404).json({ success: false, error: 'Ticket introuvable' });
      }

      // Si simple utilisateur, vérifier qu'il est bien le propriétaire
      if (currentUser.role === 'user' && ticket.created_by !== currentUser.id) {
        return res.status(403).json({ success: false, error: 'Accès non autorisé à ce ticket' });
      }

      const isStaff = currentUser.role === 'admin' || currentUser.role === 'tech';
      const comments = Comment.getByTicketId(ticketId, isStaff);
      const technicians = isStaff ? User.getTechnicians() : [];
      const availableAssets = Asset.getAll();

      return res.json({
        success: true,
        ticket,
        comments,
        technicians,
        availableAssets,
        canEditStatus: isStaff,
        canAssign: isStaff
      });
    } catch (err) {
      console.error('Erreur getTicketDetail:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static create(req, res) {
    try {
      const { title, description, category, priority, asset_id } = req.body;
      const currentUser = req.session.user;

      if (!title || !description || !category) {
        return res.status(400).json({ success: false, error: 'Titre, description et catégorie sont obligatoires' });
      }

      const newTicket = Ticket.create({
        title,
        description,
        category,
        priority: priority || 'MOYENNE',
        created_by: currentUser.id,
        asset_id: asset_id || null
      });

      Log.record(
        currentUser.id,
        'TICKET_CREATE',
        'TICKET',
        newTicket.id,
        `Nouveau ticket ${newTicket.ticket_number} créé par ${currentUser.name} : ${newTicket.title}`
      );

      return res.status(201).json({ success: true, ticket: newTicket });
    } catch (err) {
      console.error('Erreur createTicket:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static updateStatus(req, res) {
    try {
      const ticketId = Number(req.params.id);
      const { status, resolution_notes, assigned_to } = req.body;
      const currentUser = req.session.user;

      const ticket = Ticket.getById(ticketId);
      if (!ticket) {
        return res.status(404).json({ success: false, error: 'Ticket introuvable' });
      }

      const isStaff = currentUser.role === 'admin' || currentUser.role === 'tech';
      if (!isStaff && currentUser.id !== ticket.created_by) {
        return res.status(403).json({ success: false, error: 'Droits insuffisants pour changer le statut' });
      }

      const updated = Ticket.updateStatus(ticketId, status, resolution_notes, assigned_to);

      Log.record(
        currentUser.id,
        'TICKET_STATUS_CHANGE',
        'TICKET',
        ticketId,
        `Statut du ticket ${ticket.ticket_number} modifié de ${ticket.status} à ${status} par ${currentUser.name}`
      );

      return res.json({ success: true, ticket: updated });
    } catch (err) {
      console.error('Erreur updateStatus:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static assign(req, res) {
    try {
      const ticketId = Number(req.params.id);
      const { tech_id } = req.body;
      const currentUser = req.session.user;

      const ticket = Ticket.getById(ticketId);
      if (!ticket) {
        return res.status(404).json({ success: false, error: 'Ticket introuvable' });
      }

      const updated = Ticket.assign(ticketId, tech_id);

      Log.record(
        currentUser.id,
        'TICKET_ASSIGN',
        'TICKET',
        ticketId,
        `Ticket ${ticket.ticket_number} assigné à l'agent id ${tech_id || 'non assigné'} par ${currentUser.name}`
      );

      return res.json({ success: true, ticket: updated });
    } catch (err) {
      console.error('Erreur assignTicket:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  static addComment(req, res) {
    try {
      const ticketId = Number(req.params.id);
      const { content, is_internal } = req.body;
      const currentUser = req.session.user;

      if (!content || !content.trim()) {
        return res.status(400).json({ success: false, error: 'Le contenu du message ne peut pas être vide' });
      }

      const ticket = Ticket.getById(ticketId);
      if (!ticket) {
        return res.status(404).json({ success: false, error: 'Ticket introuvable' });
      }

      // Seul un technicien ou admin peut créer une note interne
      const isStaff = currentUser.role === 'admin' || currentUser.role === 'tech';
      const allowInternal = isStaff && Boolean(is_internal);

      const comment = Comment.create({
        ticket_id: ticketId,
        user_id: currentUser.id,
        content,
        is_internal: allowInternal ? 1 : 0
      });

      Log.record(
        currentUser.id,
        'TICKET_COMMENT',
        'TICKET',
        ticketId,
        `Nouveau commentaire sur ${ticket.ticket_number} par ${currentUser.name} (${allowInternal ? 'Note Interne' : 'Public'})`
      );

      return res.status(201).json({ success: true, comment });
    } catch (err) {
      console.error('Erreur addComment:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * Export CSV des tickets conforme Excel (UTF-8 avec BOM)
   */
  static exportCSV(req, res) {
    try {
      const currentUser = req.session.user;
      const tickets = Ticket.getAll({}, currentUser);

      // En-têtes CSV
      const headers = [
        'Numéro',
        'Titre',
        'Catégorie',
        'Priorité',
        'Statut',
        'Demandeur',
        'Département',
        'Technicien Assigné',
        'Matériel Lié',
        'Date Création',
        'Date Résolution'
      ];

      // Conversion des lignes avec échappement des guillemets
      const rows = tickets.map(t => [
        t.ticket_number,
        `"${(t.title || '').replace(/"/g, '""')}"`,
        t.category,
        t.priority,
        t.status,
        `"${(t.creator_name || '').replace(/"/g, '""')}"`,
        `"${(t.creator_department || '').replace(/"/g, '""')}"`,
        `"${(t.assigned_to_name || 'Non assigné').replace(/"/g, '""')}"`,
        `"${(t.asset_tag ? `${t.asset_tag} - ${t.asset_name}` : 'Aucun').replace(/"/g, '""')}"`,
        t.created_at,
        t.resolved_at || 'En cours'
      ].join(';'));

      // BOM UTF-8 (\uFEFF) pour affichage parfait sous Excel FR
      const csvContent = '\uFEFF' + headers.join(';') + '\n' + rows.join('\n');

      const filename = `tickets_export_${new Date().toISOString().slice(0, 10)}.csv`;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send(csvContent);
    } catch (err) {
      console.error('Erreur exportCSV:', err);
      return res.status(500).send('Erreur lors de la génération du fichier CSV');
    }
  }
}

module.exports = TicketController;
