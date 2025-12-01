# Loon Coffee Shop Backend API

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development

# Database Configuration (MySQL - XAMPP)
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=loon_coffee_shop
DB_PORT=3306

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

# CORS
FRONTEND_URL=http://localhost:3000
```

### 3. Setup MySQL Database

1. Make sure XAMPP MySQL is running
2. Run the database setup script:

```bash
npm run db:setup
```

This will:
- Create the database
- Create all tables
- Insert default categories
- Create default admin user (admin@looncoffee.com / admin123)

### 4. Seed Initial Products (Optional)

```bash
npm run db:seed
```

### 5. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current admin

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get all orders (Admin)
- `GET /api/orders/stats` - Get order statistics (Admin)
- `GET /api/orders/:id` - Get single order (Admin)
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Customers
- `GET /api/customers` - Get all customers (Admin)
- `GET /api/customers/:id` - Get customer with order history (Admin)

## Default Admin Credentials

- Email: `admin@looncoffee.com`
- Password: `admin123`

## Project Structure

```
backend/
├── config/
│   └── database.js       # Database configuration
├── database/
│   └── schema.sql        # Database schema
├── middleware/
│   ├── auth.js           # Authentication middleware
│   ├── upload.js         # File upload middleware
│   └── errorHandler.js   # Error handling middleware
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── products.js       # Product routes
│   ├── categories.js     # Category routes
│   ├── orders.js         # Order routes
│   └── customers.js      # Customer routes
├── scripts/
│   ├── setup-database.js # Database setup script
│   └── seed-data.js      # Seed initial data
├── uploads/              # Uploaded files (created automatically)
├── .env                  # Environment variables (create this)
├── .env.example          # Example environment file
├── server.js             # Main server file
└── package.json
```

## Notes

- Make sure MySQL is running in XAMPP before starting the server
- The `uploads` folder will be created automatically
- All admin routes require JWT authentication
- Image uploads are saved in the `uploads` directory

