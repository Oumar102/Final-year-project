// Builds the sidebar and the change-password pop-up. Used by every role page.
function buildLayout(user, links) {
  const roleNames = { citizen: 'Citizen', technician: 'Technician', admin: 'Administrator' };
  const sidebar = document.getElementById('sidebar');

  const navHtml = links
    .map(link => `<a href="${link.href}">${link.label}</a>`)
    .join('');

  sidebar.innerHTML = `
    <div class="brand">
      <span class="brand-icon">⚡</span>
      <div><strong>SNE</strong><small>Outage Management</small></div>
    </div>
    <nav>${navHtml}</nav>
    <div class="sidebar-footer">
      <div class="user-name">${escapeHtml(user.full_name)}</div>
      <div class="user-role">${roleNames[user.role]}</div>
      <button id="passwordBtn" class="btn-logout btn-password">Change password</button>
      <button id="logoutBtn" class="btn-logout">Logout</button>
    </div>`;

  document.getElementById('logoutBtn').addEventListener('click', logout);

  // Menu button for phones
  document.getElementById('menuBtn').addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
  sidebar.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', () => sidebar.classList.remove('open'));
  });

  // Highlight the link of the page you are on
  function markActive() {
    const links = sidebar.querySelectorAll('nav a');
    let found = false;
    links.forEach(link => {
      const on = link.getAttribute('href') === location.hash;
      link.classList.toggle('active', on);
      if (on) found = true;
    });
    if (!found && links[0]) links[0].classList.add('active');
  }
  markActive();
  window.addEventListener('hashchange', markActive);

  buildPasswordModal();
}

function buildPasswordModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'passwordModal';
  overlay.innerHTML = `
    <div class="modal">
      <h2>Change password</h2>
      <p class="hint">Enter your current password, then choose a new one.</p>
      <form id="passwordForm">
        <div class="field">
          <label for="currentPassword">Current password</label>
          <input type="password" id="currentPassword" required>
        </div>
        <div class="field">
          <label for="newPassword">New password (at least 6 characters)</label>
          <input type="password" id="newPassword" minlength="6" required>
        </div>
        <div class="field">
          <label for="confirmPassword">Confirm new password</label>
          <input type="password" id="confirmPassword" minlength="6" required>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" id="passwordCancel">Cancel</button>
          <button type="submit" class="btn" id="passwordSave">Save</button>
        </div>
      </form>
    </div>`;
  document.body.appendChild(overlay);

  const form = document.getElementById('passwordForm');

  function closePassword() {
    overlay.classList.remove('open');
    form.reset();
  }

  document.getElementById('passwordBtn').addEventListener('click', () => {
    overlay.classList.add('open');
  });
  document.getElementById('passwordCancel').addEventListener('click', closePassword);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closePassword();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const current = document.getElementById('currentPassword').value;
    const next = document.getElementById('newPassword').value;
    const confirm = document.getElementById('confirmPassword').value;

    if (next !== confirm) {
      showToast('The new passwords do not match', 'error');
      return;
    }

    const button = document.getElementById('passwordSave');
    button.disabled = true;
    try {
      const result = await apiRequest('/auth/password', 'PUT', {
        current_password: current,
        new_password: next
      });
      if (!result.ok) {
        showToast(result.data.error, 'error');
        return;
      }
      showToast('Password changed');
      closePassword();
    } catch (err) {
      showToast('Cannot reach the server', 'error');
    } finally {
      button.disabled = false;
    }
  });
}