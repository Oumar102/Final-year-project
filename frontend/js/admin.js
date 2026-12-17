const user = requireRole('admin');
let outages = [];
let technicians = [];
let users = [];
let selectedId = null;

if (user) {
    buildLayout(user, [
    { href: '#overview', label: 'Overview' },
    { href: '#outages', label: 'Outage reports' },
    { href: '#users', label: 'User management' },
    { href: '#newUser', label: 'Create an account' }
  ]);
  init();
}

async function init() {
  await Promise.all([loadOutages(), loadTechnicians(), loadUsers()]);

  document.getElementById('statusFilter').addEventListener('change', renderOutages);
  document.getElementById('searchBox').addEventListener('input', renderOutages);

  // Buttons inside the table are created dynamically, so we listen on the table
  document.getElementById('outagesBody').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.dataset.id);
    if (button.dataset.action === 'assign') openAssign(id);
    if (button.dataset.action === 'history') openHistory(id);
  });

  document.getElementById('assignCancel').addEventListener('click', closeAssign);
  document.getElementById('assignModal').addEventListener('click', (e) => {
    if (e.target.id === 'assignModal') closeAssign();
  });
  document.getElementById('assignForm').addEventListener('submit', saveAssignment);

  document.getElementById('historyClose').addEventListener('click', closeHistory);
  document.getElementById('historyModal').addEventListener('click', (e) => {
    if (e.target.id === 'historyModal') closeHistory();
  });

  document.getElementById('usersBody').addEventListener('change', changeRole);
  document.getElementById('userForm').addEventListener('submit', createUser);
}

/* ---------------- Outages ---------------- */

async function loadOutages() {
  const result = await apiRequest('/outages');
  if (!result.ok) {
    document.getElementById('outagesBody').innerHTML =
      '<tr><td colspan="8" class="empty">Could not load the reports</td></tr>';
    return;
  }
  outages = result.data;

  document.getElementById('statTotal').textContent = outages.length;
  document.getElementById('statNew').textContent = outages.filter(o => o.status === 'reported').length;
  document.getElementById('statActive').textContent =
    outages.filter(o => o.status === 'assigned' || o.status === 'in_progress').length;
  document.getElementById('statResolved').textContent = outages.filter(o => o.status === 'resolved').length;

    renderOutages();
  loadCharts();
}

function renderOutages() {
  const body = document.getElementById('outagesBody');
  const status = document.getElementById('statusFilter').value;
  const search = document.getElementById('searchBox').value.trim().toLowerCase();

  const list = outages.filter(o => {
    if (status && o.status !== status) return false;
    if (!search) return true;
    const text = [o.outage_id, o.area, o.address, o.description, o.reporter, o.technician]
      .join(' ').toLowerCase();
    return text.includes(search);
  });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="8" class="empty">No reports match your filters.</td></tr>';
    return;
  }

  body.innerHTML = list.map(o => {
    const assignLabel = o.technician ? 'Reassign' : 'Assign';
    const assignButton = o.status === 'resolved'
      ? ''
      : `<button class="btn btn-small" data-action="assign" data-id="${o.outage_id}">${assignLabel}</button>`;
    return `
      <tr>
        <td>#${o.outage_id}</td>
        <td>${escapeHtml(areaLabel(o.area, o.arrondissement))}</td>
        <td>${escapeHtml(o.address || '-')}<br><small>${escapeHtml(o.description)}</small></td>
        <td>${escapeHtml(o.reporter)}<br><small>${escapeHtml(o.reporter_phone || '')}</small></td>
        <td>${o.technician ? escapeHtml(o.technician) : '<small>Not assigned</small>'}</td>
        <td>${statusBadge(o.status)}</td>
        <td>${formatDate(o.reported_at)}</td>
        <td>
          <div class="btn-row">
            ${assignButton}
            <button class="btn btn-small btn-secondary" data-action="history" data-id="${o.outage_id}">History</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

/* ---------------- Assign a technician ---------------- */

async function loadTechnicians() {
  const result = await apiRequest('/technicians');
  if (result.ok) technicians = result.data;
}

function openAssign(outageId) {
  const outage = outages.find(o => o.outage_id === outageId);
  if (!outage) return;

  if (technicians.length === 0) {
    showToast('There are no technicians yet. Create one first.', 'error');
    return;
  }

  selectedId = outageId;
  document.getElementById('assignInfo').textContent = `Outage #${outage.outage_id} - ${areaLabel(outage.area, outage.arrondissement)}`;
  document.getElementById('techSelect').innerHTML = technicians
    .map(t => `<option value="${t.user_id}">${escapeHtml(t.full_name)}</option>`)
    .join('');
  document.getElementById('assignModal').classList.add('open');
}

function closeAssign() {
  document.getElementById('assignModal').classList.remove('open');
  selectedId = null;
}

async function saveAssignment(event) {
  event.preventDefault();
  const button = document.getElementById('assignBtn');
  button.disabled = true;

  try {
    const result = await apiRequest('/assignments', 'POST', {
      outage_id: selectedId,
      technician_id: document.getElementById('techSelect').value
    });

    if (!result.ok) {
      showToast(result.data.error, 'error');
      return;
    }

    showToast('Technician assigned');
    closeAssign();
    loadOutages();
  } catch (err) {
    showToast('Cannot reach the server', 'error');
  } finally {
    button.disabled = false;
  }
}

/* ---------------- Maintenance history ---------------- */

async function openHistory(outageId) {
  const outage = outages.find(o => o.outage_id === outageId);
  document.getElementById('historyInfo').textContent =
    outage ? `Outage #${outage.outage_id} - ${areaLabel(outage.area, outage.arrondissement)}` : '';
  const list = document.getElementById('historyList');
  list.innerHTML = '<p class="hint">Loading...</p>';
  document.getElementById('historyModal').classList.add('open');

  const result = await apiRequest(`/outages/${outageId}/history`);
  if (!result.ok) {
    list.innerHTML = '<p class="hint">Could not load the history.</p>';
    return;
  }
  if (result.data.length === 0) {
    list.innerHTML = '<p class="hint">No maintenance records yet.</p>';
    return;
  }

  list.innerHTML = result.data.map(h => `
    <div class="history-item">
      <strong>${escapeHtml(h.technician)}</strong> ${statusBadge(h.status_after)}<br>
      ${escapeHtml(h.notes)}<br>
      <small>${formatDate(h.created_at)}</small>
    </div>`).join('');
}

function closeHistory() {
  document.getElementById('historyModal').classList.remove('open');
}

/* ---------------- Users ---------------- */

async function loadUsers() {
  const result = await apiRequest('/users');
  const body = document.getElementById('usersBody');
  if (!result.ok) {
    body.innerHTML = '<tr><td colspan="4" class="empty">Could not load the users</td></tr>';
    return;
  }
  users = result.data;

  body.innerHTML = users.map(u => {
    const isMe = u.user_id === user.user_id;
    const options = ['citizen', 'technician', 'admin']
      .map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`)
      .join('');
    return `
      <tr>
        <td>${escapeHtml(u.full_name)}${isMe ? ' <small>(you)</small>' : ''}</td>
        <td>${escapeHtml(u.email)}</td>
        <td>${escapeHtml(u.phone || '-')}</td>
        <td><select data-user="${u.user_id}" ${isMe ? 'disabled' : ''}>${options}</select></td>
      </tr>`;
  }).join('');
}

async function changeRole(event) {
  const select = event.target.closest('select[data-user]');
  if (!select) return;

  const target = users.find(u => u.user_id === Number(select.dataset.user));
  if (!confirm(LANG === 'fr' ? `Changer le rôle de ${target.full_name} en « ${t(select.value)} » ?` : `Change the role of ${target.full_name} to ${select.value}?`)) {
    loadUsers();   // put the old value back
    return;
  }

  const result = await apiRequest(`/users/${select.dataset.user}/role`, 'PUT', { role: select.value });
  if (!result.ok) {
    showToast(result.data.error, 'error');
  } else {
    showToast('Role updated');
  }
  await loadUsers();
  loadTechnicians();
}

async function createUser(event) {
  event.preventDefault();
  const button = document.getElementById('userBtn');
  button.disabled = true;

  try {
    const result = await apiRequest('/users', 'POST', {
      full_name: document.getElementById('uName').value.trim(),
      email: document.getElementById('uEmail').value.trim(),
      phone: document.getElementById('uPhone').value.trim(),
      password: document.getElementById('uPassword').value,
      role: document.getElementById('uRole').value
    });

    if (!result.ok) {
      showToast(result.data.error, 'error');
      return;
    }

    showToast('Account created');
    event.target.reset();
    await loadUsers();
    loadTechnicians();
  } catch (err) {
    showToast('Cannot reach the server', 'error');
  } finally {
    button.disabled = false;
  }
}
/* ---------------- Charts ---------------- */

let charts = {};

function drawChart(id, config) {
  if (charts[id]) charts[id].destroy();   // avoids drawing over the old chart
  charts[id] = new Chart(document.getElementById(id), config);
}

async function loadCharts() {
  if (typeof Chart === 'undefined') return;   // Chart.js file missing

  const result = await apiRequest('/stats');
  if (!result.ok) return;
  const { byStatus, byArea, byMonth } = result.data;

  // 1. By status (doughnut)
  const order = ['reported', 'assigned', 'in_progress', 'resolved'];
  const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#16a34a'];
  const counts = order.map(status => {
    const row = byStatus.find(r => r.status === status);
    return row ? row.total : 0;
  });

  drawChart('statusChart', {
    type: 'doughnut',
    data: {
      labels: order.map(status => t(STATUS_LABELS[status])),
      datasets: [{ data: counts, backgroundColor: colors, borderWidth: 2 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: { legend: { position: 'bottom' } }
    }
  });

  // 2. By district (bar)
  drawChart('areaChart', {
    type: 'bar',
    data: {
      labels: byArea.map(r => areaLabel(r.area, r.arrondissement)),
      datasets: [{
        label: t('Outages'),
        data: byArea.map(r => r.total),
        backgroundColor: '#1d4ed8',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });

  // 3. Per month, last 6 months (line). Months with no outages count as 0.
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    const row = byMonth.find(r => r.month === key);
    months.push({
      label: d.toLocaleString(LANG === 'fr' ? 'fr-FR' : 'en-GB', { month: 'short', year: '2-digit' }),
      total: row ? row.total : 0
    });
  }

  drawChart('monthChart', {
    type: 'line',
    data: {
      labels: months.map(m => m.label),
      datasets: [{
        label: t('Outages'),
        data: months.map(m => m.total),
        borderColor: '#1d4ed8',
        backgroundColor: 'rgba(29, 78, 216, 0.12)',
        fill: true,
        tension: 0.35,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });
}
/* ---------------- Separate views (tabs) ---------------- */

const VIEWS = ['overview', 'outages', 'users', 'newUser'];
const VIEW_TITLES = {
  overview: 'Overview',
  outages: 'Outage reports',
  users: 'User management',
  newUser: 'Create an account'
};

function showView() {
  const wanted = location.hash.slice(1);
  const name = VIEWS.includes(wanted) ? wanted : 'overview';

  VIEWS.forEach(view => {
    document.getElementById('view-' + view).classList.toggle('active', view === name);
  });
  document.getElementById('pageTitle').textContent = VIEW_TITLES[name];
  window.scrollTo(0, 0);

  // Lets the charts redraw at the right size when the overview appears
  setTimeout(() => window.dispatchEvent(new Event('resize')), 50);
}

window.addEventListener('hashchange', showView);
if (user) showView();