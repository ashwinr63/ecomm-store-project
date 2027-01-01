import "../css/main.css";
import { formatMoney, getProduct } from "./data.js";
import { addToCart, getFavourites, toggleFavourite } from "./store.js";
import { mountChrome, toast } from "./chrome.js";
import { el, productHref, safeImageSrc } from "./dom.js";

mountChrome();

const root = document.querySelector("[data-favourites]");

function render() {
  const items = getFavourites().map(getProduct).filter(Boolean);
  root.replaceChildren();

  if (!items.length) {
    root.append(
      el("div", { className: "empty" }, [
        el("h2", { text: "No saved cars yet" }),
        el("p", { text: "Tap the heart on a listing to keep it here." }),
        el("p", {}, [el("a", { className: "btn", href: "index.html", text: "Browse inventory" })]),
      ]),
    );
    return;
  }

  root.append(
    el(
      "div",
      { className: "grid" },
      items.map((product) =>
        el("article", { className: "card" }, [
          el("a", { className: "card-media", href: productHref(product.id) }, [
            el("img", { src: safeImageSrc(product.images[0].src), alt: product.images[0].alt }),
          ]),
          el("div", { className: "card-body" }, [
            el("h2", {}, [el("a", { href: productHref(product.id), text: product.name })]),
            el("p", { className: "price", text: formatMoney(product.price) }),
            el("div", { className: "card-actions" }, [
              el("button", { className: "btn", type: "button", dataset: { add: product.id }, text: "Add to cart" }),
              el("button", {
                className: "btn btn-secondary",
                type: "button",
                dataset: { remove: product.id },
                text: "Remove",
              }),
            ]),
          ]),
        ]),
      ),
    ),
  );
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
