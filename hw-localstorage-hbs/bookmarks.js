const STORAGE_KEY = 'bookmarks_list_v1';

const bookmarkInput = document.querySelector('#bookmarkInput');
const addBookmarkBtn = document.querySelector('#addBookmarkBtn');
const bookmarkList = document.querySelector('#bookmarkList');

let bookmarks = loadBookmarks();

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBookmarks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.href;
  } catch {
    return null;
  }
}

function renderBookmarks() {
  bookmarkList.innerHTML = '';

  bookmarks.forEach((item) => {
    const li = document.createElement('li');
    li.dataset.id = item.id;

    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.url;

    const actions = document.createElement('div');
    actions.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'edit';
    editBtn.textContent = 'Редагувати';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete';
    deleteBtn.textContent = 'Видалити';

    actions.append(editBtn, deleteBtn);
    li.append(link, actions);
    bookmarkList.append(li);
  });
}

function handleAddBookmark() {
  const normalized = normalizeUrl(bookmarkInput.value);
  if (!normalized) {
    alert('Введіть коректний URL');
    return;
  }

  bookmarks.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    url: normalized,
  });

  saveBookmarks();
  renderBookmarks();
  bookmarkInput.value = '';
  bookmarkInput.focus();
}

function handleListClick(event) {
  const li = event.target.closest('li');
  if (!li) return;

  const id = li.dataset.id;
  const index = bookmarks.findIndex((b) => b.id === id);
  if (index === -1) return;

  if (event.target.matches('button.delete')) {
    bookmarks.splice(index, 1);
    saveBookmarks();
    renderBookmarks();
  } else if (event.target.matches('button.edit')) {
    const nextValue = prompt('Новий URL:', bookmarks[index].url);
    if (nextValue === null) return;

    const normalized = normalizeUrl(nextValue);
    if (!normalized) {
      alert('Введіть коректний URL');
      return;
    }

    bookmarks[index].url = normalized;
    saveBookmarks();
    renderBookmarks();
  }
}

addBookmarkBtn.addEventListener('click', handleAddBookmark);
bookmarkInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleAddBookmark();
});
bookmarkList.addEventListener('click', handleListClick);

renderBookmarks();
