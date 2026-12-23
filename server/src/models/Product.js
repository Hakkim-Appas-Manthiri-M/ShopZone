import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const specSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const specGroupSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    items: { type: [specSchema], default: [] },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'sparkles', trim: true },
    text: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports', 'Accessories'],
    },
    brand: {
      type: String,
      default: 'ShopZone',
      trim: true,
    },
    images: {
      type: [String],
      default: ['/images/product-headphones.png'],
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    sku: {
      type: String,
      default: '',
      trim: true,
    },
    variants: {
      colors: { type: [String], default: [] },
      sizes: { type: [String], default: [] },
      colorImages: { type: Map, of: String, default: {} },
      sizePrices: { type: Map, of: Number, default: {} },
      sizeCompareAtPrices: { type: Map, of: Number, default: {} },
    },
    specs: { type: [specSchema], default: [] },
    highlights: { type: [highlightSchema], default: [] },
    specGroups: { type: [specGroupSchema], default: [] },
    warranty: {
      summary: { type: String, default: '' },
      serviceType: { type: String, default: '' },
      covered: { type: String, default: '' },
      notCovered: { type: String, default: '' },
    },
    manufacturerInfo: {
      genericName: { type: String, default: '' },
      countryOfOrigin: { type: String, default: '' },
      manufacturer: { type: String, default: '' },
      packer: { type: String, default: '' },
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    reviews: { type: [reviewSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    const base = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    this.slug = `${base}-${Math.random().toString(36).slice(2, 7)}`;
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', brand: 'text', category: 'text' });

export default mongoose.model('Product', productSchema);
