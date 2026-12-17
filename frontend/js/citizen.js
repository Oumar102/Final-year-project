const user = requireRole('citizen');
let areas = [];

if (user) {
  buildLayout(user, [
    { href: '#', label: 'Overview' },
    { href: '#report', label: 'Report an outage' },
    { href: '#reports', label: 'My reports' }
  ]);
  init();
}

async function init() {
  await loadAreas();
  await loadReports();
  document.getElementById('arrondissement').addEventListener('change', onArrondissementChange);
  document.getElementById('outageForm').addEventListener('submit', submitReport);
}

// Load the neighborhoods and fill the list of arrondissements
async function loadAreas() {
  const result = await apiRequest('/areas');
  if (!result.ok) {
    showToast('Could not load the districts', 'error');
    return;
  }
  areas = result.data;

  const select = document.getElementById('arrondissement');
  const numbers = [...new Set(areas.map(a => a.arrondissement))]
    .filter(Boolean)
    .sort((a, b) => a - b);

  numbers.forEach(number => {
    const option = document.createElement('option');
    option.value = number;
    option.textContent = arrondissementName(number);
    select.appendChild(option);
  });
}

// When an arrondissement is chosen, show only its neighborhoods
function onArrondissementChange() {
  const number = Number(document.getElementById('arrondissement').value);
  const select = document.getElementById('area');
  const hint = document.getElementById('zoneHint');

  select.innerHTML = '';
  const first = document.createElement('option');
  first.value = '';
  first.textContent = 'Select a neighborhood';
  select.appendChild(first);

  const list = areas.filter(a => a.arrondissement === number);
  list.forEach(area => {
    const option = document.createElement('option');
    option.value = area.area_id;
    option.textContent = area.name;
    select.appendChild(option);
  });
  select.disabled = list.length === 0;

  const zones = {
    central: 'City centre',
    peripheral: 'Outskirts',
    mixed: 'City centre and outskirts'
  };
  if (list.length > 0 && zones[list[0].zone]) {
    const separator = LANG === 'fr' ? ' : ' : ': ';
    hint.textContent = t('Zone') + separator + t(zones[list[0].zone]);
  } else {
    hint.textContent = '';
  }
}

// Load my reports, update the statistics and fill the table
async function loadReports() {
  const body = document.getElementById('reportsBody');
  const result = await apiRequest('/outages/mine');

  if (!result.ok) {
    body.innerHTML = '<tr><td colspan="5" class="empty">Could not load your reports</td></tr>';
    return;
  }

  const reports = result.data;
  document.getElementById('statTotal').textContent = reports.length;
  document.getElementById('statPending').textContent =
    reports.filter(r => r.status === 'reported' || r.status === 'assigned').length;
  document.getElementById('statProgress').textContent =
    reports.filter(r => r.status === 'in_progress').length;
  document.getElementById('statResolved').textContent =
    reports.filter(r => r.status === 'resolved').length;

  if (reports.length === 0) {
    body.innerHTML = '<tr><td colspan="5" class="empty">You have not reported any outage yet.</td></tr>';
    return;
  }

  body.innerHTML = reports.map(r => `
    <tr>
      <td>#${r.outage_id}</td>
      <td>${areaLink(r.area, r.arrondissement)}</td>
      <td>${escapeHtml(r.address || '-')}<br><small>${escapeHtml(r.description)}</small></td>
      <td>${statusBadge(r.status)}</td>
      <td>${formatDate(r.reported_at)}</td>
    </tr>`).join('');
}

// Send a new report to the backend
async function submitReport(event) {
  event.preventDefault();
  const button = document.getElementById('submitBtn');
  button.disabled = true;

  try {
    const result = await apiRequest('/outages', 'POST', {
      area_id: document.getElementById('area').value,
      address: document.getElementById('address').value.trim(),
      description: document.getElementById('description').value.trim()
    });

    if (!result.ok) {
      showToast(result.data.error, 'error');
      return;
    }

    showToast('Outage reported. Reference #' + result.data.outage_id);
    event.target.reset();
    onArrondissementChange();
    loadReports();
  } catch (err) {
    showToast('Cannot reach the server', 'error');
  } finally {
    button.disabled = false;
  }
}