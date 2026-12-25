import Handlebars from "handlebars";
import templateSource from "./template.hbs?raw";
import { products } from "./products.js";

const BOOKMARKS_KEY = "bookmarks_list_v1";
const FORM_KEY = "saved_form_credentials_v1";
const memoryStorage = new Map();

function storageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStorage.get(key) ?? null;
  }
}

function storageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStorage.set(key, value);
  }
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function ensureDom() {
  if (!document.querySelector("#bookmarkApp")) {
    const box = document.createElement("div");
    box.className = "container";
    box.id = "bookmarkApp";
    box.innerHTML = `
      <h1>Закладки</h1>
      <input type="text" id="bookmarkInput" placeholder="URL" />
      <button id="addBookmarkBtn" type="button">Додати</button>
      <ul id="bookmarkList"></ul>
    `;
    document.body.prepend(box);
  }

  if (!document.querySelector("#formApp")) {
    const box = document.createElement("div");
    box.className = "container";
    box.id = "formApp";
    box.innerHTML = `
      <h1>Форма</h1>
      <input type="text" id="username" placeholder="Логін" autocomplete="username" />
      <input type="password" id="password" placeholder="Пароль" autocomplete="current-password" />
      <button id="saveBtn" type="button">Зберегти</button>
      <p id="formStatus"></p>
    `;
    document.querySelector("#bookmarkApp")?.after(box);
  }
}

function initApp() {
  ensureDom();

  const urlInput = document.querySelector("#bookmarkInput");
  const list = document.querySelector("#bookmarkList");
  let bookmarks = [];
  try {
    const parsed = JSON.parse(storageGet(BOOKMARKS_KEY) || "[]");
    if (Array.isArray(parsed)) bookmarks = parsed;
  } catch {
    bookmarks = [];
  }

  const renderBookmarks = () => {
    if (!list) return;
    list.innerHTML = "";
    bookmarks.forEach((item) => {
      const li = document.createElement("li");
      li.dataset.id = item.id;

      const a = document.createElement("a");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.url;

      const actions = document.createElement("div");
      actions.className = "actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit";
      editBtn.textContent = "Редагувати";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete";
      delBtn.textContent = "Видалити";

      actions.append(editBtn, delBtn);
      li.append(a, actions);
      list.append(li);
    });
  };

  const addBookmark = () => {
    if (!urlInput) return;
    const normalized = normalizeUrl(urlInput.value);
    if (!normalized) {
      alert("Введіть коректний URL");
      return;
    }
    bookmarks.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      url: normalized,
    });
    storageSet(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    renderBookmarks();
    urlInput.value = "";
    urlInput.focus();
  };

  const username = document.querySelector("#username");
  const password = document.querySelector("#password");
  const formStatus = document.querySelector("#formStatus");

  try {
    const saved = JSON.parse(storageGet(FORM_KEY) || "null");
    if (saved && typeof saved === "object") {
      if (username && typeof saved.username === "string")
        username.value = saved.username;
      if (password && typeof saved.password === "string")
        password.value = saved.password;
    }
  } catch {
    // ігноруємо пошкоджений запис
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#addBookmarkBtn")) {
      addBookmark();
      return;
    }

    if (e.target.closest("#saveBtn")) {
      storageSet(
        FORM_KEY,
        JSON.stringify({
          username: username ? username.value : "",
          password: password ? password.value : "",
        })
      );
      if (formStatus) formStatus.textContent = "Збережено";
      return;
    }

    const li = e.target.closest("#bookmarkList li");
    if (!li) return;
    const idx = bookmarks.findIndex((b) => b.id === li.dataset.id);
    if (idx === -1) return;

    if (e.target.matches("button.delete")) {
      bookmarks.splice(idx, 1);
      storageSet(BOOKMARKS_KEY, JSON.stringify(bookmarks));
      renderBookmarks();
    } else if (e.target.matches("button.edit")) {
      const next = prompt("Новий URL:", bookmarks[idx].url);
      if (next === null) return;
      const normalized = normalizeUrl(next);
      if (!normalized) {
        alert("Введіть коректний URL");
        return;
      }
      bookmarks[idx].url = normalized;
      storageSet(BOOKMARKS_KEY, JSON.stringify(bookmarks));
      renderBookmarks();
    }
  });

  urlInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addBookmark();
  });

  renderBookmarks();

  const appRoot = document.querySelector("#app") || document.body;
  const template = Handlebars.compile(templateSource);
  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.id = "productSearch";
  searchInput.placeholder = "Пошук продуктів...";
  const listContainer = document.createElement("div");
  listContainer.id = "productsContainer";
  appRoot.append(searchInput, listContainer);

  const renderProducts = (items) => {
    listContainer.innerHTML = template(items);
  };

  searchInput.addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    const filtered = products.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        String(item.price).toLowerCase().includes(query)
    );
    renderProducts(filtered);
  });

  renderProducts(products);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
