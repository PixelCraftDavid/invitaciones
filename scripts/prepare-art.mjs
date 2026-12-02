import sharp from 'sharp';
for (const name of ['club-v3', 'cherry-v3', 'orbit-v3', 'wedding-atelier']) {
  const result = await sharp(`public/art/${name}.png`).resize(900).webp({ quality: 88 }).toFile(`public/art/${name}.webp`);
  console.log(`${name}.webp · ${result.size} bytes`);
}
