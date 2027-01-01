import "../css/main.css";
import { formatMoney, getProduct } from "./data.js";
import { getCart, removeFromCart, setQty } from "./store.js";
import { mountChrome, toast } from "./chrome.js";

mountChrome();

const list = document.querySelector("[data-cart-list]");
const summary = document.querySelector("[data-cart-summary]");

function lines() {
  return getCart()
    .map((item) => ({ ...item, product: getProduct(item.id) }))
    .filter((item) => item.product);
}

function render() {
  const items = lines();
  if (!items.length) {
    list.innerHTML = `<div class="empty"><h2>Your cart is empty</h2><p>Add a car from the inventory to start a demo reservation.</p><p><a class="btn" href="index.html">Browse cars</a></p></div>`;
    summary.innerHTML = "";
    return;
  }

  list.innerHTML = items
    .map(
      (item) => `
      <article class="line-item">
        <img src="${item.product.images[0].src}" alt="${item.product.images[0].alt}">
        <div>
          <h2><a href="product.html?id=${item.product.id}">${item.product.name}</a></h2>
          <p>${formatMoney(item.product.price)}</p>
          <div class="qty">
            <button type="button" data-qty="${item.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="btn btn-secondary" type="button" data-remove="${item.id}">Remove</button>
      </article>`,
    )
    .join("");

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  summary.innerHTML = `
    <h2>Order summary</h2>
    <p>${items.length} listing${items.length === 1 ? "" : "s"} reserved in this demo cart.</p>
    <p><strong>Subtotal ${formatMoney(subtotal)}</strong></p>
    <p>Taxes, registration, and delivery are quoted after a real inspection. This checkout does not take payment.</p>
    <a class="btn btn-block" href="checkout.html">Continue to demo checkout</a>
  `;
}

list.addEventListener("click", (event) => {
  const qtyBtn = event.target.closest("[data-qty]");
  const removeBtn = event.target.closest("[data-remove]");
  if (qtyBtn) {
    const current = getCart().find((item) => item.id === qtyBtn.dataset.qty);
    if (current) setQty(current.id, current.qty + Number(qtyBtn.dataset.delta));
    render();
  }
  if (removeBtn) {
    removeFromCart(removeBtn.dataset.remove);
    toast("Removed from cart");
    render();
  }
});

window.addEventListener("shelby:store", render);
render();
