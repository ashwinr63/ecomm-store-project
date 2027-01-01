import { cartCount, getCart, getFavourites } from "./store.js";
import { formatMoney, getProduct } from "./data.js";
import { clear, el, productHref, safeImageSrc, svgFromMarkup } from "./dom.js";

const ICONS = {
  menu: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  cart: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 7h15l-1.4 8.2a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L5.2 4H3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.3" fill="currentColor"/><circle cx="17" cy="20" r="1.3" fill="currentColor"/></svg>`,
  heart: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  close: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
};

function currentPage() {
  const path = location.pathname.split("/").pop() || "index.html";
  return path === "" ? "index.html" : path;
}

function navLink(href, label, page) {
  return el("a", { href, ...(page === href ? { "aria-current": "page" } : {}), text: label });
}

export function mountChrome() {
  const header = document.querySelector("[data-header]");
  const footer = document.querySelector("[data-footer]");
  if (!header || !footer) return;

  const page = currentPage();

  header.replaceChildren(
    el("div", { className: "wrap header-inner" }, [
      el("a", { className: "brand", href: "index.html" }, [
        el("img", {
          src: "/img/logo-shelby.png",
          width: "168",
          height: "48",
          alt: "Shelby Auto Company",
        }),
        el("span", { className: "brand-tag", text: "Sale of Cars" }),
      ]),
      el(
        "button",
        {
          className: "menu-btn",
          type: "button",
          dataset: { menuToggle: "" },
          "aria-expanded": "false",
          "aria-controls": "site-nav",
          "aria-label": "Open menu",
        },
        [svgFromMarkup(ICONS.menu)],
      ),
      el("nav", { className: "nav", id: "site-nav", dataset: { nav: "" } }, [
        navLink("index.html", "Inventory", page),
        navLink("about.html", "About", page),
        navLink("contact.html", "Contact", page),
      ]),
      el("div", { className: "header-actions" }, [
        el("a", { className: "icon-btn", href: "favourites.html", "aria-label": "Favourites" }, [
          svgFromMarkup(ICONS.heart),
          el("span", { className: "badge", dataset: { favCount: "" }, hidden: true, text: "0" }),
        ]),
        el(
          "button",
          { className: "icon-btn", type: "button", dataset: { cartOpen: "" }, "aria-label": "Open cart" },
          [
            svgFromMarkup(ICONS.cart),
            el("span", { className: "badge", dataset: { cartCount: "" }, hidden: true, text: "0" }),
          ],
        ),
      ]),
    ]),
  );

  footer.replaceChildren(
    el("div", { className: "wrap footer-inner" }, [
      el("p", { text: "Shelby Auto Company · Demo inventory for a static storefront." }),
      el("p", {}, [
        el("a", { className: "text-link", href: "about.html", text: "About the lot" }),
        " · ",
        el("a", { className: "text-link", href: "contact.html", text: "Contact" }),
      ]),
    ]),
  );

  if (!document.querySelector("[data-cart-drawer]")) {
    document.body.append(
      el("div", { className: "drawer-backdrop", dataset: { cartBackdrop: "" }, hidden: true }),
      el(
        "aside",
        {
          className: "drawer",
          dataset: { cartDrawer: "" },
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "cart-drawer-title",
          hidden: true,
        },
        [
          el("div", { className: "drawer-head" }, [
            el("h2", { id: "cart-drawer-title", text: "Your cart" }),
            el(
              "button",
              { className: "icon-btn", type: "button", dataset: { cartClose: "" }, "aria-label": "Close cart" },
              [svgFromMarkup(ICONS.close)],
            ),
          ]),
          el("div", { className: "drawer-body", dataset: { cartDrawerBody: "" } }),
          el("div", { className: "stack" }, [
            el("a", { className: "btn btn-block", href: "cart.html", text: "View cart" }),
            el("a", { className: "btn btn-secondary btn-block", href: "checkout.html", text: "Demo checkout" }),
          ]),
        ],
      ),
      el("div", { className: "toast", dataset: { toast: "" }, role: "status", "aria-live": "polite" }),
    );
  }

  const nav = header.querySelector("[data-nav]");
  const menuBtn = header.querySelector("[data-menu-toggle]");
  menuBtn?.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  const drawer = document.querySelector("[data-cart-drawer]");
  const backdrop = document.querySelector("[data-cart-backdrop]");
  const openCart = () => {
    renderDrawer();
    drawer.hidden = false;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      drawer.classList.add("open");
      backdrop.classList.add("open");
    });
    drawer.querySelector("[data-cart-close]")?.focus();
  };
  const closeCart = () => {
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    window.setTimeout(() => {
      drawer.hidden = true;
      backdrop.hidden = true;
    }, 220);
  };

  document.querySelector("[data-cart-open]")?.addEventListener("click", openCart);
  document.querySelector("[data-cart-close]")?.addEventListener("click", closeCart);
  backdrop?.addEventListener("click", closeCart);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
      nav.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    }
  });

  const refresh = () => {
    const count = cartCount();
    const favs = getFavourites().length;
    document.querySelectorAll("[data-cart-count]").forEach((node) => {
      node.hidden = count === 0;
      node.textContent = String(count);
    });
    document.querySelectorAll("[data-fav-count]").forEach((node) => {
      node.hidden = favs === 0;
      node.textContent = String(favs);
    });
    if (!drawer.hidden) renderDrawer();
  };

  window.addEventListener("shelby:store", refresh);
  refresh();
}

function renderDrawer() {
  const body = document.querySelector("[data-cart-drawer-body]");
  if (!body) return;
  const items = getCart()
    .map((item) => ({ ...item, product: getProduct(item.id) }))
    .filter((item) => item.product);

  clear(body);

  if (!items.length) {
    body.append(el("p", { className: "notice", text: "Your cart is empty. Browse the inventory to reserve a car." }));
    return;
  }

  const total = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  body.append(
    el("div", { className: "stack" }, [
      ...items.map((item) =>
        el("article", { className: "line-item" }, [
          el("img", { src: safeImageSrc(item.product.images[0].src), alt: "" }),
          el("div", {}, [
            el("strong", { text: item.product.name }),
            el("p", { text: `${item.qty} × ${formatMoney(item.product.price)}` }),
          ]),
          el("a", { className: "text-link", href: productHref(item.product.id), text: "View" }),
        ]),
      ),
      el("p", {}, [el("strong", { text: `Subtotal ${formatMoney(total)}` })]),
    ]),
  );
}

export function toast(message) {
  const node = document.querySelector("[data-toast]");
  if (!node) return;
  node.textContent = message;
  node.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => node.classList.remove("show"), 2200);
}

export function stars(rating) {
  const full = Math.round(rating);
  return `${"★".repeat(full)}${"☆".repeat(5 - full)}`;
}
