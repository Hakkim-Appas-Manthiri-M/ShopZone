import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';

dotenv.config();

const sampleProducts = [
  {
    name: 'Aether QuietPro Wireless Headphones',
    slug: 'aether-quietpro-wireless-headphones',
    description:
      'Engineered with hybrid active noise cancellation, 40mm custom acoustic drivers, and plush memory-foam ear cushions. Enjoy up to 42 hours of crisp studio-grade sound on a single charge.',
    price: 189.0,
    compareAtPrice: 249.0,
    category: 'Electronics',
    brand: 'Aether Audio',
    images: ['/images/product-headphones.jpg', '/images/product-headphones-slate.jpg', '/images/product-headphones-midnight.jpg'],
    stock: 28,
    sku: 'SZ-EL-101',
    variants: {
      colors: ['Pearl White', 'Slate Gray', 'Midnight'],
      sizes: ['Standard'],
      colorImages: {
        'Pearl White': '/images/product-headphones.jpg',
        'Slate Gray': '/images/product-headphones-slate.jpg',
        Midnight: '/images/product-headphones-midnight.jpg',
      },
    },
    specs: [
      { label: 'Battery Life', value: '42 Hours (ANC on)' },
      { label: 'Connectivity', value: 'Bluetooth 5.4 & USB-C' },
      { label: 'Weight', value: '248g' },
      { label: 'Warranty', value: '2 Years' },
    ],
    rating: 4.9,
    numReviews: 2,
    isFeatured: true,
    tags: ['audio', 'wireless', 'noise-cancelling', 'bestseller'],
  },
  {
    name: 'Nordic Chrono Titanium Smartwatch',
    slug: 'nordic-chrono-titanium-smartwatch',
    description:
      'Lightweight brushed titanium bezel paired with a sapphire-grade display. Tracks heart rate, sleep stages, blood oxygen, and 100+ workouts with effortless 7-day battery endurance.',
    price: 229.0,
    compareAtPrice: 279.0,
    category: 'Electronics',
    brand: 'Nordic Tech',
    images: ['/images/product-watch.jpg', '/images/product-watch-obsidian.jpg', '/images/product-watch-mist-blue.jpg'],
    stock: 19,
    sku: 'SZ-EL-102',
    variants: {
      colors: ['Titanium Stone', 'Obsidian', 'Mist Blue'],
      sizes: ['41mm', '45mm'],
      colorImages: {
        'Titanium Stone': '/images/product-watch.jpg',
        Obsidian: '/images/product-watch-obsidian.jpg',
        'Mist Blue': '/images/product-watch-mist-blue.jpg',
      },
      sizePrices: { '41mm': 229.0, '45mm': 279.0 },
      sizeCompareAtPrices: { '41mm': 279.0, '45mm': 339.0 },
    },
    specs: [
      { label: 'Case Material', value: 'Brushed Titanium' },
      { label: 'Water Resistance', value: '5 ATM (50m)' },
      { label: 'Battery', value: 'Up to 7 days' },
      { label: 'Compatibility', value: 'iOS & Android' },
    ],
    rating: 4.8,
    numReviews: 2,
    isFeatured: true,
    tags: ['wearable', 'fitness', 'smartwatch'],
  },
  {
    name: 'CloudStep Low Leather Sneakers',
    slug: 'cloudstep-low-leather-sneakers',
    description:
      'Crafted from full-grain supple leather with soft sand-beige suede overlays and a dual-density cushioned footbed. Timeless silhouette designed for effortless all-day wear.',
    price: 118.0,
    compareAtPrice: 145.0,
    category: 'Fashion',
    brand: 'Vero Atelier',
    images: ['/images/product-sneakers.jpg', '/images/product-sneakers-chalk.jpg', '/images/product-sneakers-stone.jpg'],
    stock: 34,
    sku: 'SZ-FA-201',
    variants: {
      colors: ['White / Sand', 'Chalk', 'Stone'],
      sizes: ['7', '8', '9', '10', '11'],
      colorImages: {
        'White / Sand': '/images/product-sneakers.jpg',
        Chalk: '/images/product-sneakers-chalk.jpg',
        Stone: '/images/product-sneakers-stone.jpg',
      },
      sizePrices: { '7': 108.0, '8': 118.0, '9': 128.0, '10': 138.0, '11': 149.0 },
      sizeCompareAtPrices: { '7': 135.0, '8': 145.0, '9': 155.0, '10': 168.0, '11': 180.0 },
    },
    specs: [
      { label: 'Upper', value: 'Full-grain leather & suede' },
      { label: 'Outsole', value: 'Vulcanized natural rubber' },
      { label: 'Insole', value: 'Breathable Ortholite foam' },
    ],
    rating: 4.7,
    numReviews: 1,
    isFeatured: true,
    tags: ['shoes', 'minimal', 'leather'],
  },
  {
    name: 'Solis Structured Tote Backpack',
    slug: 'solis-structured-tote-backpack',
    description:
      'Versatile everyday carry crafted from pebbled cruelty-free vegan leather. Features a padded 15-inch laptop sleeve, hidden passport pocket, and convertible tote-to-backpack straps.',
    price: 94.0,
    compareAtPrice: 120.0,
    category: 'Accessories',
    brand: 'Solis Goods',
    images: ['/images/product-backpack.jpg', '/images/product-backpack-charcoal.jpg', '/images/product-backpack-ivory.jpg'],
    stock: 22,
    sku: 'SZ-AC-301',
    variants: {
      colors: ['Warm Taupe', 'Charcoal', 'Ivory'],
      sizes: ['18L'],
      colorImages: {
        'Warm Taupe': '/images/product-backpack.jpg',
        Charcoal: '/images/product-backpack-charcoal.jpg',
        Ivory: '/images/product-backpack-ivory.jpg',
      },
    },
    specs: [
      { label: 'Capacity', value: '18 Liters' },
      { label: 'Laptop Sleeve', value: 'Fits up to 15.6"' },
      { label: 'Material', value: 'Water-resistant vegan leather' },
    ],
    rating: 4.8,
    numReviews: 1,
    isFeatured: true,
    tags: ['bag', 'commute', 'travel'],
  },
  {
    name: 'Kanso Electric Pour-Over Kettle',
    slug: 'kanso-electric-pour-over-kettle',
    description:
      'Precision gooseneck spout with variable temperature control from 140°F to 212°F and a 60-minute hold timer. Finished in matte ceramic cream with a sustainably sourced oak handle.',
    price: 109.0,
    compareAtPrice: null,
    category: 'Home & Living',
    brand: 'Kanso Home',
    images: ['/images/product-kettle.jpg', '/images/product-kettle-white.jpg'],
    stock: 15,
    sku: 'SZ-HL-401',
    variants: {
      colors: ['Matte Cream', 'Pure White'],
      sizes: ['0.9L'],
      colorImages: {
        'Matte Cream': '/images/product-kettle.jpg',
        'Pure White': '/images/product-kettle-white.jpg',
      },
    },
    specs: [
      { label: 'Capacity', value: '900 ml' },
      { label: 'Power', value: '1200W Quick Boil' },
      { label: 'Handle', value: 'Solid White Oak' },
    ],
    rating: 4.9,
    numReviews: 1,
    isFeatured: true,
    tags: ['coffee', 'kitchen', 'ceramic'],
  },
  {
    name: 'LumiGlow Vitamin C Botanical Serum',
    slug: 'lumiglow-vitamin-c-botanical-serum',
    description:
      'Lightweight brightening daily serum powered by 15% stabilized vitamin C, hyaluronic acid, and cold-pressed botanical extracts for visibly radiant, hydrated skin.',
    price: 46.0,
    compareAtPrice: 58.0,
    category: 'Beauty',
    brand: 'LumiGlow',
    images: ['/images/product-serum.jpg'],
    stock: 48,
    sku: 'SZ-BE-501',
    variants: {
      colors: ['Standard'],
      sizes: ['30ml', '50ml'],
      sizePrices: { '30ml': 46.0, '50ml': 74.0 },
      sizeCompareAtPrices: { '30ml': 58.0, '50ml': 92.0 },
    },
    specs: [
      { label: 'Skin Type', value: 'All skin types' },
      { label: 'Key Actives', value: '15% Vitamin C + Hyaluronic Acid' },
      { label: 'Formula', value: 'Vegan, fragrance-free' },
    ],
    rating: 4.8,
    numReviews: 1,
    isFeatured: true,
    tags: ['skincare', 'serum', 'clean-beauty'],
  },
  {
    name: 'Monolith Mini Portable Speaker',
    slug: 'monolith-mini-portable-speaker',
    description:
      'Room-filling 360° acoustic clarity inside a pocket-friendly anodized aluminum body. Splashproof IP67 rating and 16-hour battery make it ideal for home or outdoors.',
    price: 79.0,
    compareAtPrice: 99.0,
    category: 'Electronics',
    brand: 'Aether Audio',
    images: ['/images/product-speaker.jpg', '/images/product-speaker-chalk.jpg'],
    stock: 9,
    sku: 'SZ-EL-103',
    variants: {
      colors: ['Stone Gray', 'Chalk White'],
      sizes: ['Compact'],
      colorImages: {
        'Stone Gray': '/images/product-speaker.jpg',
        'Chalk White': '/images/product-speaker-chalk.jpg',
      },
    },
    specs: [
      { label: 'Battery', value: '16 Hours' },
      { label: 'Durability', value: 'IP67 Waterproof' },
      { label: 'Weight', value: '390g' },
    ],
    rating: 4.6,
    numReviews: 1,
    isFeatured: false,
    tags: ['speaker', 'audio', 'portable'],
  },
  {
    name: 'Aurelia Polarized Sunglasses',
    slug: 'aurelia-polarized-sunglasses',
    description:
      'Hand-finished bio-acetate tortoiseshell frames with brushed gold temples and UV400 polarized lenses that eliminate glare while preserving crisp natural colors.',
    price: 68.0,
    compareAtPrice: 85.0,
    category: 'Accessories',
    brand: 'Aurelia Studio',
    images: ['/images/product-sunglasses.jpg', '/images/product-sunglasses-champagne.jpg'],
    stock: 27,
    sku: 'SZ-AC-302',
    variants: {
      colors: ['Tortoiseshell / Gold', 'Champagne'],
      sizes: ['One Size'],
      colorImages: {
        'Tortoiseshell / Gold': '/images/product-sunglasses.jpg',
        Champagne: '/images/product-sunglasses-champagne.jpg',
      },
    },
    specs: [
      { label: 'Lens', value: 'UV400 Polarized CR-39' },
      { label: 'Frame', value: 'Plant-based acetate' },
      { label: 'Includes', value: 'Hard linen travel case' },
    ],
    rating: 4.7,
    numReviews: 1,
    isFeatured: true,
    tags: ['eyewear', 'summer', 'polarized'],
  },
  {
    name: 'Oslo Cashmere Knit Crewneck',
    slug: 'oslo-cashmere-knit-crewneck',
    description:
      'Indulgently soft 100% Grade-A Inner Mongolian cashmere knit in a relaxed modern drape. Breathable warmth built to elevate denim, tailoring, or loungewear.',
    price: 148.0,
    compareAtPrice: 185.0,
    category: 'Fashion',
    brand: 'Vero Atelier',
    images: ['/images/product-sweater.jpg', '/images/product-sweater-mist-gray.jpg', '/images/product-sweater-navy.jpg'],
    stock: 8,
    sku: 'SZ-FA-202',
    variants: {
      colors: ['Heather Oatmeal', 'Mist Gray', 'Navy'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      colorImages: {
        'Heather Oatmeal': '/images/product-sweater.jpg',
        'Mist Gray': '/images/product-sweater-mist-gray.jpg',
        Navy: '/images/product-sweater-navy.jpg',
      },
      sizePrices: { XS: 129.0, S: 139.0, M: 148.0, L: 168.0, XL: 189.0 },
      sizeCompareAtPrices: { XS: 162.0, S: 174.0, M: 185.0, L: 210.0, XL: 236.0 },
    },
    specs: [
      { label: 'Fabric', value: '100% Grade-A Cashmere' },
      { label: 'Fit', value: 'Relaxed classic fit' },
      { label: 'Care', value: 'Hand wash cold / dry clean' },
    ],
    rating: 4.9,
    numReviews: 1,
    isFeatured: true,
    tags: ['knitwear', 'cashmere', 'essentials'],
  },
  {
    name: 'Arc Architectural Desk Lamp',
    slug: 'arc-architectural-desk-lamp',
    description:
      'Sculptural matte white steel dome suspended by a slender brushed brass arm. Touch dimmer offers 3 color temperatures from warm evening glow to crisp daylight focus.',
    price: 89.0,
    compareAtPrice: null,
    category: 'Home & Living',
    brand: 'Kanso Home',
    images: ['/images/product-lamp.jpg', '/images/product-lamp-sand.jpg'],
    stock: 14,
    sku: 'SZ-HL-402',
    variants: {
      colors: ['White / Brass', 'Sand / Brass'],
      sizes: ['Standard'],
      colorImages: {
        'White / Brass': '/images/product-lamp.jpg',
        'Sand / Brass': '/images/product-lamp-sand.jpg',
      },
    },
    specs: [
      { label: 'Brightness', value: '850 Lumens Stepless' },
      { label: 'Color Temp', value: '2700K – 5000K' },
      { label: 'Height', value: '44 cm' },
    ],
    rating: 4.8,
    numReviews: 1,
    isFeatured: false,
    tags: ['lighting', 'workspace', 'minimal'],
  },
  {
    name: 'ZenFlow Yoga Mat & Flask Set',
    slug: 'zenflow-yoga-mat-flask-set',
    description:
      'High-density 6mm natural cork-blend yoga mat with superior grip, paired with a double-wall insulated sage stainless steel 750ml bottle that keeps water cold for 24 hours.',
    price: 72.0,
    compareAtPrice: 92.0,
    category: 'Sports',
    brand: 'ZenFlow',
    images: ['/images/product-yoga.jpg', '/images/product-yoga-stone.jpg'],
    stock: 6,
    sku: 'SZ-SP-601',
    variants: {
      colors: ['Sage Mist', 'Stone Gray'],
      sizes: ['6mm Mat + 750ml'],
      colorImages: {
        'Sage Mist': '/images/product-yoga.jpg',
        'Stone Gray': '/images/product-yoga-stone.jpg',
      },
    },
    specs: [
      { label: 'Mat Dimensions', value: '183cm × 66cm × 6mm' },
      { label: 'Flask Capacity', value: '750ml (BPA-free)' },
      { label: 'Grip', value: 'Non-slip dual texture' },
    ],
    rating: 4.7,
    numReviews: 1,
    isFeatured: false,
    tags: ['yoga', 'fitness', 'wellness'],
  },
  {
    name: 'KeyCraft 75% Wireless Mechanical Keyboard',
    slug: 'keycraft-75-wireless-mechanical-keyboard',
    description:
      'CNC-machined silver aluminum frame with hot-swappable tactile switches, PBT matte off-white keycaps, and seamless Bluetooth multi-device switching across Mac and Windows.',
    price: 139.0,
    compareAtPrice: 169.0,
    category: 'Electronics',
    brand: 'Nordic Tech',
    images: ['/images/product-keyboard.jpg', '/images/product-keyboard-chalk.jpg'],
    stock: 21,
    sku: 'SZ-EL-104',
    variants: {
      colors: ['Silver / Slate Blue', 'Chalk White'],
      sizes: ['75% Layout'],
      colorImages: {
        'Silver / Slate Blue': '/images/product-keyboard.jpg',
        'Chalk White': '/images/product-keyboard-chalk.jpg',
      },
    },
    specs: [
      { label: 'Switches', value: 'Hot-swap Silent Tactile' },
      { label: 'Battery', value: '4000mAh (USB-C)' },
      { label: 'Connectivity', value: 'BT 5.2 / 2.4GHz / Wired' },
    ],
    rating: 4.9,
    numReviews: 1,
    isFeatured: true,
    tags: ['keyboard', 'workspace', 'wireless'],
  },
];

async function seed() {
  await connectDB();

  console.log('Clearing existing products and coupons (preserving user accounts & orders)...');
  await Promise.all([
    Product.deleteMany({}),
    Coupon.deleteMany({}),
  ]);

  console.log('Seeding products...');
  const seededProducts = await Product.insertMany(
    sampleProducts.map((p) => ({
      ...p,
      numReviews: 0,
      reviews: [],
    }))
  );

  console.log('Seeding promo coupons...');
  await Coupon.insertMany([
    {
      code: 'WELCOME10',
      description: '10% off your first order',
      discountType: 'percent',
      discountValue: 10,
      minOrderAmount: 30,
      isActive: true,
    },
    {
      code: 'SAVE25',
      description: '₹25 off orders over ₹150',
      discountType: 'fixed',
      discountValue: 25,
      minOrderAmount: 150,
      isActive: true,
    },
  ]);

  console.log('\nShopZone seed completed successfully!');
  console.log('-------------------------------------------');
  console.log(`Products : ${seededProducts.length}`);
  console.log('Coupons  : WELCOME10, SAVE25');
  console.log('Note     : User accounts & orders were preserved (no demo accounts created).');
  console.log('-------------------------------------------');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
