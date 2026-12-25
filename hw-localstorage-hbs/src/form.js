const FORM_STORAGE_KEY = "saved_form_credentials_v1";

export function initForm() {
  const username = document.querySelector("#username");
  const password = document.querySelector("#password");
  const saveBtn = document.querySelector("#saveBtn");
  const status = document.querySelector("#formStatus");

  if (!username || !password || !saveBtn) {
    console.warn("Form DOM elements not found");
    return;
  }

  try {
    const raw = localStorage.getItem(FORM_STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (typeof data.username === "string") username.value = data.username;
      if (typeof data.password === "string") password.value = data.password;
    }
  } catch (err) {
    console.error("Failed to restore form data:", err);
  }

  saveBtn.addEventListener("click", () => {
    try {
      localStorage.setItem(
        FORM_STORAGE_KEY,
        JSON.stringify({ username: username.value, password: password.value })
      );
      if (status) status.textContent = "Збережено в localStorage";
    } catch (err) {
      console.error("Failed to save form data:", err);
      if (status) status.textContent = "Помилка збереження";
    }
  });
}
