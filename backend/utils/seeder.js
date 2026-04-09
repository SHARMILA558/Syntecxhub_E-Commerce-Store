const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mern-ecommerce');
  console.log('MongoDB Connected for seeding...');
};

const users = [
  {
    name: 'Admin User',
    email: 'admin@shopwave.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'user',
  },
];

const products = [
  {
    name: 'Apple iPhone 15 Pro',
    description:
      'The iPhone 15 Pro features a titanium design, A17 Pro chip, and a 48MP camera system. Experience the power of next-generation performance with a stunning 6.1-inch Super Retina XDR display.',
    price: 134900,
    discountPrice: 129900,
    category: 'Electronics',
    brand: 'Apple',
    stock: 50,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500' }],
    rating: 4.8,
    numReviews: 124,
  },
  {
    name: 'Samsung 4K OLED Smart TV 55"',
    description:
      'Experience breathtaking 4K OLED picture quality with Samsung\'s Neural Quantum Processor. Smart TV with built-in streaming apps, voice control, and a sleek design.',
    price: 89999,
    discountPrice: 79999,
    category: 'Electronics',
    brand: 'Samsung',
    stock: 20,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500' }],
    rating: 4.6,
    numReviews: 89,
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description:
      'Industry-leading noise canceling headphones with Auto NC Optimizer, crystal clear hands-free calling, and up to 30 hours of battery life.',
    price: 29990,
    discountPrice: 24990,
    category: 'Electronics',
    brand: 'Sony',
    stock: 75,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' }],
    rating: 4.7,
    numReviews: 203,
  },
  {
    name: 'Nike Air Max 270',
    description:
      'The Nike Air Max 270 is inspired by the Air Max 180 and Air Max 93. It features Nike\'s biggest heel Air unit yet for an incredibly light, comfortable ride.',
    price: 12995,
    discountPrice: 9995,
    category: 'Clothing',
    brand: 'Nike',
    stock: 100,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' }],
    rating: 4.5,
    numReviews: 312,
  },
  {
    name: 'Levi\'s 511 Slim Fit Jeans',
    description:
      'The 511 slim fit jean sits below the waist and is slim through the thigh and leg opening. Made with stretch denim for all-day comfort.',
    price: 3999,
    discountPrice: 2999,
    category: 'Clothing',
    brand: 'Levi\'s',
    stock: 150,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500' }],
    rating: 4.3,
    numReviews: 178,
  },
  {
    name: 'MacBook Air M2',
    description:
      'Supercharged by the next-generation M2 chip, MacBook Air features a thin and light design, MagSafe charging, a Liquid Retina display, and up to 18 hours of battery life.',
    price: 114900,
    discountPrice: 109900,
    category: 'Electronics',
    brand: 'Apple',
    stock: 30,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' }],
    rating: 4.9,
    numReviews: 267,
  },
  {
    name: 'Instant Pot Duo 7-in-1',
    description:
      'The Instant Pot Duo is a 7-in-1 multi-cooker that replaces 7 kitchen appliances - pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer.',
    price: 8999,
    discountPrice: 6999,
    category: 'Home & Garden',
    brand: 'Instant Pot',
    stock: 45,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=500' }],
    rating: 4.6,
    numReviews: 456,
  },
  {
    name: 'Yoga Mat Premium Non-Slip',
    description:
      'Professional-grade yoga mat with superior grip and cushioning. Extra thick 6mm mat provides joint protection and comfort for all types of yoga and fitness exercises.',
    price: 2499,
    discountPrice: 1899,
    category: 'Sports',
    brand: 'Liforme',
    stock: 200,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500' }],
    rating: 4.4,
    numReviews: 134,
  },
  {
    name: 'Atomic Habits - James Clear',
    description:
      'The #1 New York Times bestseller. Tiny Changes, Remarkable Results. Learn how to build good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
    price: 499,
    discountPrice: 350,
    category: 'Books',
    brand: 'Penguin',
    stock: 500,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500' }],
    rating: 4.8,
    numReviews: 892,
  },
  {
    name: 'L\'Oreal Revitalift Serum',
    description:
      'Anti-aging face serum with pure Vitamin C and Hyaluronic Acid. Visibly reduces wrinkles and dark spots. Dermatologist tested formula for all skin types.',
    price: 1299,
    discountPrice: 999,
    category: 'Beauty',
    brand: 'L\'Oreal',
    stock: 300,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500' }],
    rating: 4.2,
    numReviews: 267,
  },
  {
    name: 'LEGO Technic Ferrari 42143',
    description:
      'Build an iconic Ferrari SF90 Stradale with this detailed LEGO Technic set. Features working steering, V8 engine with moving pistons, and opening doors.',
    price: 15999,
    discountPrice: 12999,
    category: 'Toys',
    brand: 'LEGO',
    stock: 25,
    featured: true,
    images: [{ url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500' }],
    rating: 4.9,
    numReviews: 56,
  },
  {
    name: 'Bosch Cordless Drill Set',
    description:
      'Professional 18V cordless drill/driver with 2 Li-Ion batteries, charger, and 25-piece accessory kit. Ideal for drilling and screwdriving applications.',
    price: 6999,
    discountPrice: 5499,
    category: 'Automotive',
    brand: 'Bosch',
    stock: 60,
    featured: false,
    images: [{ url: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500' }],
    rating: 4.6,
    numReviews: 189,
  },
];

const seedDB = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('🗑️  Data cleared');

    // Insert users
    const createdUsers = await User.insertMany(users);
    const adminUser = createdUsers[0];
    console.log(`✅ ${createdUsers.length} users seeded`);

    // Insert products with admin as creator
    const productsWithCreator = products.map((p) => ({ ...p, createdBy: adminUser._id }));
    const createdProducts = await Product.insertMany(productsWithCreator);
    console.log(`✅ ${createdProducts.length} products seeded`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('─────────────────────────────────────');
    console.log('Admin credentials:');
    console.log('  Email:    admin@shopwave.com');
    console.log('  Password: admin123');
    console.log('─────────────────────────────────────');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

// Destroy data
const destroyDB = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log('🗑️  All data destroyed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Destroy failed:', err);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyDB();
} else {
  seedDB();
}
