import pool from "../config/database.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read products from JSON file
const productsPath = path.join(__dirname, "..", "..", "frontend", "data", "products.json");
const productsData = JSON.parse(fs.readFileSync(productsPath, "utf-8"));

async function seedProducts() {
  try {
    console.log("Seeding products...");

    // Get categories
    const [categories] = await pool.execute(
      "SELECT id, name FROM categories"
    );

    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[cat.name] = cat.id;
    });

    // Insert products
    for (const product of productsData) {
      const categoryId = categoryMap[product.category];

      if (!categoryId) {
        console.warn(`Category "${product.category}" not found for product "${product.name}"`);
        continue;
      }

      // Check if product already exists
      const [existing] = await pool.execute(
        "SELECT id FROM products WHERE name = ?",
        [product.name]
      );

      if (existing.length > 0) {
        console.log(`Product "${product.name}" already exists, skipping...`);
        continue;
      }

      await pool.execute(
        `INSERT INTO products (name, category_id, description, price, image, stock) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          product.name,
          categoryId,
          product.description,
          product.price,
          product.image,
          100, // default stock
        ]
      );

      console.log(`✓ Added product: ${product.name}`);
    }

    console.log("Products seeded successfully!");
  } catch (error) {
    console.error("Error seeding products:", error);
    throw error;
  }
}

async function seedData() {
  try {
    await seedProducts();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seedData();

