let statusChartInstance = null;
let priorityChartInstance = null;
let categoryChartInstance = null;

function renderDashboardCharts(chartsData) {
  if (typeof Chart === 'undefined') {
    console.warn('Chart.js non disponible');
    return;
  }

  // 1. Graphique Statuts des Tickets (Doughnut)
  const statusCtx = document.getElementById('chartTicketsStatus');
  if (statusCtx) {
    if (statusChartInstance) statusChartInstance.destroy();

    const statusColors = {
      'NOUVEAU': '#3b82f6',
      'EN_COURS': '#f59e0b',
      'EN_ATTENTE': '#8b5cf6',
      'RESOLU': '#10b981',
      'CLOTURE': '#64748b'
    };

    const statusLabels = chartsData.ticketsByStatus.map(s => s.status);
    const statusCounts = chartsData.ticketsByStatus.map(s => s.count);
    const bgColors = statusLabels.map(s => statusColors[s] || '#cbd5e1');

    statusChartInstance = new Chart(statusCtx, {
      type: 'doughnut',
      data: {
        labels: statusLabels,
        datasets: [{
          data: statusCounts,
          backgroundColor: bgColors,
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
        },
        cutout: '68%'
      }
    });
  }

  // 2. Graphique Priorités (Barres horizontales ou verticales)
  const priorityCtx = document.getElementById('chartTicketsPriority');
  if (priorityCtx) {
    if (priorityChartInstance) priorityChartInstance.destroy();

    const prioColors = {
      'BASSE': '#10b981',
      'MOYENNE': '#3b82f6',
      'HAUTE': '#f59e0b',
      'CRITIQUE': '#ef4444'
    };

    const prioLabels = chartsData.ticketsByPriority.map(p => p.priority);
    const prioCounts = chartsData.ticketsByPriority.map(p => p.count);
    const bgColors = prioLabels.map(p => prioColors[p] || '#cbd5e1');

    priorityChartInstance = new Chart(priorityCtx, {
      type: 'bar',
      data: {
        labels: prioLabels,
        datasets: [{
          label: 'Nombre de tickets',
          data: prioCounts,
          backgroundColor: bgColors,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } }
        }
      }
    });
  }

  // 3. Graphique Parc Matériel par Catégorie (Barres)
  const categoryCtx = document.getElementById('chartAssetsCategory');
  if (categoryCtx && chartsData.assetsByCategory) {
    if (categoryChartInstance) categoryChartInstance.destroy();

    const catLabels = chartsData.assetsByCategory.map(c => c.category);
    const catCounts = chartsData.assetsByCategory.map(c => c.count);

    categoryChartInstance = new Chart(categoryCtx, {
      type: 'bar',
      data: {
        labels: catLabels,
        datasets: [{
          label: 'Équipements',
          data: catCounts,
          backgroundColor: '#6366f1',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0 } }
        }
      }
    });
  }
}
