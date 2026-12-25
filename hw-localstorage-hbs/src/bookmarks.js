const STORAGE_KEY = "bookmarks_list_v1";

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBookmarks(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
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

export function initBookmarks() {
  const input = document.querySelector("#bookmarkInput");
  const addBtn = document.querySelector("#addBookmarkBtn");
  const list = document.querySelector("#bookmarkList");

  if (!input || !addBtn || !list) {
    console.warn("Bookmarks DOM elements not found");
    return;
  }

  let bookmarks = loadBookmarks();

  function render() {
    list.innerHTML = "";
    bookmarks.forEach((item) => {
      const li = document.createElement("li");
      li.dataset.id = item.id;

      const link = document.createElement("a");
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.url;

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
      li.append(link, actions);
      list.append(li);
    });
  }

  function addBookmark() {
    const normalized = normalizeUrl(input.value);
    if (!normalized) {
      alert("Введіть коректний URL");
      return;
    }
    bookmarks.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      url: normalized,
    });
    saveBookmarks(bookmarks);
    render();
    input.value = "";
    input.focus();
  }

  addBtn.addEventListener("click", addBookmark);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addBookmark();
  });

  list.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const idx = bookmarks.findIndex((b) => b.id === li.dataset.id);
    if (idx === -1) return;

    if (e.target.matches("button.delete")) {
      bookmarks.splice(idx, 1);
      saveBookmarks(bookmarks);
      render();
    } else if (e.target.matches("button.edit")) {
      const next = prompt("Новий URL:", bookmarks[idx].url);
      if (next === null) return;
      const normalized = normalizeUrl(next);
      if (!normalized) {
        alert("Введіть коректний URL");
        return;
      }
      bookmarks[idx].url = normalized;
      saveBookmarks(bookmarks);
      render();
    }
  });

  render();
}
