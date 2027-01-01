import "../css/main.css";
import { colourLabel, formatMoney, fuelLabel, getProduct, products } from "./data.js";
import { addToCart, isFavourite, toggleFavourite } from "./store.js";
import { mountChrome, stars, toast } from "./chrome.js";
import { el, productHref, safeImageSrc } from "./dom.js";

mountChrome();

const root = document.querySelector("[data-product]");
const relatedRoot = document.querySelector("[data-related]");
const id = new URLSearchParams(location.search).get("id");
const product = id ? getProduct(id) : null;

if (!product) {
  document.title = "Car not found · Shelby Auto Company";
  root.replaceChildren(
    el("div", { className: "empty" }, [
      el("h1", { text: "That car is no longer on the lot" }),
      el("p", { text: "The listing may have sold, or the link is incomplete. Browse the current inventory instead." }),
      el("p", {}, [el("a", { className: "btn", href: "index.html", text: "Back to inventory" })]),
    ]),
  );
} else {
  document.title = `${product.name} · Shelby Auto Company`;
  const saved = isFavourite(product.id);
  const mainImage = product.images[0];

  root.replaceChildren(
    el("nav", { "aria-label": "Breadcrumb" }, [
      el("a", { href: "index.html", text: "Inventory" }),
      ` / ${product.name}`,
    ]),
    el("div", { className: "product-layout" }, [
      el("div", { className: "gallery" }, [
        el("div", { className: "gallery-main" }, [
          el("img", {
            dataset: { mainImage: "" },
            src: safeImageSrc(mainImage.src),
            alt: mainImage.alt,
            width: "1200",
            height: "750",
          }),
        ]),
        el(
          "div",
          { className: "thumbs", dataset: { thumbs: "" } },
          product.images.map((image, index) =>
            el(
              "button",
              {
                type: "button",
                dataset: { thumb: String(index) },
                "aria-current": String(index === 0),
                "aria-label": `Show photo ${index + 1}`,
              },
              [el("img", { src: safeImageSrc(image.src), alt: "" })],
            ),
          ),
        ),
      ]),
      el("div", {}, [
        el("p", { className: "eyebrow", text: `${product.year} · ${product.body}` }),
        el("h1", { text: product.name }),
        el("p", { className: "stars", "aria-label": `${product.rating} out of 5 stars` }, [
          `${stars(product.rating)} ${product.rating.toFixed(1)} · ${product.reviews} reviews`,
        ]),
        el("div", { className: "price-row" }, [
          el("span", { className: "price", text: formatMoney(product.price) }),
          product.compareAt ? el("span", { className: "compare", text: formatMoney(product.compareAt) }) : null,
        ]),
        el("p", { text: product.description }),
        el("div", { className: "meta-row" }, [
          ...product.fuels.map((fuel) => el("span", { className: "chip", text: fuelLabel(fuel) })),
          el("span", { className: "chip", text: colourLabel(product.colour) }),
        ]),
        el("div", { className: "card-actions product-actions" }, [
          el("button", { className: "btn", type: "button", dataset: { add: "" }, text: "Add to cart" }),
          el("button", {
            className: "btn btn-secondary fav-btn",
            type: "button",
            dataset: { fav: "" },
            "aria-pressed": String(saved),
            text: saved ? "Saved" : "Save",
          }),
          el("a", { className: "btn btn-secondary", href: "checkout.html", text: "Demo checkout" }),
        ]),
        el("table", { className: "specs" }, [
          el("tbody", {}, [
            specRow("Mileage", `${product.mileage.toLocaleString()} km`),
            specRow("Transmission", product.transmission),
            specRow("Drivetrain", product.drivetrain),
            specRow("Seats", String(product.seats)),
            specRow("Fuel", product.fuels.map(fuelLabel).join(", ")),
            specRow("Colour", colourLabel(product.colour)),
          ]),
        ]),
        el("h2", { text: "Highlights" }),
        el(
          "ul",
          { className: "highlights" },
          product.highlights.map((item) => el("li", { text: item })),
        ),
      ]),
    ]),
  );

  root.querySelector("[data-thumbs]")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-thumb]");
    if (!button) return;
    const image = product.images[Number(button.dataset.thumb)];
    const main = root.querySelector("[data-main-image]");
    main.src = safeImageSrc(image.src);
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

  relatedRoot.replaceChildren();
  if (related.length) {
    relatedRoot.append(
      el("h2", { text: "More from the lot" }),
      el(
        "div",
        { className: "grid" },
        related.map((item) =>
          el("article", { className: "card" }, [
            el("a", { className: "card-media", href: productHref(item.id) }, [
              el("img", { src: safeImageSrc(item.images[0].src), alt: item.images[0].alt, loading: "lazy" }),
            ]),
            el("div", { className: "card-body" }, [
              el("h3", {}, [el("a", { href: productHref(item.id), text: item.name })]),
              el("p", { className: "price", text: formatMoney(item.price) }),
            ]),
          ]),
        ),
      ),
    );
  }
}

function specRow(label, value) {
  return el("tr", {}, [el("th", { text: label }), el("td", { text: value })]);
}
