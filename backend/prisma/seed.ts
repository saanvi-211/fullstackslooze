import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Seed users
  const users = [
    { email: 'admin@slooze.in', name: 'Arjun Admin', role: 'ADMIN', country: 'INDIA' },
    { email: 'admin@slooze.us', name: 'Alice Admin', role: 'ADMIN', country: 'AMERICA' },
    { email: 'manager@slooze.in', name: 'Meera Manager', role: 'MANAGER', country: 'INDIA' },
    { email: 'manager@slooze.us', name: 'Mark Manager', role: 'MANAGER', country: 'AMERICA' },
    { email: 'member@slooze.in', name: 'Priya Member', role: 'MEMBER', country: 'INDIA' },
    { email: 'member@slooze.us', name: 'Peter Member', role: 'MEMBER', country: 'AMERICA' },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: await bcrypt.hash('password', 10) },
    });
  }

  // Seed Indian restaurants
  const indiaRestaurants = [
    {
      name: 'Spice Garden', cuisine: 'North Indian', country: 'INDIA', rating: 4.5,
      imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
      menuItems: {
        create: [
          { name: 'Butter Chicken', description: 'Creamy tomato-based chicken curry', price: 320, category: 'Main Course' },
          { name: 'Paneer Tikka Masala', description: 'Grilled cottage cheese in spicy gravy', price: 280, category: 'Main Course' },
          { name: 'Garlic Naan', description: 'Soft leavened flatbread with garlic', price: 60, category: 'Bread' },
          { name: 'Dal Makhani', description: 'Slow-cooked black lentils with cream', price: 220, category: 'Main Course' },
          { name: 'Mango Lassi', description: 'Sweet yogurt-based mango drink', price: 120, category: 'Beverages' },
        ],
      },
    },
    {
      name: 'Dosa Palace', cuisine: 'South Indian', country: 'INDIA', rating: 4.3,
      imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400',
      menuItems: {
        create: [
          { name: 'Masala Dosa', description: 'Crispy rice crepe with spiced potato filling', price: 150, category: 'Main Course' },
          { name: 'Idli Sambar', description: 'Steamed rice cakes with lentil soup', price: 120, category: 'Breakfast' },
          { name: 'Medu Vada', description: 'Deep-fried lentil donuts', price: 100, category: 'Snacks' },
          { name: 'Filter Coffee', description: 'Traditional South Indian coffee', price: 80, category: 'Beverages' },
          { name: 'Uttapam', description: 'Thick pancake with vegetables', price: 140, category: 'Main Course' },
        ],
      },
    },
    {
      name: 'Biryani House', cuisine: 'Mughlai', country: 'INDIA', rating: 4.7,
      imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
      menuItems: {
        create: [
          { name: 'Chicken Biryani', description: 'Aromatic basmati rice with tender chicken', price: 380, category: 'Main Course' },
          { name: 'Mutton Biryani', description: 'Slow-cooked mutton with fragrant rice', price: 450, category: 'Main Course' },
          { name: 'Veg Biryani', description: 'Mixed vegetable biryani with saffron', price: 280, category: 'Main Course' },
          { name: 'Raita', description: 'Yogurt with cucumber and spices', price: 80, category: 'Sides' },
          { name: 'Haleem', description: 'Slow-cooked wheat and meat stew', price: 320, category: 'Main Course' },
        ],
      },
    },
  ];

  // Seed American restaurants
  const usaRestaurants = [
    {
      name: 'The Burger Joint', cuisine: 'American', country: 'AMERICA', rating: 4.4,
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
      menuItems: {
        create: [
          { name: 'Classic Cheeseburger', description: 'Beef patty with cheddar and fresh veggies', price: 14.99, category: 'Burgers' },
          { name: 'BBQ Bacon Burger', description: 'Smoky BBQ sauce with crispy bacon', price: 17.99, category: 'Burgers' },
          { name: 'Crispy Fries', description: 'Golden seasoned potato fries', price: 5.99, category: 'Sides' },
          { name: 'Onion Rings', description: 'Battered and fried onion rings', price: 6.99, category: 'Sides' },
          { name: 'Chocolate Milkshake', description: 'Thick creamy chocolate shake', price: 7.99, category: 'Beverages' },
        ],
      },
    },
    {
      name: 'Pizza Republic', cuisine: 'Italian-American', country: 'AMERICA', rating: 4.6,
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
      menuItems: {
        create: [
          { name: 'Margherita Pizza', description: 'Classic tomato sauce, mozzarella, basil', price: 18.99, category: 'Pizza' },
          { name: 'Pepperoni Pizza', description: 'Loaded with spicy pepperoni slices', price: 21.99, category: 'Pizza' },
          { name: 'BBQ Chicken Pizza', description: 'Tangy BBQ sauce with grilled chicken', price: 23.99, category: 'Pizza' },
          { name: 'Caesar Salad', description: 'Romaine, parmesan, croutons, caesar dressing', price: 12.99, category: 'Salads' },
          { name: 'Garlic Breadsticks', description: 'Soft breadsticks with garlic butter', price: 8.99, category: 'Sides' },
        ],
      },
    },
    {
      name: 'Taco Fiesta', cuisine: 'Mexican-American', country: 'AMERICA', rating: 4.2,
      imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400',
      menuItems: {
        create: [
          { name: 'Chicken Tacos (3)', description: 'Grilled chicken with fresh salsa and guac', price: 13.99, category: 'Tacos' },
          { name: 'Beef Burrito', description: 'Loaded beef burrito with rice and beans', price: 15.99, category: 'Burritos' },
          { name: 'Nachos Supreme', description: 'Tortilla chips with cheese, jalapeños, sour cream', price: 11.99, category: 'Snacks' },
          { name: 'Quesadilla', description: 'Grilled flour tortilla with melted cheese', price: 10.99, category: 'Sides' },
          { name: 'Horchata', description: 'Sweet rice milk with cinnamon', price: 4.99, category: 'Beverages' },
        ],
      },
    },
  ];

  for (const r of [...indiaRestaurants, ...usaRestaurants]) {
    await prisma.restaurant.create({ data: r });
  }

  // Seed payment methods for admin users
  const adminIn = await prisma.user.findUnique({ where: { email: 'admin@slooze.in' } });
  const adminUs = await prisma.user.findUnique({ where: { email: 'admin@slooze.us' } });

  if (adminIn) {
    await prisma.paymentMethod.createMany({
      data: [
        { type: 'UPI', label: 'PhonePe UPI', last4: null, isDefault: true, userId: adminIn.id },
        { type: 'CREDIT_CARD', label: 'HDFC Credit Card', last4: '4242', isDefault: false, userId: adminIn.id },
      ],
    });
  }
  if (adminUs) {
    await prisma.paymentMethod.createMany({
      data: [
        { type: 'CREDIT_CARD', label: 'Chase Sapphire', last4: '1234', isDefault: true, userId: adminUs.id },
        { type: 'DEBIT_CARD', label: 'Bank of America Debit', last4: '5678', isDefault: false, userId: adminUs.id },
      ],
    });
  }

  console.log('✅ Database seeded successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
