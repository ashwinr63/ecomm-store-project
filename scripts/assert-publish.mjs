import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const publishDir = "dist";
const blockedNames = new Set(["README.md", "README", ".env", "package.json", "package-lock.json", "netlify.toml"]);

function walk(dir, found) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path, found);
      continue;
    }
    if (blockedNames.has(name) || name.startsWith(".env.") || name.endsWith(".map")) {
      found.push(relative(publishDir, path));
    }
  }
}

const found = [];
walk(publishDir, found);

if (found.length) {
  console.error("Publish directory contains non-site files:");
  for (const file of found) console.error(`- ${file}`);
  process.exit(1);
}
