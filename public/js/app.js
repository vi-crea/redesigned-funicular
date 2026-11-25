let state = {
  user: null,
  activeTab: 'dashboard',
  currentTicketId: null,
  currentAssetId: null
};

// --- Notifications Toast ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// --- Formatters Utilitaires ---
function formatDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  } catch {
    return dateStr;
  }
}

function getStatusBadge(status) {
  const labels = {
    'NOUVEAU': 'Nouveau',
    'EN_COURS': 'En cours',
    'EN_ATTENTE': 'En attente',
    'RESOLU': 'Résolu',
    'CLOTURE': 'Clôturé'
  };
  const key = (status || '').toLowerCase().replace('-', '_');
  return `<span class="badge badge-${key}">${labels[status] || status}</span>`;
}

function getPriorityBadge(priority) {
  const labels = {
    'BASSE': 'Basse',
    'MOYENNE': 'Moyenne',
    'HAUTE': 'Haute',
    'CRITIQUE': 'Critique'
  };
  const key = (priority || '').toLowerCase();
  return `<span class="badge badge-prio-${key}">${labels[priority] || priority}</span>`;
}

function getAssetStatusBadge(status) {
  const labels = {
    'DISPONIBLE': 'En Stock / Dispo',
    'ATTRIBUE': 'En Service',
    'MAINTENANCE': 'En Maintenance',
    'REFORME': 'Réformé'
  };
  const key = (status || '').toLowerCase();
  return `<span class="badge badge-asset-${key}">${labels[status] || status}</span>`;
}

// --- Navigation & Onglets ---
function switchTab(tabName) {
  state.activeTab = tabName;

  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-view').forEach(view => {
    view.style.display = view.id === `tab-${tabName}` ? 'block' : 'none';
  });

  // Titre de page
  const titles = {
    'dashboard': 'Tableau de Bord & Métriques',
    'tickets': 'Gestion des Tickets d’Incidents',
    'assets': 'Parc Informatique & Équipements',
    'users': 'Administration des Utilisateurs'
  };
  const pageTitleEl = document.getElementById('page-title');
  if (pageTitleEl) pageTitleEl.textContent = titles[tabName] || 'TechTrack';

  if (tabName === 'dashboard') loadDashboard();
  if (tabName === 'tickets') loadTickets();
  if (tabName === 'assets') loadAssets();
  if (tabName === 'users') loadUsers();
}

// --- Démonstrateur : Basculement Rapide de Profil ---
async function switchDemoUser(role) {
  try {
    const res = await fetch(`/api/auth/demo-switch/${role}`);
    const data = await res.json();
    if (data.success) {
      state.user = data.user;
      updateUserProfileUI();
      showToast(`Basculé vers le profil : ${data.user.name} (${data.user.role.toUpperCase()})`, 'success');
      switchTab(state.activeTab);
    }
  } catch (err) {
    showToast('Erreur basculement utilisateur', 'error');
  }
}

function updateUserProfileUI() {
  if (!state.user) return;

  const nameEl = document.getElementById('user-display-name');
  const roleEl = document.getElementById('user-display-role');
  const avatarEl = document.getElementById('user-avatar');

  if (nameEl) nameEl.textContent = state.user.name;
  if (avatarEl) avatarEl.textContent = state.user.name.split(' ').map(n => n[0]).join('').substring(0, 2);

  if (roleEl) {
    roleEl.textContent = state.user.role.toUpperCase();
    roleEl.className = `user-role-tag role-${state.user.role}`;
  }

  // Mettre à jour les boutons démo
  document.querySelectorAll('.demo-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.role === state.user.role);
  });

  // Afficher / masquer le menu admin
  const navUsers = document.getElementById('nav-users');
  if (navUsers) {
    navUsers.style.display = state.user.role === 'admin' ? 'flex' : 'none';
  }

  // Afficher / masquer les actions réservées au staff
  const isStaff = state.user.role === 'admin' || state.user.role === 'tech';
  document.querySelectorAll('.staff-only').forEach(el => {
    el.style.display = isStaff ? '' : 'none';
  });
}

// --- 1. TABLEAU DE BORD ---
async function loadDashboard() {
  try {
    const res = await fetch('/api/dashboard/data');
    const data = await res.json();
    if (!data.success) return;

    // Mise à jour des KPI Cards
    document.getElementById('kpi-total-tickets').textContent = data.kpis.totalTickets;
    document.getElementById('kpi-open-tickets').textContent = data.kpis.openTickets;
    document.getElementById('kpi-resolved-tickets').textContent = data.kpis.resolvedTickets;
    document.getElementById('kpi-resolution-rate').textContent = `${data.kpis.resolutionRate}%`;
    document.getElementById('kpi-total-assets').textContent = data.kpis.totalAssets;

    // Rendu des graphiques Chart.js
    renderDashboardCharts(data.charts);

    // Tableau des tickets récents
    const recentTableBody = document.getElementById('recent-tickets-body');
    if (recentTableBody) {
      if (data.recentTickets.length === 0) {
        recentTableBody.innerHTML = '<tr><td colspan="6" class="text-center">Aucun ticket récent.</td></tr>';
      } else {
        recentTableBody.innerHTML = data.recentTickets.map(t => `
          <tr class="clickable-row" onclick="openTicketDetail(${t.id})">
            <td><strong>${t.ticket_number}</strong></td>
            <td>${t.title}</td>
            <td>${getStatusBadge(t.status)}</td>
            <td>${getPriorityBadge(t.priority)}</td>
            <td>${t.creator_name}</td>
            <td>${formatDate(t.created_at)}</td>
          </tr>
        `).join('');
      }
    }

    // Journal d'audit récent (pour admin & tech)
    const logsContainer = document.getElementById('recent-logs-list');
    if (logsContainer && data.recentLogs) {
      if (data.recentLogs.length === 0) {
        logsContainer.innerHTML = '<p class="text-muted text-sm">Aucun événement récent.</p>';
      } else {
        logsContainer.innerHTML = data.recentLogs.map(l => `
          <div class="timeline-item" style="padding: 10px; margin-bottom: 8px;">
            <div class="timeline-meta">
              <span class="timeline-author">${l.user_name || 'Système'} (${l.user_role || 'sys'})</span>
              <span>${formatDate(l.created_at)}</span>
            </div>
            <div class="timeline-content" style="font-size: 0.82rem;">${l.details}</div>
          </div>
        `).join('');
      }
    }
  } catch (err) {
    console.error('Erreur chargement dashboard:', err);
  }
}

// --- 2. GESTION DES TICKETS ---
async function loadTickets() {
  try {
    const status = document.getElementById('filter-ticket-status')?.value || '';
    const priority = document.getElementById('filter-ticket-priority')?.value || '';
    const category = document.getElementById('filter-ticket-category')?.value || '';
    const search = document.getElementById('search-ticket')?.value || '';

    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (priority) params.append('priority', priority);
    if (category) params.append('category', category);
    if (search) params.append('search', search);

    const res = await fetch(`/api/tickets?${params.toString()}`);
    const data = await res.json();
    if (!data.success) return;

    const tbody = document.getElementById('tickets-table-body');
    if (!tbody) return;

    if (data.tickets.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 24px; color: var(--text-muted);">Aucun ticket ne correspond aux critères de recherche.</td></tr>';
      return;
    }

    tbody.innerHTML = data.tickets.map(t => `
      <tr class="clickable-row" onclick="openTicketDetail(${t.id})">
        <td><strong>${t.ticket_number}</strong></td>
        <td>
          <div style="font-weight: 600; color: var(--text-main);">${t.title}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${t.category} ${t.asset_tag ? `• 💻 ${t.asset_tag}` : ''}</div>
        </td>
        <td>${getStatusBadge(t.status)}</td>
        <td>${getPriorityBadge(t.priority)}</td>
        <td>
          <div style="font-size: 0.85rem; font-weight: 500;">${t.creator_name}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${t.creator_department}</div>
        </td>
        <td>${t.assigned_to_name ? `<span style="font-weight: 500; color: #1e293b;">🛠️ ${t.assigned_to_name}</span>` : '<span style="color:#94a3b8; font-style:italic;">Non assigné</span>'}</td>
        <td style="font-size: 0.8rem; color: var(--text-muted);">${formatDate(t.created_at)}</td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Erreur loadTickets:', err);
  }
}

// Ouvrir la modale détaillée d'un ticket
async function openTicketDetail(id) {
  try {
    state.currentTicketId = id;
    const res = await fetch(`/api/tickets/${id}`);
    const data = await res.json();
    if (!data.success) {
      showToast(data.error || 'Impossible de charger le ticket', 'error');
      return;
    }

    const { ticket, comments, technicians, canEditStatus, canAssign } = data;

    document.getElementById('modal-ticket-title').textContent = `${ticket.ticket_number} : ${ticket.title}`;
    document.getElementById('detail-ticket-status').innerHTML = getStatusBadge(ticket.status);
    document.getElementById('detail-ticket-priority').innerHTML = getPriorityBadge(ticket.priority);
    document.getElementById('detail-ticket-category').textContent = ticket.category;
    document.getElementById('detail-ticket-creator').textContent = `${ticket.creator_name} (${ticket.creator_department})`;
    document.getElementById('detail-ticket-date').textContent = formatDate(ticket.created_at);
    document.getElementById('detail-ticket-description').textContent = ticket.description;

    // Matériel lié
    const assetBox = document.getElementById('detail-ticket-asset-box');
    if (ticket.asset_tag) {
      assetBox.style.display = 'block';
      document.getElementById('detail-ticket-asset').textContent = `${ticket.asset_tag} - ${ticket.asset_name} (${ticket.asset_location})`;
    } else {
      assetBox.style.display = 'none';
    }

    // Contrôles Staff : Statut et Assignation
    const statusSelect = document.getElementById('edit-ticket-status');
    const assignSelect = document.getElementById('edit-ticket-assign');
    const staffControls = document.getElementById('ticket-staff-controls');

    if (canEditStatus || canAssign) {
      staffControls.style.display = 'block';
      statusSelect.value = ticket.status;

      // Remplir la liste des techniciens
      assignSelect.innerHTML = '<option value="">-- Non assigné --</option>' +
        technicians.map(t => `<option value="${t.id}" ${ticket.assigned_to === t.id ? 'selected' : ''}>${t.name} (${t.role})</option>`).join('');
    } else {
      staffControls.style.display = 'none';
    }

    // Affichage des notes de résolution si résolu
    const resNotesBox = document.getElementById('detail-resolution-notes-box');
    if (ticket.resolution_notes) {
      resNotesBox.style.display = 'block';
      document.getElementById('detail-resolution-notes').textContent = ticket.resolution_notes;
    } else {
      resNotesBox.style.display = 'none';
    }

    // Rendu des commentaires
    renderComments(comments);

    // Option note interne si staff
    const internalOption = document.getElementById('comment-internal-check-wrapper');
    if (internalOption) {
      internalOption.style.display = (state.user.role === 'admin' || state.user.role === 'tech') ? 'flex' : 'none';
    }

    openModal('modal-ticket-detail');
  } catch (err) {
    console.error('Erreur openTicketDetail:', err);
  }
}

function renderComments(comments) {
  const container = document.getElementById('ticket-comments-list');
  if (!container) return;

  if (comments.length === 0) {
    container.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem; font-style: italic;">Aucun message pour le moment.</p>';
    return;
  }

  container.innerHTML = comments.map(c => `
    <div class="timeline-item ${c.is_internal ? 'internal' : ''}">
      <div class="timeline-meta">
        <span class="timeline-author">
          ${c.is_internal ? '🔒 [NOTE INTERNE STAFF] ' : ''}${c.author_name} 
          <span class="user-role-tag role-${c.author_role}">${c.author_role}</span>
        </span>
        <span>${formatDate(c.created_at)}</span>
      </div>
      <div class="timeline-content">${c.content}</div>
    </div>
  `).join('');
}

// Soumission d'un commentaire
async function submitComment() {
  if (!state.currentTicketId) return;
  const contentInput = document.getElementById('new-comment-content');
  const isInternalCheck = document.getElementById('new-comment-internal');

  const content = contentInput.value.trim();
  if (!content) return;

  try {
    const res = await fetch(`/api/tickets/${state.currentTicketId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content,
        is_internal: isInternalCheck ? isInternalCheck.checked : false
      })
    });
    const data = await res.json();
    if (data.success) {
      contentInput.value = '';
      if (isInternalCheck) isInternalCheck.checked = false;
      showToast('Message ajouté au ticket', 'success');
      // Recharger les détails du ticket pour actualiser le fil
      openTicketDetail(state.currentTicketId);
    } else {
      showToast(data.error || 'Erreur lors de l’envoi', 'error');
    }
  } catch (err) {
    showToast('Erreur de connexion', 'error');
  }
}

// Mise à jour rapide du statut / assignation depuis la modale
async function saveTicketStatusChanges() {
  if (!state.currentTicketId) return;
  const status = document.getElementById('edit-ticket-status').value;
  const assigned_to = document.getElementById('edit-ticket-assign').value;
  const resolution_notes = document.getElementById('edit-ticket-resolution-notes').value;

  try {
    const res = await fetch(`/api/tickets/${state.currentTicketId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, assigned_to, resolution_notes })
    });
    const data = await res.json();
    if (data.success) {
      showToast('Statut du ticket mis à jour', 'success');
      openTicketDetail(state.currentTicketId);
      loadTickets();
    } else {
      showToast(data.error || 'Erreur de mise à jour', 'error');
    }
  } catch (err) {
    showToast('Erreur serveur', 'error');
  }
}

// Modal Création Ticket
async function openNewTicketModal() {
  const form = document.getElementById('form-new-ticket');
  if (form) form.reset();

  // Charger les équipements disponibles
  try {
    const res = await fetch('/api/assets');
    const data = await res.json();
    const select = document.getElementById('new-ticket-asset');
    if (select && data.success) {
      select.innerHTML = '<option value="">-- Aucun matériel spécifique --</option>' +
        data.assets.map(a => `<option value="${a.id}">${a.asset_tag} : ${a.name} (${a.location})</option>`).join('');
    }
  } catch (err) {
    console.error(err);
  }

  openModal('modal-new-ticket');
}

async function submitNewTicket(e) {
  e.preventDefault();
  const title = document.getElementById('new-ticket-title').value;
  const description = document.getElementById('new-ticket-description').value;
  const category = document.getElementById('new-ticket-category').value;
  const priority = document.getElementById('new-ticket-priority').value;
  const asset_id = document.getElementById('new-ticket-asset').value;

  try {
    const res = await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, category, priority, asset_id })
    });
    const data = await res.json();
    if (data.success) {
      closeModal('modal-new-ticket');
      showToast(`Ticket ${data.ticket.ticket_number} créé avec succès !`, 'success');
      loadTickets();
    } else {
      showToast(data.error || 'Erreur lors de la création', 'error');
    }
  } catch (err) {
    showToast('Erreur de connexion', 'error');
  }
}

// --- 3. GESTION DU PARC MATÉRIEL ---
async function loadAssets() {
  try {
    const status = document.getElementById('filter-asset-status')?.value || '';
    const category = document.getElementById('filter-asset-category')?.value || '';
    const search = document.getElementById('search-asset')?.value || '';

    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (category) params.append('category', category);
    if (search) params.append('search', search);

    const res = await fetch(`/api/assets?${params.toString()}`);
    const data = await res.json();
    if (!data.success) return;

    const tbody = document.getElementById('assets-table-body');
    if (!tbody) return;

    if (data.assets.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 24px; color: var(--text-muted);">Aucun équipement trouvé.</td></tr>';
      return;
    }

    tbody.innerHTML = data.assets.map(a => `
      <tr class="clickable-row" onclick="openAssetDetail(${a.id})">
        <td><strong style="color: var(--primary);">${a.asset_tag}</strong></td>
        <td>
          <div style="font-weight: 600;">${a.name}</div>
          <div style="font-size: 0.75rem; color: var(--text-muted);">${a.serial_number ? `S/N: ${a.serial_number}` : ''} ${a.ip_address ? `• IP: ${a.ip_address}` : ''}</div>
        </td>
        <td><span class="badge" style="background:#e0e7ff; color:#4338ca;">${a.category}</span></td>
        <td>${getAssetStatusBadge(a.status)}</td>
        <td>${a.location}</td>
        <td>${a.assigned_to_name ? `👤 ${a.assigned_to_name}` : '<span style="color:#94a3b8; font-style:italic;">En stock</span>'}</td>
        <td><span class="badge" style="background:#f1f5f9; color:#334155;">${a.ticket_count} panne(s)</span></td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Erreur loadAssets:', err);
  }
}

// Détail d'un matériel & historique des pannes
async function openAssetDetail(id) {
  try {
    state.currentAssetId = id;
    const res = await fetch(`/api/assets/${id}`);
    const data = await res.json();
    if (!data.success) return;

    const { asset, linkedTickets } = data;

    document.getElementById('detail-asset-tag').textContent = asset.asset_tag;
    document.getElementById('detail-asset-name').textContent = asset.name;
    document.getElementById('detail-asset-category').textContent = asset.category;
    document.getElementById('detail-asset-status').innerHTML = getAssetStatusBadge(asset.status);
    document.getElementById('detail-asset-location').textContent = asset.location;
    document.getElementById('detail-asset-serial').textContent = asset.serial_number || 'Non renseigné';
    document.getElementById('detail-asset-ip').textContent = asset.ip_address || 'Non assignée';
    document.getElementById('detail-asset-assigned').textContent = asset.assigned_to_name ? `${asset.assigned_to_name} (${asset.assigned_to_dept})` : 'Aucun (En stock)';
    document.getElementById('detail-asset-warranty').textContent = asset.warranty_end ? formatDate(asset.warranty_end) : 'Non renseignée';
    document.getElementById('detail-asset-notes').textContent = asset.notes || 'Aucune note particulière.';

    // Historique des tickets d'incidents liés
    const ticketsBody = document.getElementById('asset-linked-tickets-body');
    if (linkedTickets.length === 0) {
      ticketsBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color: var(--text-muted); padding: 12px;">Aucun incident enregistré sur cet équipement.</td></tr>';
    } else {
      ticketsBody.innerHTML = linkedTickets.map(t => `
        <tr class="clickable-row" onclick="closeModal('modal-asset-detail'); openTicketDetail(${t.id});">
          <td><strong>${t.ticket_number}</strong></td>
          <td>${t.title}</td>
          <td>${getStatusBadge(t.status)}</td>
          <td>${getPriorityBadge(t.priority)}</td>
          <td>${formatDate(t.created_at)}</td>
        </tr>
      `).join('');
    }

    openModal('modal-asset-detail');
  } catch (err) {
    console.error('Erreur openAssetDetail:', err);
  }
}

// Modal Création Matériel
async function openNewAssetModal() {
  const form = document.getElementById('form-new-asset');
  if (form) form.reset();

  try {
    const res = await fetch('/api/users');
    const data = await res.json();
    const select = document.getElementById('new-asset-assigned');
    if (select && data.success) {
      select.innerHTML = '<option value="">-- En stock (non affecté) --</option>' +
        data.users.map(u => `<option value="${u.id}">${u.name} (${u.department})</option>`).join('');
    }
  } catch (err) {
    console.error(err);
  }

  openModal('modal-new-asset');
}

async function submitNewAsset(e) {
  e.preventDefault();
  const asset_tag = document.getElementById('new-asset-tag').value;
  const name = document.getElementById('new-asset-name').value;
  const category = document.getElementById('new-asset-category').value;
  const serial_number = document.getElementById('new-asset-serial').value;
  const ip_address = document.getElementById('new-asset-ip').value;
  const location = document.getElementById('new-asset-location').value;
  const status = document.getElementById('new-asset-status').value;
  const assigned_to = document.getElementById('new-asset-assigned').value;
  const notes = document.getElementById('new-asset-notes').value;

  try {
    const res = await fetch('/api/assets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ asset_tag, name, category, serial_number, ip_address, location, status, assigned_to, notes })
    });
    const data = await res.json();
    if (data.success) {
      closeModal('modal-new-asset');
      showToast(`Équipement ${data.asset.asset_tag} enregistré !`, 'success');
      loadAssets();
    } else {
      showToast(data.error || 'Erreur lors de l’enregistrement', 'error');
    }
  } catch (err) {
    showToast('Erreur serveur', 'error');
  }
}

// --- 4. GESTION DES UTILISATEURS (ADMIN) ---
async function loadUsers() {
  if (state.user?.role !== 'admin') return;

  try {
    const res = await fetch('/api/users');
    const data = await res.json();
    if (!data.success) return;

    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    tbody.innerHTML = data.users.map(u => `
      <tr>
        <td><strong>#${u.id}</strong></td>
        <td>${u.name}</td>
        <td><code>${u.username}</code></td>
        <td>${u.email}</td>
        <td><span class="user-role-tag role-${u.role}">${u.role.toUpperCase()}</span></td>
        <td>${u.department}</td>
        <td>${u.active ? '<span class="badge badge-resolu">Actif</span>' : '<span class="badge badge-cloture">Inactif</span>'}</td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Erreur loadUsers:', err);
  }
}

async function submitNewUser(e) {
  e.preventDefault();
  const name = document.getElementById('new-user-name').value;
  const username = document.getElementById('new-user-username').value;
  const email = document.getElementById('new-user-email').value;
  const password = document.getElementById('new-user-password').value;
  const role = document.getElementById('new-user-role').value;
  const department = document.getElementById('new-user-department').value;

  try {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, username, email, password, role, department })
    });
    const data = await res.json();
    if (data.success) {
      closeModal('modal-new-user');
      showToast(`Utilisateur ${data.user.name} créé !`, 'success');
      loadUsers();
    } else {
      showToast(data.error || 'Erreur création utilisateur', 'error');
    }
  } catch (err) {
    showToast('Erreur serveur', 'error');
  }
}

// --- Modales (Open / Close) ---
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('open');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('open');
}

// --- Initialisation au chargement du DOM ---
document.addEventListener('DOMContentLoaded', async () => {
  // Récupérer l'utilisateur courant
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.authenticated) {
      state.user = data.user;
      updateUserProfileUI();
      switchTab('dashboard');
    } else {
      window.location.href = '/login';
    }
  } catch (err) {
    console.error('Erreur session:', err);
  }

  // Fermeture des modales par clic sur fond
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  });

  // Recherche avec debounce
  let searchTimeout = null;
  const searchTicketInput = document.getElementById('search-ticket');
  if (searchTicketInput) {
    searchTicketInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(loadTickets, 300);
    });
  }

  const searchAssetInput = document.getElementById('search-asset');
  if (searchAssetInput) {
    searchAssetInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(loadAssets, 300);
    });
  }
});
