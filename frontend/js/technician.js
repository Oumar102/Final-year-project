const user = requireRole('technician');
let assignments = [];
let selectedId = null;

if (user) {
  buildLayout(user, [
    { href: '#', label: 'Overview' },
    { href: '#active', label: 'Active assignments' },
    { href: '#completed', label: 'Completed work' }
  ]);
  init();
}

async function init() {
  await loadAssignments();

  // The Update buttons are created dynamically, so we listen on the table
  document.getElementById('activeBody').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-id]');
    if (button) openModal(Number(button.dataset.id));
  });

  document.getElementById('cancelBtn').addEventListener('click', closeModal);
  document.getElementById('modal').addEventListener('click', (event) => {
    if (event.target.id === 'modal') closeModal();   // click on the dark background
  });
  document.getElementById('updateForm').addEventListener('submit', saveUpdate);
}

async function loadAssignments() {
  const activeBody = document.getElementById('activeBody');
  const completedBody = document.getElementById('completedBody');
  const result = await apiRequest('/assignments/mine');

  if (!result.ok) {
    activeBody.innerHTML = '<tr><td colspan="7" class="empty">Could not load your assignments</td></tr>';
    return;
  }

  assignments = result.data;
  const active = assignments.filter(a => a.status !== 'resolved');
  const completed = assignments.filter(a => a.status === 'resolved');

  document.getElementById('statActive').textContent = active.length;
  document.getElementById('statNew').textContent = assignments.filter(a => a.status === 'assigned').length;
  document.getElementById('statProgress').textContent = assignments.filter(a => a.status === 'in_progress').length;
  document.getElementById('statResolved').textContent = completed.length;

  if (active.length === 0) {
    activeBody.innerHTML = '<tr><td colspan="7" class="empty">No active assignments. You are all caught up.</td></tr>';
  } else {
    activeBody.innerHTML = active.map(a => `
      <tr>
        <td>#${a.outage_id}</td>
        <td>${escapeHtml(areaLabel(a.area, a.arrondissement))}</td>
        <td>${escapeHtml(a.address || '-')}<br><small>${escapeHtml(a.description)}</small></td>
        <td>${escapeHtml(a.reporter)}<br><small>${phoneLink(a.reporter_phone)}</small></td>
        <td>${statusBadge(a.status)}</td>
        <td>${formatDate(a.assigned_at)}</td>
        <td><button class="btn btn-small" data-id="${a.outage_id}">Update</button></td>
      </tr>`).join('');
  }

  if (completed.length === 0) {
    completedBody.innerHTML = '<tr><td colspan="5" class="empty">No completed work yet.</td></tr>';
  } else {
    completedBody.innerHTML = completed.map(a => `
      <tr>
        <td>#${a.outage_id}</td>
        <td>${escapeHtml(areaLabel(a.area, a.arrondissement))}</td>
        <td>${escapeHtml(a.address || '-')}<br><small>${escapeHtml(a.description)}</small></td>
        <td>${statusBadge(a.status)}</td>
        <td>${formatDate(a.assigned_at)}</td>
      </tr>`).join('');
  }
}

// Phone number as a tap-to-call link (phones will open the dialer)
function phoneLink(phone) {
  if (!phone) return 'No phone';
  const safe = escapeHtml(phone);
  return `<a href="tel:${safe}">${safe}</a>`;
}

function openModal(outageId) {
  const outage = assignments.find(a => a.outage_id === outageId);
  if (!outage) return;

  selectedId = outageId;
  document.getElementById('modalInfo').textContent =
    `Outage #${outage.outage_id} - ${areaLabel(outage.area, outage.arrondissement)}`;
  document.getElementById('newStatus').value = 'in_progress';
  document.getElementById('notes').value = '';
  document.getElementById('modal').classList.add('open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  selectedId = null;
}

async function saveUpdate(event) {
  event.preventDefault();

  const status = document.getElementById('newStatus').value;
  const notes = document.getElementById('notes').value.trim();

  if (status === 'resolved' && !confirm(t('Mark this outage as resolved? This cannot be undone.'))) {
    return;
  }

  const button = document.getElementById('saveBtn');
  button.disabled = true;

  try {
    const result = await apiRequest(`/outages/${selectedId}/status`, 'PUT', { status, notes });

    if (!result.ok) {
      showToast(result.data.error, 'error');
      return;
    }

    showToast('Status updated');
    closeModal();
    loadAssignments();
  } catch (err) {
    showToast('Cannot reach the server', 'error');
  } finally {
    button.disabled = false;
  }
}