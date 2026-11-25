const Ticket = require('../models/Ticket');
const Asset = require('../models/Asset');
const Log = require('../models/Log');

class DashboardController {
  static getDashboardData(req, res) {
    try {
      const currentUser = req.session.user;
      const ticketStats = Ticket.getStats(currentUser);
      const assetStats = Asset.getStats();
      const recentTickets = Ticket.getRecent(6, currentUser);
      const recentLogs = (currentUser.role === 'admin' || currentUser.role === 'tech') ? Log.getRecent(8) : [];

      return res.json({
        success: true,
        user: currentUser,
        kpis: {
          totalTickets: ticketStats.total,
          openTickets: ticketStats.openCount,
          resolvedTickets: ticketStats.resolvedCount,
          resolutionRate: ticketStats.resolutionRate,
          totalAssets: assetStats.total
        },
        charts: {
          ticketsByStatus: ticketStats.byStatus,
          ticketsByPriority: ticketStats.byPriority,
          ticketsByCategory: ticketStats.byCategory,
          assetsByCategory: assetStats.byCategory,
          assetsByStatus: assetStats.byStatus
        },
        recentTickets,
        recentLogs
      });
    } catch (err) {
      console.error('Erreur getDashboardData:', err);
      return res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = DashboardController;
