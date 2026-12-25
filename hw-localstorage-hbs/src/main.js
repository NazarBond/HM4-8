import Handlebars from 'handlebars';
import templateRaw from './template.hbs?raw';
import { products } from './products.js';
import './styles.css';

const BOOKMARKS_KEY = 'hm4_8_bookmarks';
const AUTH_KEY = 'hm4_8_auth';

const storage = (() => {
  const memory = new Map();
  return {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return memory.get(key) ?? null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        memory.set(key, value);
      }
    }
  };
})();

function normalizeUrl(raw) {
  const value = raw.trim();
  if (!value) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function initBookmarks() {
  const form = document.querySelector('#bookmark-form');
  const input = document.querySelector('#bookmark-url');
  const list = document.querySelector('#bookmark-list');
  if (!form || !input || !list) return;

  let items = [];
  try {
    const parsed = JSON.parse(storage.get(BOOKMARKS_KEY) || '[]');
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = [];
  }

  const saveAndRender = () => {
    storage.set(BOOKMARKS_KEY, JSON.stringify(items));
    list.innerHTML = '';
    for (const item of items) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = item.url;

      const actions = document.createElement('div');
      actions.className = 'actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.textContent = 'Змінити';
      editBtn.addEventListener('click', () => {
        const next = window.prompt('Новий URL:', item.url);
        if (next === null) return;
        const clean = normalizeUrl(next);
        if (!clean) return window.alert('Некоректний URL');
        item.url = clean;
        saveAndRender();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'delete';
      delBtn.textContent = 'Видалити';
      delBtn.addEventListener('click', () => {
        items = items.filter((x) => x.id !== item.id);
        saveAndRender();
      });

      actions.append(editBtn, delBtn);
      li.append(a, actions);
      list.append(li);
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const clean = normalizeUrl(input.value);
    if (!clean) return window.alert('Введіть коректний URL');
    items.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()), url: clean });
    input.value = '';
    saveAndRender();
  });

  saveAndRender();
}

function initAuthForm() {
  const form = document.querySelector('#auth-form');
  const login = document.querySelector('#auth-login');
  const password = document.querySelector('#auth-password');
  const status = document.querySelector('#auth-status');
  if (!form || !login || !password) return;

  try {
    const saved = JSON.parse(storage.get(AUTH_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      login.value = saved.login || '';
      password.value = saved.password || '';
    }
  } catch {
    // ігноруємо пошкоджений запис
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    storage.set(AUTH_KEY, JSON.stringify({ login: login.value, password: password.value }));
    if (status) status.textContent = 'Збережено в localStorage';
  });
}

function initProducts() {
  const search = document.querySelector('#product-search');
  const root = document.querySelector('#products-root');
  if (!root) return;

  const render = Handlebars.compile(templateRaw);
  const draw = (query = '') => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        String(p.price).includes(q)
    );
    root.innerHTML = render({ items: filtered });
  };

  search?.addEventListener('input', (e) => draw(e.target.value));
  draw('');
}

initBookmarks();
initAuthForm();
initProducts();
