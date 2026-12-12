import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import "dotenv/config";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

const categories = [
  { name: "Starters", description: "Appetizers and small bites", sortOrder: 1 },
  { name: "Soups", description: "Warm and comforting soups", sortOrder: 2 },
  { name: "Main Course", description: "Signature main dishes", sortOrder: 3 },
  { name: "Fast Food", description: "Burgers, pizzas, and wraps", sortOrder: 4 },
  { name: "BBQ", description: "Grilled and tandoori specialties", sortOrder: 5 },
  { name: "Beverages", description: "Hot and cold drinks", sortOrder: 6 },
  { name: "Desserts", description: "Sweet endings", sortOrder: 7 },
  { name: "Breakfast", description: "Morning favorites", sortOrder: 8 },
  { name: "Salads", description: "Fresh and healthy options", sortOrder: 9 },
  { name: "Seafood", description: "Fresh from the sea", sortOrder: 10 },
];

// [name, categoryName, pricePKR, description, imageURL, isFeatured]
const dishes = [
  // START ERS (8)
  ["Chicken Wings", "Starters", 650, "Crispy fried wings tossed in spicy buffalo sauce", "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&q=80", true],
  ["Loaded Fries", "Starters", 550, "Fries topped with cheese sauce, chicken and jalapeños", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80", true],
  ["Spring Rolls", "Starters", 400, "Crispy vegetable spring rolls served with sweet chili sauce", "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80", false],
  ["Mozzarella Sticks", "Starters", 550, "Golden fried mozzarella with marinara dip", "https://images.unsplash.com/photo-1531749668029-2db88e4276c7?w=600&q=80", false],
  ["Garlic Bread", "Starters", 300, "Toasted bread with garlic butter and herbs", "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=600&q=80", false],
  ["Nachos", "Starters", 600, "Tortilla chips with cheese, salsa and jalapeños", "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=600&q=80", false],
  ["Chicken Quesadilla", "Starters", 650, "Grilled tortilla filled with chicken and cheese", "https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=600&q=80", false],
  ["Hummus Platter", "Starters", 450, "Creamy hummus served with pita bread", "https://images.unsplash.com/photo-1577906096429-f73c2c312435?w=600&q=80", false],

  // SOUPS (5)
  ["Chicken Corn Soup", "Soups", 350, "Creamy chicken and sweet corn soup", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80", false],
  ["Hot & Sour Soup", "Soups", 350, "Spicy and tangy soup with chicken and vegetables", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80", false],
  ["Tomato Basil Soup", "Soups", 300, "Classic tomato soup with fresh basil", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80", false],
  ["Mushroom Soup", "Soups", 350, "Creamy mushroom soup with herbs", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80", false],
  ["Seafood Chowder", "Soups", 500, "Rich and creamy seafood soup", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80", false],

  // MAIN COURSE (12)
  ["Chicken Karahi", "Main Course", 1650, "Signature karahi cooked with tomatoes, ginger and green chilies", "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&q=80", true],
  ["Mutton Handi", "Main Course", 2200, "Slow-cooked mutton in creamy handi gravy", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80", true],
  ["Butter Chicken", "Main Course", 1450, "Tender chicken in rich buttery tomato gravy", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80", false],
  ["Beef Nihari", "Main Course", 1550, "Slow-cooked beef shank in aromatic nihari masala", "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80", true],
  ["Chicken Biryani", "Main Course", 650, "Fragrant basmati rice with spiced chicken", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80", true],
  ["Beef Biryani", "Main Course", 750, "Layered basmati rice with tender beef chunks", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80", false],
  ["Daal Makhani", "Main Course", 550, "Black lentils simmered with butter and cream", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80", false],
  ["Chicken Pulao", "Main Course", 550, "Mildly spiced rice with chicken and whole spices", "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&q=80", false],
  ["Mutton Karahi", "Main Course", 2400, "Traditional mutton karahi with fresh tomatoes", "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&q=80", false],
  ["Aloo Gosht", "Main Course", 1250, "Beef and potato curry in rich masala", "https://images.unsplash.com/photo-1545247181-516773cae754?w=600&q=80", false],
  ["Haleem", "Main Course", 600, "Wheat, lentils and beef slow-cooked to perfection", "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&q=80", false],
  ["Chicken Achari", "Main Course", 1350, "Chicken cooked in tangy pickling spices", "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80", false],

  // FAST FOOD (10)
  ["Zinger Burger", "Fast Food", 550, "Crispy fried chicken fillet burger with mayo and lettuce", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80", true],
  ["Beef Burger", "Fast Food", 650, "Grilled beef patty with cheese, onions and sauces", "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&q=80", false],
  ["Chicken Cheese Burger", "Fast Food", 600, "Chicken patty topped with melted cheddar", "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&q=80", false],
  ["Fajita Pizza", "Fast Food", 1200, "Chicken fajita pizza with peppers and onions", "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80", true],
  ["Tikka Pizza", "Fast Food", 1250, "Chicken tikka pizza with desi spices", "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80", false],
  ["Chicken Alfredo Pasta", "Fast Food", 850, "Creamy alfredo pasta with grilled chicken", "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80", false],
  ["Chicken Shawarma", "Fast Food", 350, "Chicken shawarma wrap with garlic sauce", "https://images.unsplash.com/photo-1561651823-34feb02250e4?w=600&q=80", false],
  ["Beef Shawarma", "Fast Food", 400, "Beef shawarma wrap with tahini and pickles", "https://images.unsplash.com/photo-1561651823-34feb02250e4?w=600&q=80", false],
  ["Club Sandwich", "Fast Food", 500, "Triple-decker sandwich with chicken, egg and cheese", "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80", false],
  ["Chicken Wrap", "Fast Food", 450, "Grilled chicken wrap with fresh veggies", "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80", false],

  // BBQ (8)
  ["Chicken Tikka", "BBQ", 650, "Charcoal-grilled chicken tikka with lemon", "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80", true],
  ["Chicken Malai Boti", "BBQ", 750, "Creamy marinated chicken boti grilled to perfection", "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80", true],
  ["Beef Seekh Kebab", "BBQ", 600, "Minced beef kebabs with fresh herbs", "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&q=80", false],
  ["Chicken Seekh Kebab", "BBQ", 550, "Minced chicken kebabs grilled on skewers", "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&q=80", false],
  ["Beef Ribs", "BBQ", 1350, "Smoky grilled beef ribs with BBQ glaze", "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80", false],
  ["Mixed Grill Platter", "BBQ", 1800, "Assorted tikka, boti, seekh and chops", "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80", true],
  ["Chicken Boti", "BBQ", 700, "Chicken cubes grilled with traditional spices", "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&q=80", false],
  ["Mutton Chops", "BBQ", 1500, "Marinated mutton chops grilled over charcoal", "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&q=80", false],

  // BEVERAGES (10)
  ["Soft Drink", "Beverages", 100, "Chilled canned soft drink", "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&q=80", false],
  ["Fresh Lime", "Beverages", 200, "Fresh lime juice with soda and mint", "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80", false],
  ["Mint Margarita", "Beverages", 250, "Refreshing mint and lemon cooler", "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80", true],
  ["Sweet Lassi", "Beverages", 250, "Traditional sweet yogurt drink", "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=600&q=80", false],
  ["Salted Lassi", "Beverages", 250, "Traditional salted yogurt drink", "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=600&q=80", false],
  ["Green Tea", "Beverages", 150, "Freshly brewed green tea", "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?w=600&q=80", false],
  ["Doodh Patti", "Beverages", 200, "Rich milk tea brewed with cardamom", "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600&q=80", false],
  ["Cold Coffee", "Beverages", 350, "Iced coffee with milk and cream", "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80", false],
  ["Strawberry Mocktail", "Beverages", 300, "Strawberry mocktail with fresh cream", "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=600&q=80", false],
  ["Blue Lagoon Mocktail", "Beverages", 300, "Blue curacao mocktail with lemonade", "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=600&q=80", false],

  // DESSERTS (7)
  ["Gulab Jamun", "Desserts", 300, "Warm gulab jamun in sugar syrup", "https://images.unsplash.com/photo-1601303516534-bf0b1e7c9c55?w=600&q=80", false],
  ["Kheer", "Desserts", 250, "Traditional rice pudding with cardamom", "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80", false],
  ["Chocolate Lava Cake", "Desserts", 450, "Warm chocolate cake with molten center", "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=600&q=80", true],
  ["Cheesecake", "Desserts", 500, "Creamy cheesecake with berry compote", "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80", false],
  ["Vanilla Ice Cream", "Desserts", 200, "Two scoops of premium vanilla ice cream", "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=600&q=80", false],
  ["Kulfi", "Desserts", 250, "Traditional pistachio kulfi", "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80", false],
  ["Gajar ka Halwa", "Desserts", 300, "Carrot halwa with nuts and khoya", "https://images.unsplash.com/photo-1601303516534-bf0b1e7c9c55?w=600&q=80", false],

  // BREAKFAST (5)
  ["Halwa Puri", "Breakfast", 400, "Traditional halwa puri with chana and aloo", "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&q=80", true],
  ["Omelette", "Breakfast", 250, "Fluffy omelette with onions and tomatoes", "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=600&q=80", false],
  ["Pancakes", "Breakfast", 400, "Stack of pancakes with maple syrup", "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80", false],
  ["French Toast", "Breakfast", 350, "Toasted bread with eggs and cinnamon", "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=600&q=80", false],
  ["Paratha", "Breakfast", 150, "Flaky layered flatbread", "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&q=80", false],

  // SALADS (5)
  ["Caesar Salad", "Salads", 500, "Romaine lettuce with parmesan and croutons", "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&q=80", false],
  ["Greek Salad", "Salads", 450, "Fresh veggies with feta cheese and olives", "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&q=80", false],
  ["Chicken Salad", "Salads", 550, "Grilled chicken with mixed greens", "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80", false],
  ["Fruit Salad", "Salads", 350, "Fresh seasonal fruits", "https://images.unsplash.com/photo-1564093497595-593b96d80180?w=600&q=80", false],
  ["Garden Salad", "Salads", 350, "Fresh greens with cucumber and tomato", "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80", false],

  // SEAFOOD (5)
  ["Grilled Salmon", "Seafood", 1800, "Fresh salmon fillet grilled to perfection", "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80", true],
  ["Fish & Chips", "Seafood", 1200, "Crispy battered fish with fries", "https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=600&q=80", false],
  ["Shrimp Tempura", "Seafood", 950, "Crispy fried shrimp with dipping sauce", "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&q=80", false],
  ["Garlic Prawns", "Seafood", 1350, "Prawns sautéed in garlic butter", "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=600&q=80", false],
  ["Fish Curry", "Seafood", 1100, "Spicy fish curry with coconut milk", "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&q=80", false],
];

const run = async () => {
  const fresh = process.argv.includes("--fresh");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("[seed] Mongo connected");

    const existingCount = await Product.countDocuments();
    if (existingCount > 0 && !fresh) {
      console.log(`[seed] Products already exist (${existingCount}). Use --fresh to wipe and reseed. Exiting.`);
      process.exit(0);
    }

    if (fresh) {
      await Product.deleteMany({});
      await Category.deleteMany({});
      console.log("[seed] Wiped products + categories (--fresh)");
    }

    const catMap = {};
    for (const c of categories) {
      const doc = await Category.findOneAndUpdate(
        { name: c.name },
        c,
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
      catMap[c.name] = doc._id;
    }
    console.log(`[seed] Categories ready: ${Object.keys(catMap).length}`);

    const docs = dishes.map(([name, categoryName, price, description, image, isFeatured]) => ({
      name,
      description,
      price,
      categoryId: catMap[categoryName],
      image,
      isAvailable: true,
      isFeatured,
    }));

    const inserted = await Product.insertMany(docs);
    console.log(`[seed] Inserted ${inserted.length} dishes`);

    console.log("\n[seed] Summary by category:");
    for (const c of categories) {
      const count = inserted.filter((p) => String(p.categoryId) === String(catMap[c.name])).length;
      console.log(`  ${c.name.padEnd(14)} ${count}`);
    }

    console.log("\n[seed] Done ✅");
    process.exit(0);
  } catch (err) {
    console.error("[seed] Failed:", err.message);
    process.exit(1);
  }
};

run();