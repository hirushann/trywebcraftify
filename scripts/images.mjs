// Makes the lighter copies of the pictures in public/wc, for phones.
// Run it after you replace a still or the logo:  npm run images
import { readdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const dir = join(process.cwd(), "public", "wc");
const jobs = [
  { match: /^still-[a-z]+\.webp$/, widths: [960, 1400], options: { quality: 80, effort: 6 } },
  { match: /^logo(-dark)?\.webp$/, widths: [340, 520], options: { quality: 86, alphaQuality: 100, effort: 6, smartSubsample: true } },
];

for (const file of readdirSync(dir)) {
  const job = jobs.find((j) => j.match.test(file));
  if (!job) continue;
  for (const width of job.widths) {
    const out = file.replace(/\.webp$/, `-${width}.webp`);
    const info = await sharp(join(dir, file)).resize({ width }).webp(job.options).toFile(join(dir, out));
    console.log(out, `${Math.round(info.size / 1024)} KB`);
  }
}
