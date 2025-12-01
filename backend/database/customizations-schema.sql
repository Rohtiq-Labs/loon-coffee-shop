-- Customization Types Table (e.g., "Milk", "Flavors", "Size", "Toppings")
CREATE TABLE IF NOT EXISTS customization_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  type ENUM('single', 'multiple') DEFAULT 'single' COMMENT 'single = radio, multiple = checkbox',
  is_required BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Customization Options Table (e.g., "Almond Milk", "Caramel", "Large")
CREATE TABLE IF NOT EXISTS customization_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customization_type_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) DEFAULT 0.00,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customization_type_id) REFERENCES customization_types(id) ON DELETE CASCADE,
  UNIQUE KEY unique_type_option (customization_type_id, name),
  INDEX idx_type_id (customization_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Product Customization Types Junction Table (links products to available customization types)
CREATE TABLE IF NOT EXISTS product_customization_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  customization_type_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (customization_type_id) REFERENCES customization_types(id) ON DELETE CASCADE,
  UNIQUE KEY unique_product_customization (product_id, customization_type_id),
  INDEX idx_product_id (product_id),
  INDEX idx_customization_type_id (customization_type_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default customization types
INSERT INTO customization_types (name, display_name, type, is_required) VALUES
('milk', 'Choose Your Milk', 'single', TRUE),
('flavors', 'Add Your Latte Flavours', 'multiple', FALSE),
('size', 'Choose Size', 'single', FALSE),
('toppings', 'Add Toppings', 'multiple', FALSE)
ON DUPLICATE KEY UPDATE display_name=VALUES(display_name);

-- Insert default customization options for Milk
INSERT INTO customization_options (customization_type_id, name, price, is_default) VALUES
((SELECT id FROM customization_types WHERE name = 'milk'), 'Standard Milk', 0.00, TRUE),
((SELECT id FROM customization_types WHERE name = 'milk'), 'Almond Milk', 400.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'milk'), 'Lactose Free Milk', 100.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'milk'), 'Skimmed Milk', 100.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'milk'), 'Hazelnut Milk', 400.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'milk'), 'Oat Milk', 400.00, FALSE)
ON DUPLICATE KEY UPDATE price=VALUES(price);

-- Insert default customization options for Flavors
INSERT INTO customization_options (customization_type_id, name, price, is_default) VALUES
((SELECT id FROM customization_types WHERE name = 'flavors'), 'Sugar Free', 100.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'flavors'), 'Caramel', 200.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'flavors'), 'Vanilla', 150.00, FALSE),
((SELECT id FROM customization_types WHERE name = 'flavors'), 'Hazelnut', 150.00, FALSE)
ON DUPLICATE KEY UPDATE price=VALUES(price);

