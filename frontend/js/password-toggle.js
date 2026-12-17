// Show/hide button for password fields
document.querySelectorAll('.toggle-password').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.target);
    const show = input.type === 'password';

    input.type = show ? 'text' : 'password';
    button.classList.toggle('showing', show);
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
});