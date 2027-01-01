import "../css/main.css";
import {
  BANDS,
  COLOURS,
  FUELS,
  SORTS,
  STORE,
  colourLabel,
  formatMoney,
  fuelLabel,
  products,
} from "./data.js";
import { addToCart, isFavourite, toggleFavourite } from "./store.js";
import { mountChrome, stars, toast } from "./chrome.js";
import { clear, el, productHref, safeImageSrc } from "./dom.js";

mountChrome();

const state = {
  q: "",
  colours: [],
  fuels: [],
  bands: [],
  rating: 0,
  sort: "latest",
  page: 1,
};

const form = document.querySelector("[data-filters]");
const grid = document.querySelector("[data-grid]");
const meta = document.querySelector("[data-meta]");
const pager = document.querySelector("[data-pager]");
const search = document.querySelector("[data-search]");
const sort = document.querySelector("[data-sort]");

function paramsFromUrl() {
  const params = new URLSearchParams(location.search);
  state.q = params.get("q") ?? "";
  state.colours = params.getAll("colour");
  state.fuels = params.getAll("fuel");
  state.bands = params.getAll("band");
  state.rating = Number(params.get("rating") || 0);
  state.sort = params.get("sort") || "latest";
  state.page = Math.max(1, Number(params.get("page") || 1));
}

function writeUrl() {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  state.colours.forEach((value) => params.append("colour", value));
  state.fuels.forEach((value) => params.append("fuel", value));
  state.bands.forEach((value) => params.append("band", value));
  if (state.rating) params.set("rating", String(state.rating));
  if (state.sort !== "latest") params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));
  const next = params.toString();
  history.replaceState(null, "", next ? `?${next}` : location.pathname);
}

function matches(product) {
  const haystack = `${product.name} ${product.make} ${product.model} ${product.body} ${fuelLabel(product.fuel)} ${colourLabel(product.colour)}`.toLowerCase();
  if (state.q && !haystack.includes(state.q.toLowerCase())) return false;
  if (state.colours.length && !state.colours.includes(product.colour)) return false;
  if (state.fuels.length && !state.fuels.some((fuel) => product.fuels.includes(fuel))) return false;
  if (state.bands.length && !state.bands.includes(product.band)) return false;
  if (state.rating && product.rating < state.rating) return false;
  return true;
}

function sorted(list) {
  const copy = [...list];
  if (state.sort === "price-high") copy.sort((a, b) => b.price - a.price);
  else if (state.sort === "price-low") copy.sort((a, b) => a.price - b.price);
  else if (state.sort === "rating") copy.sort((a, b) => b.rating - a.rating);
  else copy.sort((a, b) => b.added.localeCompare(a.added));
  return copy;
}

function checkbox(name, value, label, checked, extra = []) {
  return el("label", { className: "check" }, [
    el("input", { type: "checkbox", name, value, ...(checked ? { checked: true } : {}) }),
    ` ${label}`,
    ...extra,
  ]);
}

function renderFilters() {
  form.replaceChildren(
    el("h2", { text: "Filters" }),
    el("fieldset", { className: "filter-group" }, [
      el("legend", { text: "Colour" }),
      ...COLOURS.map((colour) =>
        checkbox("colour", colour.id, colour.label, state.colours.includes(colour.id), [
          el("span", { className: `swatch swatch-${colour.id}` }),
        ]),
      ),
    ]),
    el("fieldset", { className: "filter-group" }, [
      el("legend", { text: "Fuel type" }),
      ...FUELS.map((fuel) => checkbox("fuel", fuel.id, fuel.label, state.fuels.includes(fuel.id))),
    ]),
    el("fieldset", { className: "filter-group" }, [
      el("legend", { text: "Price" }),
      ...BANDS.map((band) =>
        checkbox("band", band.id, band.label, state.bands.includes(band.id), [
          el("span", { className: "sr-only", text: band.hint }),
        ]),
      ),
    ]),
    el("fieldset", { className: "filter-group" }, [
      el("legend", { text: "Rating" }),
      el("label", { className: "radio" }, [
        el("input", { type: "radio", name: "rating", value: "0", ...(state.rating === 0 ? { checked: true } : {}) }),
        " Any rating",
      ]),
      ...[4, 3, 2, 1].map((value) =>
        el("label", { className: "radio" }, [
          el("input", {
            type: "radio",
            name: "rating",
            value: String(value),
            ...(state.rating === value ? { checked: true } : {}),
          }),
          ` ${value}+ stars`,
        ]),
      ),
    ]),
    el("button", {
      className: "btn btn-secondary btn-block",
      type: "button",
      dataset: { reset: "" },
      text: "Reset filters",
    }),
  );
}

function card(product) {
  const saved = isFavourite(product.id);
  const href = productHref(product.id);
  return el("article", { className: "card" }, [
    el("a", { className: "card-media", href }, [
      el("img", {
        src: safeImageSrc(product.images[0].src),
        alt: product.images[0].alt,
        width: "640",
        height: "400",
        loading: "lazy",
      }),
    ]),
    el("div", { className: "card-body" }, [
      el("div", { className: "meta-row" }, [
        el("span", { className: "chip", text: String(product.year) }),
        el("span", { className: "chip", text: fuelLabel(product.fuel) }),
        el("span", { className: "chip", text: colourLabel(product.colour) }),
      ]),
      el("h3", {}, [el("a", { href, text: product.name })]),
      el("p", { className: "stars", "aria-label": `${product.rating} out of 5 stars` }, [
        `${stars(product.rating)} `,
        el("span", { text: product.rating.toFixed(1) }),
      ]),
      el("div", { className: "price-row" }, [
        el("span", { className: "price", text: formatMoney(product.price) }),
        product.compareAt ? el("span", { className: "compare", text: formatMoney(product.compareAt) }) : null,
      ]),
      el("div", { className: "card-actions" }, [
        el("a", { className: "btn", href, text: "Details" }),
        el("button", {
          className: "btn btn-secondary",
          type: "button",
          dataset: { add: product.id },
          text: "Add to cart",
        }),
        el("button", {
          className: "icon-btn fav-btn",
          type: "button",
          dataset: { fav: product.id },
          "aria-pressed": String(saved),
          "aria-label": saved ? "Remove from favourites" : "Save to favourites",
          text: "♥",
        }),
      ]),
    ]),
  ]);
}

function render() {
  const filtered = sorted(products.filter(matches));
  const pages = Math.max(1, Math.ceil(filtered.length / STORE.pageSize));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * STORE.pageSize;
  const slice = filtered.slice(start, start + STORE.pageSize);

  meta.textContent = filtered.length
    ? `Showing ${start + 1}–${start + slice.length} of ${filtered.length} cars`
    : "No cars match those filters";

  clear(grid);
  if (slice.length) {
    slice.forEach((product) => grid.append(card(product)));
  } else {
    grid.append(
      el("div", { className: "empty" }, [
        el("h2", { text: "Nothing on the lot for that search" }),
        el("p", { text: "Try clearing a colour or fuel filter, or search for Civic, Tesla, or hybrid." }),
      ]),
    );
  }

  clear(pager);
  if (pages > 1) {
    for (let page = 1; page <= pages; page += 1) {
      const button = el("button", {
        type: "button",
        className: "btn btn-secondary",
        text: String(page),
        ...(page === state.page ? { "aria-current": "page" } : {}),
      });
      button.addEventListener("click", () => {
        state.page = page;
        writeUrl();
        render();
        grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      pager.append(button);
    }
  }

  writeUrl();
}

function syncFromForm() {
  const data = new FormData(form);
  state.colours = data.getAll("colour");
  state.fuels = data.getAll("fuel");
  state.bands = data.getAll("band");
  state.rating = Number(data.get("rating") || 0);
  state.page = 1;
  render();
}

paramsFromUrl();
search.value = state.q;
sort.replaceChildren(
  ...SORTS.map((item) => el("option", { value: item.id, text: item.label })),
);
sort.value = state.sort;
renderFilters();
render();

form.addEventListener("change", syncFromForm);
form.addEventListener("click", (event) => {
  if (event.target.closest("[data-reset]")) {
    state.q = "";
    state.colours = [];
    state.fuels = [];
    state.bands = [];
    state.rating = 0;
    state.sort = "latest";
    state.page = 1;
    search.value = "";
    sort.value = "latest";
    renderFilters();
    render();
  }
});

search.addEventListener("input", () => {
  state.q = search.value.trim();
  state.page = 1;
  render();
});

sort.addEventListener("change", () => {
  state.sort = sort.value;
  state.page = 1;
  render();
});

grid.addEventListener("click", (event) => {
  const add = event.target.closest("[data-add]");
  const fav = event.target.closest("[data-fav]");
  if (add) {
    addToCart(add.dataset.add);
    toast("Added to cart");
  }
  if (fav) {
    const saved = toggleFavourite(fav.dataset.fav);
    fav.setAttribute("aria-pressed", String(saved));
    fav.setAttribute("aria-label", saved ? "Remove from favourites" : "Save to favourites");
    toast(saved ? "Saved to favourites" : "Removed from favourites");
  }
});

document.querySelector("[data-filter-toggle]")?.addEventListener("click", (event) => {
  const open = form.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
  event.currentTarget.textContent = open ? "Hide filters" : "Show filters";
});
