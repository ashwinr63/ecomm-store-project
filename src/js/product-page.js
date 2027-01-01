import "../css/main.css";
import { colourLabel, formatMoney, fuelLabel, getProduct, products } from "./data.js";
import { addToCart, isFavourite, toggleFavourite } from "./store.js";
import { mountChrome, stars, toast } from "./chrome.js";

mountChrome();

const root = document.querySelector("[data-product]");
const relatedRoot = document.querySelector("[data-related]");
const id = new URLSearchParams(location.search).get("id");
const product = id ? getProduct(id) : null;

if (!product) {
  document.title = "Car not found · Shelby Auto Company";
  root.innerHTML = `
    <div class="empty">
      <h1>That car is no longer on the lot</h1>
      <p>The listing may have sold, or the link is incomplete. Browse the current inventory instead.</p>
      <p><a class="btn" href="index.html">Back to inventory</a></p>
    </div>
  `;
} else {
  document.title = `${product.name} · Shelby Auto Company`;
  const saved = isFavourite(product.id);
  root.innerHTML = `
    <nav aria-label="Breadcrumb"><a href="index.html">Inventory</a> / ${product.name}</nav>
    <div class="product-layout">
      <div class="gallery">
        <div class="gallery-main">
          <img data-main-image src="${product.images[0].src}" alt="${product.images[0].alt}" width="1200" height="750">
        </div>
        <div class="thumbs" data-thumbs>
          ${product.images
            .map(
              (image, index) => `
            <button type="button" data-thumb="${index}" aria-current="${index === 0}" aria-label="Show photo ${index + 1}">
              <img src="${image.src}" alt="">
            </button>`,
            )
            .join("")}
        </div>
      </div>
      <div>
        <p class="eyebrow">${product.year} · ${product.body}</p>
        <h1>${product.name}</h1>
        <p class="stars" aria-label="${product.rating} out of 5 stars">${stars(product.rating)} ${product.rating.toFixed(1)} · ${product.reviews} reviews</p>
        <div class="price-row">
          <span class="price">${formatMoney(product.price)}</span>
          ${product.compareAt ? `<span class="compare">${formatMoney(product.compareAt)}</span>` : ""}
        </div>
        <p>${product.description}</p>
        <div class="meta-row">
          ${product.fuels.map((fuel) => `<span class="chip">${fuelLabel(fuel)}</span>`).join("")}
          <span class="chip">${colourLabel(product.colour)}</span>
        </div>
        <div class="card-actions" style="margin:18px 0">
          <button class="btn" type="button" data-add>Add to cart</button>
          <button class="btn btn-secondary fav-btn" type="button" data-fav aria-pressed="${saved}">${saved ? "Saved" : "Save"}</button>
          <a class="btn btn-secondary" href="checkout.html">Demo checkout</a>
        </div>
        <table class="specs">
          <tbody>
            <tr><th>Mileage</th><td>${product.mileage.toLocaleString()} km</td></tr>
            <tr><th>Transmission</th><td>${product.transmission}</td></tr>
            <tr><th>Drivetrain</th><td>${product.drivetrain}</td></tr>
            <tr><th>Seats</th><td>${product.seats}</td></tr>
            <tr><th>Fuel</th><td>${product.fuels.map(fuelLabel).join(", ")}</td></tr>
            <tr><th>Colour</th><td>${colourLabel(product.colour)}</td></tr>
          </tbody>
        </table>
        <h2>Highlights</h2>
        <ul class="highlights">${product.highlights.map((item) => `<li>${item}</li>`).join("")}</ul>
      </div>
    </div>
  `;

  root.querySelector("[data-thumbs]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-thumb]");
    if (!button) return;
    const image = product.images[Number(button.dataset.thumb)];
    const main = root.querySelector("[data-main-image]");
    main.src = image.src;
    main.alt = image.alt;
    root.querySelectorAll("[data-thumb]").forEach((thumb) => {
      thumb.setAttribute("aria-current", String(thumb === button));
    });
  });

  root.querySelector("[data-add]")?.addEventListener("click", () => {
    addToCart(product.id);
    toast("Added to cart");
  });

  root.querySelector("[data-fav]")?.addEventListener("click", (event) => {
    const nowSaved = toggleFavourite(product.id);
    event.currentTarget.setAttribute("aria-pressed", String(nowSaved));
    event.currentTarget.textContent = nowSaved ? "Saved" : "Save";
    toast(nowSaved ? "Saved to favourites" : "Removed from favourites");
  });

  const related = products
    .filter((item) => item.id !== product.id && (item.fuel === product.fuel || item.make === product.make))
    .slice(0, 3);

  relatedRoot.innerHTML = related.length
    ? `<h2>More from the lot</h2>
       <div class="grid">
         ${related
           .map(
             (item) => `
           <article class="card">
             <a class="card-media" href="product.html?id=${item.id}">
               <img src="${item.images[0].src}" alt="${item.images[0].alt}" loading="lazy">
             </a>
             <div class="card-body">
               <h3><a href="product.html?id=${item.id}">${item.name}</a></h3>
               <p class="price">${formatMoney(item.price)}</p>
             </div>
           </article>`,
           )
           .join("")}
       </div>`
    : "";
}
