import "../css/main.css";
import { formatMoney, getProduct } from "./data.js";
import { clearCart, getCart, saveOrder } from "./store.js";
import { mountChrome } from "./chrome.js";

mountChrome();

const root = document.querySelector("[data-checkout]");

function lines() {
  return getCart()
    .map((item) => ({ ...item, product: getProduct(item.id) }))
    .filter((item) => item.product);
}

function renderForm() {
  const items = lines();
  if (!items.length) {
    root.innerHTML = `<div class="empty"><h1>Nothing to check out</h1><p>Add a car to the cart before opening demo checkout.</p><p><a class="btn" href="index.html">Browse inventory</a></p></div>`;
    return;
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  root.innerHTML = `
    <div class="notice">
      <strong>Demo checkout.</strong> No payment is processed and no card details are sent anywhere. Use any sample values to complete the reservation.
    </div>
    <div class="product-layout">
      <form class="panel" data-checkout-form novalidate>
        <h1>Reserve your cars</h1>
        <div class="form-grid">
          <label class="field">Full name<input name="name" required autocomplete="name"></label>
          <label class="field">Email<input name="email" type="email" required autocomplete="email"></label>
          <label class="field">Phone<input name="phone" type="tel" required autocomplete="tel"></label>
          <label class="field">City<input name="city" required autocomplete="address-level2"></label>
          <label class="field full">Street address<input name="address" required autocomplete="street-address"></label>
          <label class="field">Card name<input name="cardName" required autocomplete="cc-name" placeholder="Demo cardholder"></label>
          <label class="field">Card number<input name="card" required inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242"></label>
          <label class="field">Expiry<input name="expiry" required placeholder="12/29" autocomplete="cc-exp"></label>
          <label class="field">CVC<input name="cvc" required inputmode="numeric" autocomplete="cc-csc" placeholder="123"></label>
        </div>
        <p data-form-error class="notice" hidden></p>
        <button class="btn" type="submit">Place demo order</button>
      </form>
      <aside class="summary">
        <h2>Summary</h2>
        <ul>
          ${items.map((item) => `<li>${item.qty} × ${item.product.name} · ${formatMoney(item.product.price * item.qty)}</li>`).join("")}
        </ul>
        <p><strong>Total ${formatMoney(subtotal)}</strong></p>
      </aside>
    </div>
  `;

  root.querySelector("[data-checkout-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const error = form.querySelector("[data-form-error]");
    if (!form.checkValidity()) {
      error.hidden = false;
      error.textContent = "Please complete every field before placing the demo order.";
      form.reportValidity();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const order = {
      id: `SA-${Date.now().toString().slice(-6)}`,
      placedAt: new Date().toISOString(),
      customer: { name: data.name, email: data.email, city: data.city },
      items: items.map((item) => ({ id: item.id, name: item.product.name, qty: item.qty, price: item.product.price })),
      total: subtotal,
    };
    saveOrder(order);
    clearCart();
    renderConfirm(order);
  });
}

function renderConfirm(order) {
  root.innerHTML = `
    <div class="panel">
      <p class="eyebrow">Order ${order.id}</p>
      <h1>Reservation received</h1>
      <p>Thanks, ${order.customer.name}. This is a demo confirmation only. A Shelby advisor would normally call to book a viewing.</p>
      <ul>${order.items.map((item) => `<li>${item.qty} × ${item.name}</li>`).join("")}</ul>
      <p><strong>Demo total ${formatMoney(order.total)}</strong></p>
      <p><a class="btn" href="index.html">Back to inventory</a></p>
    </div>
  `;
}

renderForm();
