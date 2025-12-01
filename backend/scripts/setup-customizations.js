import mysql from "mysql2/promise";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupCustomizations() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "loon_coffee_shop",
      port: process.env.DB_PORT || 3306,
    });

    console.log("Connected to MySQL database");

    // Read SQL file
    const sqlFile = path.join(__dirname, "..", "database", "customizations-schema.sql");
    const sql = await fs.readFile(sqlFile, "utf8");

    // Split by semicolon and execute each statement
    const statements = sql.split(";").filter((stmt) => stmt.trim().length > 0);

    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await connection.query(statement);
          console.log("✓ Executed SQL statement");
        } catch (error) {
          // Ignore errors for duplicate entries
          if (!error.message.includes("Duplicate entry")) {
            console.error("Error executing statement:", error.message);
          }
        }
      }
    }

    console.log("\n✅ Customization tables created successfully!");
    console.log("Tables created:");
    console.log("  - customization_types");
    console.log("  - customization_options");
    console.log("  - product_customization_types");
    console.log("\nDefault customization types and options have been added.");
  } catch (error) {
    console.error("Error setting up customizations:", error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupCustomizations();

