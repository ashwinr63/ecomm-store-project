import "../css/main.css";
import { formatMoney, getProduct } from "./data.js";
import { addToCart, getFavourites, toggleFavourite } from "./store.js";
import { mountChrome, toast } from "./chrome.js";

mountChrome();

const root = document.querySelector("[data-favourites]");

function render() {
  const items = getFavourites().map(getProduct).filter(Boolean);
  if (!items.length) {
    root.innerHTML = `<div class="empty"><h2>No saved cars yet</h2><p>Tap the heart on a listing to keep it here.</p><p><a class="btn" href="index.html">Browse inventory</a></p></div>`;
    return;
  }

  root.innerHTML = `<div class="grid">${items
    .map(
      (product) => `
      <article class="card">
        <a class="card-media" href="product.html?id=${product.id}">
          <img src="${product.images[0].src}" alt="${product.images[0].alt}">
        </a>
        <div class="card-body">
          <h2><a href="product.html?id=${product.id}">${product.name}</a></h2>
          <p class="price">${formatMoney(product.price)}</p>
          <div class="card-actions">
            <button class="btn" type="button" data-add="${product.id}">Add to cart</button>
            <button class="btn btn-secondary" type="button" data-remove="${product.id}">Remove</button>
          </div>
        </div>
      </article>`,
    )
    .join("")}</div>`;
}

root.addEventListener("click", (event) => {
  const add = event.target.closest("[data-add]");
  const remove = event.target.closest("[data-remove]");
  if (add) {
    addToCart(add.dataset.add);
    toast("Added to cart");
  }
  if (remove) {
    toggleFavourite(remove.dataset.remove);
    render();
  }
});

render();
