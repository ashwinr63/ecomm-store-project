import { cartCount, getCart, getFavourites } from "./store.js";
import { formatMoney, getProduct } from "./data.js";

const ICONS = {
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  cart: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 7h15l-1.4 8.2a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L5.2 4H3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.3" fill="currentColor"/><circle cx="17" cy="20" r="1.3" fill="currentColor"/></svg>`,
  heart: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
};

function currentPage() {
  const path = location.pathname.split("/").pop() || "index.html";
  return path === "" ? "index.html" : path;
}

export function mountChrome() {
  const header = document.querySelector("[data-header]");
  const footer = document.querySelector("[data-footer]");
  if (!header || !footer) return;

  const page = currentPage();
  const link = (href, label) =>
    `<a href="${href}" ${page === href ? 'aria-current="page"' : ""}>${label}</a>`;

  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html">
        <img src="/img/logo-shelby.png" width="168" height="48" alt="Shelby Auto Company">
        <span class="brand-tag">Sale of Cars</span>
      </a>
      <button class="menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
        ${ICONS.menu}
      </button>
      <nav class="nav" id="site-nav" data-nav>
        ${link("index.html", "Inventory")}
        ${link("about.html", "About")}
        ${link("contact.html", "Contact")}
      </nav>
      <div class="header-actions">
        <a class="icon-btn" href="favourites.html" aria-label="Favourites">
          ${ICONS.heart}
          <span class="badge" data-fav-count hidden>0</span>
        </a>
        <button class="icon-btn" type="button" data-cart-open aria-label="Open cart">
          ${ICONS.cart}
          <span class="badge" data-cart-count hidden>0</span>
        </button>
      </div>
    </div>
  `;

  footer.innerHTML = `
    <div class="wrap footer-inner">
      <p>Shelby Auto Company · Demo inventory for a static storefront.</p>
      <p><a class="text-link" href="about.html">About the lot</a> · <a class="text-link" href="contact.html">Contact</a></p>
    </div>
  `;

  if (!document.querySelector("[data-cart-drawer]")) {
    document.body.insertAdjacentHTML(
      "beforeend",
      `
      <div class="drawer-backdrop" data-cart-backdrop hidden></div>
      <aside class="drawer" data-cart-drawer role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" hidden>
        <div class="drawer-head">
          <h2 id="cart-drawer-title">Your cart</h2>
          <button class="icon-btn" type="button" data-cart-close aria-label="Close cart">${ICONS.close}</button>
        </div>
        <div class="drawer-body" data-cart-drawer-body></div>
        <div class="stack">
          <a class="btn btn-block" href="cart.html">View cart</a>
          <a class="btn btn-secondary btn-block" href="checkout.html">Demo checkout</a>
        </div>
      </aside>
      <div class="toast" data-toast role="status" aria-live="polite"></div>
      `,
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
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.hidden = count === 0;
      el.textContent = String(count);
    });
    document.querySelectorAll("[data-fav-count]").forEach((el) => {
      el.hidden = favs === 0;
      el.textContent = String(favs);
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

  if (!items.length) {
    body.innerHTML = `<p class="notice">Your cart is empty. Browse the inventory to reserve a car.</p>`;
    return;
  }

  const total = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  body.innerHTML = `
    <div class="stack">
      ${items
        .map(
          (item) => `
        <article class="line-item">
          <img src="${item.product.images[0].src}" alt="">
          <div>
            <strong>${item.product.name}</strong>
            <p>${item.qty} × ${formatMoney(item.product.price)}</p>
          </div>
          <a class="text-link" href="product.html?id=${item.product.id}">View</a>
        </article>`,
        )
        .join("")}
      <p><strong>Subtotal ${formatMoney(total)}</strong></p>
    </div>
  `;
}

export function toast(message) {
  const el = document.querySelector("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => el.classList.remove("show"), 2200);
}

export function stars(rating) {
  const full = Math.round(rating);
  return `${"★".repeat(full)}${"☆".repeat(5 - full)}`;
}
