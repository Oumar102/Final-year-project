const form = document.getElementById('registerForm');
const message = document.getElementById('message');
const registerBtn = document.getElementById('registerBtn');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const password = document.getElementById('password').value;
  const confirm = document.getElementById('confirm').value;

  if (password !== confirm) {
    showMessage(message, 'The passwords do not match', 'error');
    return;
  }

  const body = {
    full_name: document.getElementById('full_name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    password
  };

  registerBtn.disabled = true;
  registerBtn.textContent = 'Creating account...';
  message.className = 'message';

  try {
    const result = await apiRequest('/auth/register', 'POST', body);

    if (!result.ok) {
      showMessage(message, result.data.error, 'error');
      return;
    }

    showMessage(message, 'Account created. Redirecting to sign in...', 'success');
    setTimeout(() => { window.location.href = 'index.html'; }, 1500);
  } catch (err) {
    showMessage(message, 'Cannot reach the server. Is the backend running?', 'error');
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = 'Create account';
  }
});