import "../css/main.css";
import { formatMoney, getProduct } from "./data.js";
import { clearCart, getCart, saveOrder } from "./store.js";
import { mountChrome } from "./chrome.js";
import { el } from "./dom.js";

mountChrome();

const root = document.querySelector("[data-checkout]");

function lines() {
  return getCart()
    .map((item) => ({ ...item, product: getProduct(item.id) }))
    .filter((item) => item.product);
}

function field(label, inputAttrs) {
  return el("label", { className: "field" }, [label, el("input", inputAttrs)]);
}

function renderForm() {
  const items = lines();
  root.replaceChildren();

  if (!items.length) {
    root.append(
      el("div", { className: "empty" }, [
        el("h1", { text: "Nothing to check out" }),
        el("p", { text: "Add a car to the cart before opening demo checkout." }),
        el("p", {}, [el("a", { className: "btn", href: "index.html", text: "Browse inventory" })]),
      ]),
    );
    return;
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const form = el("form", { className: "panel", dataset: { checkoutForm: "" }, novalidate: true }, [
    el("h1", { text: "Reserve your cars" }),
    el("div", { className: "form-grid" }, [
      field("Full name", { name: "name", required: true, autocomplete: "name" }),
      field("Email", { name: "email", type: "email", required: true, autocomplete: "email" }),
      field("Phone", { name: "phone", type: "tel", required: true, autocomplete: "tel" }),
      field("City", { name: "city", required: true, autocomplete: "address-level2" }),
      el("label", { className: "field full" }, [
        "Street address",
        el("input", { name: "address", required: true, autocomplete: "street-address" }),
      ]),
      field("Card name", { name: "cardName", required: true, autocomplete: "cc-name", placeholder: "Demo cardholder" }),
      field("Card number", {
        name: "card",
        required: true,
        inputmode: "numeric",
        autocomplete: "cc-number",
        placeholder: "4242 4242 4242 4242",
      }),
      field("Expiry", { name: "expiry", required: true, placeholder: "12/29", autocomplete: "cc-exp" }),
      field("CVC", { name: "cvc", required: true, inputmode: "numeric", autocomplete: "cc-csc", placeholder: "123" }),
    ]),
    el("p", { dataset: { formError: "" }, className: "notice", hidden: true }),
    el("button", { className: "btn", type: "submit", text: "Place demo order" }),
  ]);

  root.append(
    el("div", { className: "notice" }, [
      el("strong", { text: "Demo checkout." }),
      " No payment is processed and no card details are sent anywhere. Use any sample values to complete the reservation.",
    ]),
    el("div", { className: "product-layout" }, [
      form,
      el("aside", { className: "summary" }, [
        el("h2", { text: "Summary" }),
        el(
          "ul",
          {},
          items.map((item) =>
            el("li", {
              text: `${item.qty} × ${item.product.name} · ${formatMoney(item.product.price * item.qty)}`,
            }),
          ),
        ),
        el("p", {}, [el("strong", { text: `Total ${formatMoney(subtotal)}` })]),
      ]),
    ]),
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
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
  root.replaceChildren(
    el("div", { className: "panel" }, [
      el("p", { className: "eyebrow", text: `Order ${order.id}` }),
      el("h1", { text: "Reservation received" }),
      el("p", {
        text: `Thanks, ${order.customer.name}. This is a demo confirmation only. A Shelby advisor would normally call to book a viewing.`,
      }),
      el(
        "ul",
        {},
        order.items.map((item) => el("li", { text: `${item.qty} × ${item.name}` })),
      ),
      el("p", {}, [el("strong", { text: `Demo total ${formatMoney(order.total)}` })]),
      el("p", {}, [el("a", { className: "btn", href: "index.html", text: "Back to inventory" })]),
    ]),
  );
}

renderForm();
