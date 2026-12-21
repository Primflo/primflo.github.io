// ========= PLUTO LOGIN LOGIC =========
const VALID_USER = "admin";
const VALID_PASS = "admin123";

// Check if already logged into Pluto (using sessionStorage)
if (sessionStorage.getItem('isPlutoLoggedIn') === 'true') {
  window.location.replace('notebook.html');
}

const loginForm = document.getElementById('loginForm');
const errorDiv = document.getElementById('errorMessage');

if (loginForm) {
  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (username === VALID_USER && password === VALID_PASS) {
      sessionStorage.setItem('isPlutoLoggedIn', 'true');
      window.location.href = 'notebook.html';
      return;
    }

    errorDiv.textContent = '❌ Access Denied';
    errorDiv.style.display = 'block';
    document.getElementById('password').value = '';
    const wrapper = document.querySelector('.wrapper');
    wrapper.classList.remove('shake');
    // Restart the CSS animation without changing the card's responsive positioning.
    void wrapper.offsetWidth;
    wrapper.classList.add('shake');
    window.setTimeout(() => errorDiv.style.display = 'none', 2500);
  });
}