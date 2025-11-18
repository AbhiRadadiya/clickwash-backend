# ClickWash Backend API

Node.js Express backend for ClickWash mobile application.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/clickwash
JWT_SECRET=your_secret_key
JWT_EXPIRE=30d
API_VERSION=v1
```

### 3. Start MongoDB

```bash
# macOS
brew services start mongodb-community

# Or use MongoDB Atlas (recommended for production)
```

### 4. Seed Services (Optional)

```bash
node src/seedServices.js
```

### 5. Start Server

```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Health Check

```
GET /health
```

### Authentication

- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user (protected)
- `PUT /api/v1/auth/profile` - Update profile (protected)
- `PUT /api/v1/auth/change-password` - Change password (protected)

### Services

- `GET /api/v1/services` - Get all services
- `GET /api/v1/services/:id` - Get service by ID
- `POST /api/v1/services` - Create service (admin only)
- `PUT /api/v1/services/:id` - Update service (admin only)
- `DELETE /api/v1/services/:id` - Delete service (admin only)

### Bookings

- `POST /api/v1/bookings` - Create booking (customer)
- `GET /api/v1/bookings` - Get bookings (filtered by role)
- `GET /api/v1/bookings/:id` - Get booking details
- `GET /api/v1/bookings/stats` - Get booking statistics
- `PUT /api/v1/bookings/:id/status` - Update booking status (provider/admin)
- `PUT /api/v1/bookings/:id/assign` - Assign service provider (admin)
- `PUT /api/v1/bookings/:id/cancel` - Cancel booking (customer/admin)
- `PUT /api/v1/bookings/:id/rating` - Add rating (customer)

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   ├── bookingController.js # Booking logic
│   │   └── serviceController.js # Service logic
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── error.js             # Error handling
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Service.js           # Service schema
│   │   └── Booking.js           # Booking schema
│   ├── routes/
│   │   ├── authRoutes.js        # Auth routes
│   │   ├── bookingRoutes.js     # Booking routes
│   │   └── serviceRoutes.js     # Service routes
│   ├── utils/
│   │   ├── jwt.js               # JWT utilities
│   │   └── errorResponse.js     # Error response class
│   ├── validators/
│   │   ├── authValidator.js     # Auth validation
│   │   └── bookingValidator.js  # Booking validation
│   ├── server.js                # Express app
│   └── seedServices.js          # Service seeder
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── .gitignore
└── package.json
```

## Environment Variables

| Variable    | Description               | Default                             |
| ----------- | ------------------------- | ----------------------------------- |
| PORT        | Server port               | 5000                                |
| NODE_ENV    | Environment               | development                         |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/clickwash |
| JWT_SECRET  | JWT secret key            | (required)                          |
| JWT_EXPIRE  | JWT expiration            | 30d                                 |
| API_VERSION | API version               | v1                                  |

## Database Models

### User

- name, email, mobileNo, password
- role (customer, service_provider, admin)
- address, profileImage
- rating (for service providers)
- isVerified, isActive

### Service

- name, description
- vehicleType (car, bike, both)
- category (exterior, interior, full, special)
- price (car, bike)
- duration, features
- isActive

### Booking

- customer, serviceProvider, service
- vehicleType, vehicleDetails
- scheduledDate, scheduledTime
- address, status
- price, paymentStatus, paymentMethod
- rating, review
- cancellationReason

## Authentication

All protected routes require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

## Error Handling

API returns consistent error responses:

```json
{
  "success": false,
  "error": "Error message"
}
```

## Success Responses

API returns consistent success responses:

```json
{
  "success": true,
  "data": { ... }
}
```

## Development

### Run with nodemon

```bash
npm run dev
```

### Test API with curl

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","mobileNo":"1234567890","password":"password123","role":"customer"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

## Deployment

### Heroku

```bash
heroku create clickwash-api
heroku config:set MONGODB_URI=<your_mongodb_atlas_uri>
heroku config:set JWT_SECRET=<your_secret>
git push heroku main
```

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
```

## Security

- Passwords hashed with bcrypt
- JWT token authentication
- Input validation with express-validator
- CORS enabled
- Helmet for security headers
- Rate limiting (recommended for production)

## Support

For issues and questions, contact the development team.
