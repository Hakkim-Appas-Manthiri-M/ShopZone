import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SIZE_PRICING = {
  'nordic-chrono-titanium-smartwatch': {
    sizePrices: { '41mm': 229.0, '45mm': 279.0 },
    sizeCompareAtPrices: { '41mm': 279.0, '45mm': 339.0 },
  },
  'cloudstep-low-leather-sneakers': {
    sizePrices: { '7': 108.0, '8': 118.0, '9': 128.0, '10': 138.0, '11': 149.0 },
    sizeCompareAtPrices: { '7': 135.0, '8': 145.0, '9': 155.0, '10': 168.0, '11': 180.0 },
  },
  'lumiglow-vitamin-c-botanical-serum': {
    sizePrices: { '30ml': 46.0, '50ml': 74.0 },
    sizeCompareAtPrices: { '30ml': 58.0, '50ml': 92.0 },
  },
  'oslo-cashmere-knit-crewneck': {
    sizePrices: { XS: 129.0, S: 139.0, M: 148.0, L: 168.0, XL: 189.0 },
    sizeCompareAtPrices: { XS: 162.0, S: 174.0, M: 185.0, L: 210.0, XL: 236.0 },
  },
};

async function run() {
  await connectDB();
  let updated = 0;
  for (const [slug, cfg] of Object.entries(SIZE_PRICING)) {
    const res = await Product.updateOne(
      { slug },
      {
        $set: {
          'variants.sizePrices': cfg.sizePrices,
          'variants.sizeCompareAtPrices': cfg.sizeCompareAtPrices,
        },
      }
    );
    if (res.matchedCount > 0) {
      updated += 1;
      console.log(`Updated ${slug}:`, cfg.sizePrices);
    }
  }
  console.log(`\nDone! Updated ${updated} multi-size products with dynamic pricing.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
