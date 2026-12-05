import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const source = join(root, "..", "src", "components");
const output = join(root, "..", "dist", "components");

mkdirSync(output, { recursive: true });
for (const file of readdirSync(source)) {
  if (file.endsWith(".css")) {
    copyFileSync(join(source, file), join(output, file));
  }
}
