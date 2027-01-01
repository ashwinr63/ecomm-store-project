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

function renderFilters() {
  form.innerHTML = `
    <h2>Filters</h2>
    <fieldset class="filter-group">
      <legend>Colour</legend>
      ${COLOURS.map(
        (colour) => `
        <label class="check">
          <input type="checkbox" name="colour" value="${colour.id}" ${state.colours.includes(colour.id) ? "checked" : ""}>
          <span class="swatch" style="background:${colour.swatch}"></span>
          ${colour.label}
        </label>`,
      ).join("")}
    </fieldset>
    <fieldset class="filter-group">
      <legend>Fuel type</legend>
      ${FUELS.map(
        (fuel) => `
        <label class="check">
          <input type="checkbox" name="fuel" value="${fuel.id}" ${state.fuels.includes(fuel.id) ? "checked" : ""}>
          ${fuel.label}
        </label>`,
      ).join("")}
    </fieldset>
    <fieldset class="filter-group">
      <legend>Price</legend>
      ${BANDS.map(
        (band) => `
        <label class="check">
          <input type="checkbox" name="band" value="${band.id}" ${state.bands.includes(band.id) ? "checked" : ""}>
          ${band.label} <span class="sr-only">${band.hint}</span>
        </label>`,
      ).join("")}
    </fieldset>
    <fieldset class="filter-group">
      <legend>Rating</legend>
      <label class="radio"><input type="radio" name="rating" value="0" ${state.rating === 0 ? "checked" : ""}> Any rating</label>
      ${[4, 3, 2, 1]
        .map(
          (value) => `
        <label class="radio">
          <input type="radio" name="rating" value="${value}" ${state.rating === value ? "checked" : ""}>
          ${value}+ stars
        </label>`,
        )
        .join("")}
    </fieldset>
    <button class="btn btn-secondary btn-block" type="button" data-reset>Reset filters</button>
  `;
}

function card(product) {
  const saved = isFavourite(product.id);
  return `
    <article class="card">
      <a class="card-media" href="product.html?id=${product.id}">
        <img src="${product.images[0].src}" alt="${product.images[0].alt}" width="640" height="400" loading="lazy">
      </a>
      <div class="card-body">
        <div class="meta-row">
          <span class="chip">${product.year}</span>
          <span class="chip">${fuelLabel(product.fuel)}</span>
          <span class="chip">${colourLabel(product.colour)}</span>
        </div>
        <h3><a href="product.html?id=${product.id}">${product.name}</a></h3>
        <p class="stars" aria-label="${product.rating} out of 5 stars">${stars(product.rating)} <span>${product.rating.toFixed(1)}</span></p>
        <div class="price-row">
          <span class="price">${formatMoney(product.price)}</span>
          ${product.compareAt ? `<span class="compare">${formatMoney(product.compareAt)}</span>` : ""}
        </div>
        <div class="card-actions">
          <a class="btn" href="product.html?id=${product.id}">Details</a>
          <button class="btn btn-secondary" type="button" data-add="${product.id}">Add to cart</button>
          <button class="icon-btn fav-btn" type="button" data-fav="${product.id}" aria-pressed="${saved}" aria-label="${saved ? "Remove from favourites" : "Save to favourites"}">♥</button>
        </div>
      </div>
    </article>
  `;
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

  grid.innerHTML = slice.length
    ? slice.map(card).join("")
    : `<div class="empty"><h2>Nothing on the lot for that search</h2><p>Try clearing a colour or fuel filter, or search for Civic, Tesla, or hybrid.</p></div>`;

  pager.innerHTML = "";
  if (pages > 1) {
    for (let page = 1; page <= pages; page += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-secondary";
      button.textContent = String(page);
      if (page === state.page) button.setAttribute("aria-current", "page");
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
sort.innerHTML = SORTS.map((item) => `<option value="${item.id}">${item.label}</option>`).join("");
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
