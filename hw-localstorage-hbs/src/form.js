const FORM_STORAGE_KEY = 'saved_form_credentials_v1';

const usernameInput = document.querySelector('#username');
const passwordInput = document.querySelector('#password');
const saveBtn = document.querySelector('#saveBtn');

function restoreFormData() {
  try {
    const raw = localStorage.getItem(FORM_STORAGE_KEY);
    if (!raw) return;

    const data = JSON.parse(raw);
    if (typeof data.username === 'string') usernameInput.value = data.username;
    if (typeof data.password === 'string') passwordInput.value = data.password;
  } catch {
    // Ігноруємо пошкоджені дані в localStorage
  }
}

saveBtn.addEventListener('click', () => {
  const payload = {
    username: usernameInput.value,
    password: passwordInput.value,
  };
  localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(payload));
});

restoreFormData();
