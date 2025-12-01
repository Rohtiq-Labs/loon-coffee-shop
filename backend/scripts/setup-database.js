import mysql from "mysql2/promise";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
  let connection;
  
  try {
    // Connect without database first
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      port: process.env.DB_PORT || 3306,
    });

    console.log("Connected to MySQL server");

    // Read SQL file
    const sqlFile = path.join(__dirname, "..", "database", "schema.sql");
    const sql = await fs.readFile(sqlFile, "utf8");

    // Split by semicolon and execute each statement
    const statements = sql.split(";").filter((stmt) => stmt.trim().length > 0);

    for (const statement of statements) {
      if (statement.trim()) {
        await connection.query(statement);
      }
    }

    // Insert default admin with hashed password
    const hashedPassword = await bcrypt.hash("admin123", 10);
    const [existingAdmins] = await connection.query(
      "SELECT id FROM admins WHERE email = 'admin@looncoffee.com'"
    );

    if (existingAdmins.length === 0) {
      await connection.query(
        "INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)",
        ["Admin User", "admin@looncoffee.com", hashedPassword, "admin"]
      );
      console.log("Default admin created: admin@looncoffee.com / admin123");
    } else {
      console.log("Default admin already exists");
    }

    console.log("Database setup completed successfully!");
    console.log(`Database: ${process.env.DB_NAME || "loon_coffee_shop"}`);
  } catch (error) {
    console.error("Error setting up database:", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();

