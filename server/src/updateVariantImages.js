import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const VARIANT_MAP = {
  'aether-quietpro-wireless-headphones': {
    images: [
      '/images/product-headphones.jpg',
      '/images/product-headphones-slate.jpg',
      '/images/product-headphones-midnight.jpg',
    ],
    colorImages: {
      'Pearl White': '/images/product-headphones.jpg',
      'Slate Gray': '/images/product-headphones-slate.jpg',
      Midnight: '/images/product-headphones-midnight.jpg',
    },
  },
  'nordic-chrono-titanium-smartwatch': {
    images: [
      '/images/product-watch.jpg',
      '/images/product-watch-obsidian.jpg',
      '/images/product-watch-mist-blue.jpg',
    ],
    colorImages: {
      'Titanium Stone': '/images/product-watch.jpg',
      Obsidian: '/images/product-watch-obsidian.jpg',
      'Mist Blue': '/images/product-watch-mist-blue.jpg',
    },
  },
  'cloudstep-low-leather-sneakers': {
    images: [
      '/images/product-sneakers.jpg',
      '/images/product-sneakers-chalk.jpg',
      '/images/product-sneakers-stone.jpg',
    ],
    colorImages: {
      'White / Sand': '/images/product-sneakers.jpg',
      Chalk: '/images/product-sneakers-chalk.jpg',
      Stone: '/images/product-sneakers-stone.jpg',
    },
  },
  'solis-structured-tote-backpack': {
    images: [
      '/images/product-backpack.jpg',
      '/images/product-backpack-charcoal.jpg',
      '/images/product-backpack-ivory.jpg',
    ],
    colorImages: {
      'Warm Taupe': '/images/product-backpack.jpg',
      Charcoal: '/images/product-backpack-charcoal.jpg',
      Ivory: '/images/product-backpack-ivory.jpg',
    },
  },
  'kanso-electric-pour-over-kettle': {
    images: ['/images/product-kettle.jpg', '/images/product-kettle-white.jpg'],
    colorImages: {
      'Matte Cream': '/images/product-kettle.jpg',
      'Pure White': '/images/product-kettle-white.jpg',
    },
  },
  'lumiglow-vitamin-c-botanical-serum': {
    images: ['/images/product-serum.jpg'],
    colorImages: {
      Standard: '/images/product-serum.jpg',
    },
  },
  'monolith-mini-portable-speaker': {
    images: ['/images/product-speaker.jpg', '/images/product-speaker-chalk.jpg'],
    colorImages: {
      'Stone Gray': '/images/product-speaker.jpg',
      'Chalk White': '/images/product-speaker-chalk.jpg',
    },
  },
  'aurelia-polarized-sunglasses': {
    images: ['/images/product-sunglasses.jpg', '/images/product-sunglasses-champagne.jpg'],
    colorImages: {
      'Tortoiseshell / Gold': '/images/product-sunglasses.jpg',
      Champagne: '/images/product-sunglasses-champagne.jpg',
    },
  },
  'oslo-cashmere-knit-crewneck': {
    images: [
      '/images/product-sweater.jpg',
      '/images/product-sweater-mist-gray.jpg',
      '/images/product-sweater-navy.jpg',
    ],
    colorImages: {
      'Heather Oatmeal': '/images/product-sweater.jpg',
      'Mist Gray': '/images/product-sweater-mist-gray.jpg',
      Navy: '/images/product-sweater-navy.jpg',
    },
  },
  'arc-architectural-desk-lamp': {
    images: ['/images/product-lamp.jpg', '/images/product-lamp-sand.jpg'],
    colorImages: {
      'White / Brass': '/images/product-lamp.jpg',
      'Sand / Brass': '/images/product-lamp-sand.jpg',
    },
  },
  'zenflow-yoga-mat-flask-set': {
    images: ['/images/product-yoga.jpg', '/images/product-yoga-stone.jpg'],
    colorImages: {
      'Sage Mist': '/images/product-yoga.jpg',
      'Stone Gray': '/images/product-yoga-stone.jpg',
    },
  },
  'keycraft-75-wireless-mechanical-keyboard': {
    images: ['/images/product-keyboard.jpg', '/images/product-keyboard-chalk.jpg'],
    colorImages: {
      'Silver / Slate Blue': '/images/product-keyboard.jpg',
      'Chalk White': '/images/product-keyboard-chalk.jpg',
    },
  },
};

async function run() {
  await connectDB();
  let updated = 0;
  for (const [slug, cfg] of Object.entries(VARIANT_MAP)) {
    const res = await Product.updateOne(
      { slug },
      {
        $set: {
          images: cfg.images,
          'variants.colorImages': cfg.colorImages,
        },
      }
    );
    if (res.matchedCount > 0) {
      updated += 1;
      console.log(`Updated ${slug}: ${cfg.images.length} images`);
    }
  }
  console.log(`\nDone! Updated ${updated} products with color variant images.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
