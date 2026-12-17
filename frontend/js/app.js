// Address of the backend API
   const API_URL = 'http://127.0.0.1:3000/api';

function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

// Send each role to its own page
function redirectByRole(user) {
  const pages = {
    citizen: 'citizen.html',
    technician: 'technician.html',
    admin: 'admin.html'
  };
  window.location.href = pages[user.role] || 'index.html';
}

// Page guard: not logged in -> login page; wrong role -> own page
function requireRole(role) {
  const user = getUser();
  if (!getToken() || !user) {
    window.location.href = 'index.html';
    return null;
  }
  if (user.role !== role) {
    redirectByRole(user);
    return null;
  }
  return user;
}

// Send a request to the backend (adds the token automatically)
async function apiRequest(path, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });
    let data;
  try {
    data = await response.json();
  } catch (err) {
    data = { error: 'Unexpected server response (' + response.status + ')' };
  }

  // Expired or invalid session: go back to login
  if (response.status === 401 && token && !path.startsWith('/auth/login')) {
    logout();
  }
  return { ok: response.ok, status: response.status, data };
}

// Message box on the login and register pages
function showMessage(element, text, type) {
  element.textContent = text;
  element.className = 'message ' + type;
}

// Pop-up notification (type is 'success' or 'error')
function showToast(text, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.textContent = text;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// Prevents users from injecting HTML or scripts through text fields (XSS)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

const STATUS_LABELS = {
  reported: 'Reported',
  assigned: 'Assigned',
  in_progress: 'In progress',
  resolved: 'Resolved'
};

function statusBadge(status) {
  return `<span class="badge ${status}">${STATUS_LABELS[status] || status}</span>`;
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString(LANG === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  // Name of a district with its arrondissement, in the current language
// Ordinal number of an arrondissement in the current language (7th or 7e)
function ordinal(n) {
  n = Number(n);
  if (LANG === 'fr') return n === 1 ? '1er' : n + 'e';
  const suffix = (n % 10 === 1 && n !== 11) ? 'st' : (n % 10 === 2 && n !== 12) ? 'nd' : (n % 10 === 3 && n !== 13) ? 'rd' : 'th';
  return n + suffix;
}

function arrondissementName(n) {
  return `${ordinal(n)} arrondissement`;
}

// Neighborhood with its arrondissement, for example Chagoua (7th arr.)
function areaLabel(name, arrondissement, full) {
  if (!arrondissement) return name;
  return `${name} (${ordinal(arrondissement)} ${full ? 'arrondissement' : 'arr.'})`;
}

// The same label as a link that opens the place in Google Maps
function areaLink(name, arrondissement) {
  const query = encodeURIComponent(`${name}, N'Djamena, Chad`);
  const url = 'https://www.google.com/maps/search/?api=1&query=' + query;
  return `<a href="${url}" target="_blank" rel="noopener" title="${t('Open in Google Maps')}">${escapeHtml(areaLabel(name, arrondissement))}</a>`;
}
}