// Copies the Eudoxus Sans TTFs from src/fonts to public/fonts/eudoxus with plain names,
// so Remotion Studio / renders can load them with staticFile().
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("src/fonts");
const target = resolve("public/fonts/eudoxus");
mkdirSync(target, { recursive: true });

let copied = 0;
for (const file of readdirSync(source)) {
  const match = /^EudoxusSans-([A-Za-z]+)-[A-Za-z0-9]+\.ttf$/.exec(file);
  if (!match) continue;
  copyFileSync(resolve(source, file), resolve(target, `EudoxusSans-${match[1]}.ttf`));
  copied++;
}
console.log(`Copied ${copied} Eudoxus Sans files to public/fonts/eudoxus`);
