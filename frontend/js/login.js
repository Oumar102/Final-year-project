const form = document.getElementById('loginForm');
const message = document.getElementById('message');
const loginBtn = document.getElementById('loginBtn');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  loginBtn.disabled = true;
  loginBtn.textContent = 'Signing in...';
  message.className = 'message';

  try {
    const result = await apiRequest('/auth/login', 'POST', { email, password });

    if (!result.ok) {
      showMessage(message, result.data.error, 'error');
      return;
    }

    saveSession(result.data.token, result.data.user);
    redirectByRole(result.data.user);
  } catch (err) {
    showMessage(message, 'Cannot reach the server. Is the backend running?', 'error');
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Sign in';
  }
});