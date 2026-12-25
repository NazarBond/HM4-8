import Handlebars from "handlebars";
import templateSource from "./template.hbs?raw";
import { products } from "./products.js";
import { initBookmarks } from "./bookmarks.js";
import { initForm } from "./form.js";

initBookmarks();
initForm();

const template = Handlebars.compile(templateSource);
const appRoot = document.querySelector("#app") || document.body;

const searchInput = document.createElement("input");
searchInput.type = "search";
searchInput.id = "productSearch";
searchInput.placeholder = "Пошук продуктів...";

const listContainer = document.createElement("div");
listContainer.id = "productsContainer";

appRoot.append(searchInput, listContainer);

function renderProducts(items) {
  listContainer.innerHTML = template(items);
}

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
