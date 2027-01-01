import { defineConfig } from "vite";
import { resolve } from "node:path";

const root = import.meta.dirname;

export default defineConfig({
  base: "/",
  build: {
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        product: resolve(root, "product.html"),
        cart: resolve(root, "cart.html"),
        checkout: resolve(root, "checkout.html"),
        favourites: resolve(root, "favourites.html"),
        about: resolve(root, "about.html"),
        contact: resolve(root, "contact.html"),
        notFound: resolve(root, "404.html"),
      },
    },
  },
});
