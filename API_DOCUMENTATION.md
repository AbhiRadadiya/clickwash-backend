# ClickWash API Documentation - OTP Authentication Flow

## Base URL

```
http://localhost:5050/api/v1
```

## Authentication Flow

### 1. Customer Login/Signup - Send OTP

**Endpoint:** `POST /auth/send-otp`

**Description:** Sends OTP to customer's mobileNo number. Creates new user if doesn't exist.

**Request Body:**

```json
{
  "mobileNo": "9876543210",
  "role": "customer"
}
```

**Response:**

```json
{
  "success": true,
  "message": "OTP sent successfully",
  "payload": {
    "mobileNo": "9876543210",
    "otp": "123456" // For testing only - dummy OTP
  }
}
```

---

### 2. Verify OTP

**Endpoint:** `POST /auth/verify-otp`

**Description:** Verifies OTP and logs in user. Returns JWT token.

**Request Body:**

```json
{
  "mobileNo": "9876543210",
  "otp": "123456"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "payload": {
    "user": {
      "_id": "...",
      "mobileNo": "9876543210",
      "role": "customer",
      "isVerified": true,
      "customerVehicle": {}
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 3. Service Provider/Admin Login

**Endpoint:** `POST /auth/service-provider/login`

**Description:** Service providers and admins login with email/password (created by admin).

**Request Body:**

```json
{
  "email": "provider@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "User login successfully",
  "payload": {
    "user": {
      "_id": "...",
      "name": "Provider Name",
      "email": "provider@example.com",
      "mobileNo": "9876543211",
      "role": "service_provider"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## Vehicle Selection Flow (Customer)

### 4. Select Vehicle Type

**Endpoint:** `PUT /auth/vehicle/type`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "vehicleType": "four_wheeler" // or "bike"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Vehicle selection updated successfully",
  "payload": {
    "customerVehicle": {
      "vehicleType": "four_wheeler"
    }
  }
}
```

---

### 5. Get Vehicle Brands

**Endpoint:** `GET /vehicles/brands?vehicleType=four_wheeler`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `vehicleType`: `four_wheeler` or `bike`

**Response:**

```json
{
  "success": true,
  "message": "Vehicle brands fetched successfully",
  "payload": [
    {
      "_id": "...",
      "name": "Maruti Suzuki",
      "image": "",
      "vehicleType": "four_wheeler"
    },
    {
      "_id": "...",
      "name": "Hyundai",
      "image": "",
      "vehicleType": "four_wheeler"
    }
    // ... more brands
  ]
}
```

---

### 6. Select Vehicle Brand

**Endpoint:** `PUT /auth/vehicle/brand`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "brandId": "691c2ef0651acda17727a827"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Vehicle selection updated successfully",
  "payload": {
    "customerVehicle": {
      "vehicleType": "four_wheeler",
      "brand": {
        "_id": "...",
        "name": "Maruti Suzuki"
      }
    }
  }
}
```

---

### 7. Get Vehicle Models

**Endpoint:** `GET /vehicles/models?brandId=691c2ef0651acda17727a827`

**Headers:**

```
Authorization: Bearer <token>
```

**Query Parameters:**

- `brandId`: Brand ID (ObjectId)

**Response:**

```json
{
  "success": true,
  "message": "Vehicle models fetched successfully",
  "payload": [
    {
      "_id": "...",
      "name": "Swift",
      "image": "",
      "brand": {
        "_id": "...",
        "name": "Maruti Suzuki"
      },
      "vehicleType": "four_wheeler"
    },
    {
      "_id": "...",
      "name": "Baleno",
      "image": "",
      "brand": {
        "_id": "...",
        "name": "Maruti Suzuki"
      },
      "vehicleType": "four_wheeler"
    }
    // ... more models
  ]
}
```

---

### 8. Select Vehicle Model

**Endpoint:** `PUT /auth/vehicle/model`

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "modelId": "691c3ef0651acda17727a829"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Vehicle selection updated successfully",
  "payload": {
    "customerVehicle": {
      "vehicleType": "four_wheeler",
      "brand": {
        "_id": "...",
        "name": "Maruti Suzuki"
      },
      "model": {
        "_id": "...",
        "name": "Swift"
      }
    }
  }
}
```

---

## Admin Endpoints

### 9. Create Service Provider (Admin Only)

**Endpoint:** `POST /auth/service-provider/create`

**Headers:**

```
Authorization: Bearer <admin_token>
```

**Request Body:**

```json
{
  "name": "John Provider",
  "email": "john@provider.com",
  "mobileNo": "9876543212",
  "password": "securepassword123",
  "vehicleInfo": {
    "vehicleNumber": "MH12AB1234",
    "vehicleType": "both"
  }
}
```

**Response:**

```json
{
  "success": true,
  "message": "Service provider created successfully",
  "payload": {
    "_id": "...",
    "name": "John Provider",
    "email": "john@provider.com",
    "mobileNo": "9876543212"
  }
}
```

---

## Protected Endpoints

### 10. Get My Profile

**Endpoint:** `GET /auth/me`

**Headers:**

```
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "message": "User fetched successfully",
  "payload": {
    "_id": "...",
    "name": "Customer Name",
    "mobileNo": "9876543210",
    "role": {
      "_id": "...",
      "name": "customer"
    },
    "customerVehicle": {
      "vehicleType": "four_wheeler",
      "brand": "...",
      "model": "..."
    },
    "isVerified": true,
    "isActive": true
  }
}
```

---

## App Flow Summary

```
┌─────────────────────────────────────────────────────────┐
│                  Login/SignUp Screen                     │
│  1. Enter mobileNo number + select role (customer)         │
│  2. POST /auth/send-otp                                  │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│                   OTP Verification                       │
│  1. Enter OTP (dummy: 123456)                           │
│  2. POST /auth/verify-otp                                │
│  3. Receive JWT token                                    │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│              Choose Vehicle Type Screen                  │
│  1. Select: Four Wheeler OR Bike                        │
│  2. PUT /auth/vehicle/type                               │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│              Select Vehicle Brand Screen                 │
│  1. GET /vehicles/brands?vehicleType=...                │
│  2. Display list of brands (Maruti, Honda, etc.)        │
│  3. PUT /auth/vehicle/brand with brandId                 │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│              Select Vehicle Model Screen                 │
│  1. GET /vehicles/models?brandId=...                    │
│  2. Display list of models (Swift, City, etc.)          │
│  3. PUT /auth/vehicle/model with modelId                 │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ▼
                   Next Step (Product Display)
```

---

## Role-Based Access

### Customer Flow:

- Login with OTP (mobileNo + role)
- Select vehicle details
- Browse and book services

### Service Provider Flow:

- Admin creates account with email/password
- Login with email/password
- Accept and complete bookings

### Admin Flow:

- Login with email/password
- Create service provider accounts
- Manage system

---

## Database Seeding

Run these commands to seed the database:

```bash
# Seed roles (customer, service_provider, admin)
npm run seed:roles

# Seed vehicle brands and models
npm run seed:vehicles

# Seed both at once
npm run seed:all
```

---

## Vehicle Data Summary

- **Four Wheeler Brands:** 12 (Maruti Suzuki, Hyundai, Tata, etc.)
- **Bike Brands:** 10 (Hero, Honda, Bajaj, TVS, Royal Enfield, etc.)
- **Total Models:** 116+ models across all brands

---

## Error Handling

All endpoints return errors in this format:

```json
{
  "success": false,
  "message": "Error message here",
  "errors": ["Detailed error 1", "Detailed error 2"]
}
```

Common HTTP Status Codes:

- `200` - Success
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

---

## Notes

1. **OTP is dummy (123456)** for testing purposes
2. **Role is mandatory** when sending OTP (frontend must provide)
3. **JWT token** must be included in `Authorization: Bearer <token>` header for protected routes
4. **Vehicle selection** is progressive (type → brand → model)
5. **Admin creates service provider accounts** - they cannot self-register
