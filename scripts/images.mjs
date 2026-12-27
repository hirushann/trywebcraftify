// Makes the pictures in public/wc that the site uses.
// Run it after you replace a photo or the logo:  npm run images
//
//   scripts/photos/colombo.jpg, warehouse.jpg  ->  public/wc/colombo-960.webp, -1600, -2400 (and the same for warehouse)
//   public/wc/logo.webp, logo-dark.webp        ->  public/wc/logo-340.webp, -520 (and the same for logo-dark)
import { readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const out = join(process.cwd(), "public", "wc");
const photos = join(process.cwd(), "scripts", "photos");

const say = (name, info) => console.log(name, `${Math.round(info.size / 1024)} KB`);

for (const file of readdirSync(photos)) {
  if (!/\.jpe?g$/.test(file)) continue;
  for (const width of [960, 1600, 2400]) {
    const name = file.replace(/\.jpe?g$/, `-${width}.webp`);
    // the largest copy is only seen behind a soft wash or on very wide screens, so it can be lighter
    const quality = width === 2400 ? 62 : 72;
    say(name, await sharp(join(photos, file)).resize({ width, withoutEnlargement: true }).webp({ quality, effort: 6 }).toFile(join(out, name)));
  }
}

for (const file of readdirSync(out)) {
  if (!/^logo(-dark)?\.webp$/.test(file)) continue;
  for (const width of [340, 520]) {
    const name = file.replace(/\.webp$/, `-${width}.webp`);
    say(name, await sharp(join(out, file)).resize({ width }).webp({ quality: 86, alphaQuality: 100, effort: 6, smartSubsample: true }).toFile(join(out, name)));
  }
}
