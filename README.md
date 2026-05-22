# E-commerce Backend API

A production-ready RESTful API built with Node.js, Express.js, MongoDB, and JWT authentication.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **Validation:** express-validator

---

## Project Structure

```
ecommerce-api/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register, Login
│   ├── productController.js   # CRUD + pagination + search/filter
│   └── orderController.js     # Create order, get orders
├── middleware/
│   ├── auth.js                # JWT protect + role authorize
│   ├── errorHandler.js        # Centralized error handling
│   └── validate.js            # express-validator error formatter
├── models/
│   ├── User.js                # User schema (bcrypt pre-save hook)
│   ├── Product.js             # Product schema (text index)
│   └── Order.js               # Order schema (items snapshot)
├── routes/
│   ├── authRoutes.js
│   ├── productRoutes.js
│   └── orderRoutes.js
├── utils/
│   ├── AppError.js            # Custom error class
│   └── generateToken.js       # JWT token generator
├── .env.example
├── package.json
└── server.js
```

---

## Setup

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd ecommerce-api
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
```

> For a cloud database, replace `MONGO_URI` with your MongoDB Atlas connection string.

### 3. Run the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts at: `http://localhost:5000`

---

## API Endpoints

### Auth

| Method | Endpoint              | Access  | Description   |
|--------|-----------------------|---------|---------------|
| POST   | /api/auth/register    | Public  | Register user |
| POST   | /api/auth/login       | Public  | Login user    |

### Products

| Method | Endpoint              | Access  | Description           |
|--------|-----------------------|---------|-----------------------|
| GET    | /api/products         | Public  | Get all products      |
| GET    | /api/products/:id     | Public  | Get single product    |
| POST   | /api/products         | Admin   | Create product        |
| PUT    | /api/products/:id     | Admin   | Update product        |
| DELETE | /api/products/:id     | Admin   | Delete product        |

### Orders

| Method | Endpoint        | Access     | Description              |
|--------|-----------------|------------|--------------------------|
| POST   | /api/orders     | User/Admin | Create order             |
| GET    | /api/orders/my  | User/Admin | Get own orders           |
| GET    | /api/orders     | Admin      | Get all orders           |

---

## Advanced Features

### Pagination

```
GET /api/products?page=1&limit=10
```

Response includes: `total`, `page`, `pages`, `data[]`

### Search & Filter

```
GET /api/products?search=laptop
GET /api/products?category=electronics
GET /api/products?search=laptop&category=electronics&page=1&limit=5
```

---

## Sample Requests (Postman)

### Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "admin"
}
```

### Login
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "secret123"
}
```

> Copy the `token` from the login response. For protected routes, set the header:
> `Authorization: Bearer <token>`

### Create Product (Admin)
```json
POST /api/products
Authorization: Bearer <token>
{
  "name": "Gaming Laptop",
  "description": "High-performance laptop for gaming",
  "price": 1299.99,
  "category": "electronics",
  "stock": 50
}
```

### Create Order (User)
```json
POST /api/orders
Authorization: Bearer <token>
{
  "items": [
    { "product": "<product_id>", "quantity": 2 }
  ]
}
```

---

## Error Response Format

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Error description here"
}
```

## Success Response Format

```json
{
  "success": true,
  "data": { ... }
}
```

---

## Business Rules

- Passwords are hashed with bcrypt (10 salt rounds) before storage
- JWT tokens expire after 7 days (configurable via `JWT_EXPIRE`)
- Product stock is decremented atomically on order creation using `bulkWrite`
- Orders are rejected if any item has insufficient stock
- Price is snapshotted at the time of order (immune to future price changes)
- Product `password` field is never returned in API responses (`select: false`)
