const CART_KEY = "shelby-auto-cart";
const FAV_KEY = "shelby-auto-favourites";
const ORDER_KEY = "shelby-auto-last-order";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("shelby:store"));
}

export function getCart() {
  const items = read(CART_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

export function addToCart(id, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });
  write(CART_KEY, cart);
}

export function setQty(id, qty) {
  const next = getCart()
    .map((item) => (item.id === id ? { ...item, qty } : item))
    .filter((item) => item.qty > 0);
  write(CART_KEY, next);
}

export function removeFromCart(id) {
  write(
    CART_KEY,
    getCart().filter((item) => item.id !== id),
  );
}

export function clearCart() {
  write(CART_KEY, []);
}

export function getFavourites() {
  const items = read(FAV_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function isFavourite(id) {
  return getFavourites().includes(id);
}

export function toggleFavourite(id) {
  const current = getFavourites();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  write(FAV_KEY, next);
  return next.includes(id);
}

export function saveOrder(order) {
  write(ORDER_KEY, order);
}

export function getLastOrder() {
  return read(ORDER_KEY, null);
}
