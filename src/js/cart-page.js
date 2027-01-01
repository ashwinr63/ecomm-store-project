import "../css/main.css";
import { formatMoney, getProduct } from "./data.js";
import { getCart, removeFromCart, setQty } from "./store.js";
import { mountChrome, toast } from "./chrome.js";
import { clear, el, productHref, safeImageSrc } from "./dom.js";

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
  clear(list);
  clear(summary);

  if (!items.length) {
    list.append(
      el("div", { className: "empty" }, [
        el("h2", { text: "Your cart is empty" }),
        el("p", { text: "Add a car from the inventory to start a demo reservation." }),
        el("p", {}, [el("a", { className: "btn", href: "index.html", text: "Browse cars" })]),
      ]),
    );
    return;
  }

  items.forEach((item) => {
    list.append(
      el("article", { className: "line-item" }, [
        el("img", { src: safeImageSrc(item.product.images[0].src), alt: item.product.images[0].alt }),
        el("div", {}, [
          el("h2", {}, [el("a", { href: productHref(item.product.id), text: item.product.name })]),
          el("p", { text: formatMoney(item.product.price) }),
          el("div", { className: "qty" }, [
            el("button", {
              type: "button",
              dataset: { qty: item.id, delta: "-1" },
              "aria-label": "Decrease quantity",
              text: "−",
            }),
            el("span", { text: String(item.qty) }),
            el("button", {
              type: "button",
              dataset: { qty: item.id, delta: "1" },
              "aria-label": "Increase quantity",
              text: "+",
            }),
          ]),
        ]),
        el("button", {
          className: "btn btn-secondary",
          type: "button",
          dataset: { remove: item.id },
          text: "Remove",
        }),
      ]),
    );
  });

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  summary.append(
    el("h2", { text: "Order summary" }),
    el("p", { text: `${items.length} listing${items.length === 1 ? "" : "s"} reserved in this demo cart.` }),
    el("p", {}, [el("strong", { text: `Subtotal ${formatMoney(subtotal)}` })]),
    el("p", {
      text: "Taxes, registration, and delivery are quoted after a real inspection. This checkout does not take payment.",
    }),
    el("a", { className: "btn btn-block", href: "checkout.html", text: "Continue to demo checkout" }),
  );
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
