-- Add discount fields to products table
ALTER TABLE products 
ADD COLUMN discount_percentage DECIMAL(5, 2) DEFAULT NULL,
ADD COLUMN discount_start_date DATETIME DEFAULT NULL,
ADD COLUMN discount_end_date DATETIME DEFAULT NULL;

-- Add index for discount queries
CREATE INDEX idx_discount_dates ON products(discount_start_date, discount_end_date);

