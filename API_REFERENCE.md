# GowMithra Backend - API Reference Documentation

Welcome to the API reference document for the GowMithra Backend. This guide outlines all available routes, query parameters, request structures, and authentication mechanisms required by the frontend development team.

---

## 🔒 Authentication & Headers

### 1. Token Handling
- The backend supports **two concurrent options** for token extraction:
  1. **HTTP-only Cookie**: Extracted automatically from the `token` cookie (sent on every request from the browser).
  2. **Authorization Header**: Standard Bearer Token format:
     ```http
     Authorization: Bearer <your_jwt_token>
     ```

### 2. User Roles
The middleware restricts certain API routes based on the user's role:
- `ADMIN` (Master Admin)
- `MARKETING_ADMIN`
- `STOCK` (Inventory control)
- `AREA_DOCTOR`
- `USER` (Mobile App / Customer)

---

## 📂 API Routes Directory

### 🔐 1. Employee / Admin Authentication (`/api/auth`)

#### 🔹 Login
- **Method & Path**: `POST /api/auth/login`
- **Authentication**: None (Public)
- **Request Body**:
  ```json
  {
    "email": "employee@example.com",
    "password": "your_secure_password"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGciOi...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "employee@example.com",
      "role": "ADMIN"
    }
  }
  ```

#### 🔹 Logout
- **Method & Path**: `POST /api/auth/logout`
- **Authentication**: Required
- **Response (200 OK)**:
  ```json
  {
    "message": "Logout successful"
  }
  ```

---

### 👥 2. User/Customer Module (`/api/users`)

#### 🔹 Check Mobile Availability
- **Method & Path**: `POST /api/users/check-mobile`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "mobile": "9876543210"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Mobile number is available"
  }
  ```
- **Response (409 Conflict)**:
  ```json
  {
    "success": false,
    "message": "Mobile number is already registered"
  }
  ```

#### 🔹 Send OTP
- **Method & Path**: `POST /api/users/send-otp`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "mobile": "9876543210"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "OTP sent",
    "otp": 583920 
  }
  ```
  > [!NOTE]
  > The `otp` field is returned in the JSON response in the development/staging environment for testing purposes, but should be handled via SMS gateway in production.

#### 🔹 Verify OTP
- **Method & Path**: `POST /api/users/verify-otp`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "mobile": "9876543210",
    "otp": "583920"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "OTP verified"
  }
  ```

#### 🔹 Register User
- **Method & Path**: `POST /api/users/register`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "full_name": "Jane Smith",
    "mobile": "9876543210",
    "password": "securepassword123",
    "state_id": 1,
    "district_id": 2,
    "mandal_id": 3,
    "constituency_id": 4,
    "village_id": 5,
    "address": "123 Main Road, Village"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "User registered successfully",
    "user": {
      "id": 5,
      "full_name": "Jane Smith",
      "mobile": "9876543210",
      "state_id": 1,
      "district_id": 2,
      "mandal_id": 3,
      "constituency_id": 4,
      "village_id": 5,
      "address": "123 Main Road, Village",
      "is_mobile_verified": true,
      "status": "ACTIVE",
      "updatedAt": "2026-06-01T12:00:00.000Z",
      "createdAt": "2026-06-01T12:00:00.000Z"
    }
  }
  ```

#### 🔹 Login User
- **Method & Path**: `POST /api/users/login`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "mobile": "9876543210",
    "password": "securepassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGciOi...",
    "user": {
      "id": 5,
      "full_name": "Jane Smith",
      "mobile": "9876543210",
      "status": "ACTIVE"
    }
  }
  ```

#### 🔹 Update User Profile
- **Method & Path**: `PATCH /api/users/profile`
- **Authentication**: Required (`USER` or any authenticated role)
- **Request Body**: (Allows updating only `full_name`, `address`, and `animal`)
  ```json
  {
    "full_name": "Jane Smith Updated",
    "address": "456 New Road, Village",
    "animal": "Cow, Buffalo"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Profile updated successfully",
    "user": {
      "id": 5,
      "full_name": "Jane Smith Updated",
      "mobile": "9876543210",
      "state_id": 1,
      "district_id": 2,
      "mandal_id": 3,
      "constituency_id": 4,
      "village_id": 5,
      "address": "456 New Road, Village",
      "animal": "Cow, Buffalo",
      "is_mobile_verified": true,
      "status": "ACTIVE",
      "createdAt": "2026-06-01T12:00:00.000Z",
      "updatedAt": "2026-06-04T12:00:00.000Z"
    }
  }
  ```

---

### 🏥 3. Area Doctor Module (`/api/area-doctors`)

#### 🔹 Create Area Doctor (Admin / Marketing Admin only)
- **Method & Path**: `POST /api/area-doctors`
- **Authentication**: Required (`ADMIN` or `MARKETING_ADMIN`)
- **Request Body**:
  ```json
  {
    "full_name": "Dr. Ramesh Babu",
    "mobile": "8907654321",
    "address": "Veterinary Clinic Road",
    "aadhaar": "1234-5678-9012",
    "pan": "ABCDE1234F",
    "villages": [10, 11, 12] 
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Area Doctor created successfully",
    "doctor_id": "AD0005",
    "defaultPassword": "123456"
  }
  ```
  > [!NOTE]
  > Newly created doctors are auto-allocated a unique doctor ID (format: `ADXXXX`) and a default password of `123456`. Their login username is also their `doctor_id`.

#### 🔹 Login Area Doctor
- **Method & Path**: `POST /api/area-doctors/login`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "username": "AD0005",
    "password": "123456"
  }
  ```
- **Response - First Login (200 OK)**:
  ```json
  {
    "message": "First login - change password required",
    "firstLogin": true,
    "token": "eyJhbGciOi..."
  }
  ```
- **Response - Regular Login (200 OK)**:
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGciOi...",
    "doctor": {
      "id": 3,
      "doctor_id": "AD0005",
      "full_name": "Dr. Ramesh Babu"
    }
  }
  ```

---

### 🛒 4. Shop Module (`/api/shops`)

#### 🔹 Create Shop (Admin only)
- **Method & Path**: `POST /api/shops`
- **Authentication**: Required (`ADMIN`)
- **Request Body**:
  ```json
  {
    "shop_id": "SH-HYD-001",
    "name": "Sri Venkata Ramana Vet Shop",
    "contact_number": "9123456789",
    "username": "venkatavet",
    "password": "shoppassword123",
    "shop_type": "PHARMACY",
    "state_id": 1,
    "district_id": 2,
    "mandal_id": 3,
    "constituency_id": 4,
    "villages": [1, 2, 3, 4]
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Shop created successfully",
    "shop": {
      "id": 2,
      "shop_id": "SH-HYD-001",
      "name": "Sri Venkata Ramana Vet Shop",
      "contact_number": "9123456789",
      "username": "venkatavet",
      "state_id": 1,
      "district_id": 2,
      "mandal_id": 3,
      "constituency_id": 4,
      "shop_type": "PHARMACY",
      "updatedAt": "2026-06-01T12:00:00.000Z",
      "createdAt": "2026-06-01T12:00:00.000Z"
    }
  }
  ```

#### 🔹 Shop Login (Pharmacy Access)
- **Method & Path**: `POST /api/shops/login`
- **Authentication**: None
- **Request Body**:
  ```json
  {
    "username": "venkatavet",
    "password": "shoppassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Shop Login successful",
    "shop": {
      "id": 2,
      "shop_id": "SH-HYD-001",
      "name": "Sri Venkata Ramana Vet Shop",
      "shop_type": "PHARMACY"
    }
  }
  ```
  > **Note:** This endpoint automatically sets an `HttpOnly` cookie containing the JWT token. You do not need to manually handle the token in the frontend if your HTTP client (e.g., Axios, Fetch) is configured to send credentials.

---

### 💊 5. Medicine Module (`/api/medicines`)

#### 🔹 Create Medicine (Stock / Admin role only)
- **Method & Path**: `POST /api/medicines`
- **Authentication**: Required (`STOCK` or `ADMIN`)
- **Request Body**:
  ```json
  {
    "medicine_id": "MED-0098",
    "name": "Calcium Vet Forte 1L",
    "price": 450.00,
    "batch_number": "B-CF-908",
    "mfg_date": "2026-01-01",
    "exp_date": "2028-01-01",
    "thumbnail": "https://example.com/calcium.jpg",
    "requires_prescription": false,
    "category": "Supplements", 
    "sub_category": "syrup", 
    "type": "SUPPLEMENT", 
    "show_to_users": true,
    "show_to_shops": true,
    "show_to_vendors": true
  }
  ```
  > [!IMPORTANT]
  > **Allowed Enum Values:**
  > - **category**: `"Supplements"`, `"First Aid"`, `"Feed additives"`
  > - **sub_category**: `"Powder"`, `"injection"`, `"tablet"`, `"syrup"`
  > - **type**: `"ANTIBIOTIC"`, `"INJECTABLE"`, `"HORMONAL"`, `"STRONG_ANTIPARASITIC"`, `"VACCINE"`, `"DEWORMER"`, `"ECTOPARASITE"`, `"SUPPLEMENT"`, `"TOPICAL"`, `"FEED_ADDITIVE"`

- **Response (200 OK)**:
  ```json
  {
    "id": 10,
    "medicine_id": "MED-0098",
    "name": "Calcium Vet Forte 1L",
    "price": 450,
    "created_by": 2,
    "is_active": true,
    "updatedAt": "2026-06-01T12:00:00.000Z",
    "createdAt": "2026-06-01T12:00:00.000Z"
  }
  ```

#### 🔹 Update Medicine
- **Method & Path**: `PUT /api/medicines/:id` or `PATCH /api/medicines/:id`
- **Authentication**: Required (`STOCK` or `ADMIN`)
- **Request Body**: (Any fields to update, respecting ENUMs)
- **Response (200 OK)**:
  ```json
  {
    "message": "Updated successfully"
  }
  ```

#### 🔹 Toggle Active Status
- **Method & Path**: `PATCH /api/medicines/:id/toggle`
- **Authentication**: Required (`STOCK` or `ADMIN`)
- **Response (200 OK)**:
  ```json
  {
    "message": "Status updated",
    "is_active": false
  }
  ```

#### 🔹 Get All Medicines (Admin View)
- **Method & Path**: `GET /api/medicines`
- **Authentication**: Required (`ADMIN` or `STOCK`)
- **Response (200 OK)**: Array of all medicine objects, including inactive ones.

#### 🔹 Get Medicines for Users (Mobile App / Customer facing)
- **Method & Path**: `GET /api/medicines/user`
- **Authentication**: None (Public)
- **Filters Applied**: `is_active = true`, `show_to_users = true`, `requires_prescription = false`
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 10,
      "medicine_id": "MED-0098",
      "name": "Calcium Vet Forte 1L",
      "price": 450,
      "thumbnail": "https://example.com/calcium.jpg",
      "category": "Supplements",
      "sub_category": "syrup",
      "type": "SUPPLEMENT"
    }
  ]
  ```

---

### 🗺️ 6. Location Module (`/api/locations`)

All location APIs are public and sorted alphabetically by name.

#### 🔹 Get States
- **Method & Path**: `GET /api/locations/states`
- **Response (200 OK)**:
  ```json
  [
    { "id": 1, "name": "Andhra Pradesh" },
    { "id": 2, "name": "Telangana" }
  ]
  ```

#### 🔹 Get Districts
- **Method & Path**: `GET /api/locations/districts`
- **Query Parameter**: `state_id` (required)
- **Response (200 OK)**:
  ```json
  [
    { "id": 10, "name": "Guntur" },
    { "id": 11, "name": "Krishna" }
  ]
  ```

#### 🔹 Get Mandals
- **Method & Path**: `GET /api/locations/mandals`
- **Query Parameter**: `district_id` (required)
- **Response (200 OK)**:
  ```json
  [
    { "id": 40, "name": "Amaravathi" },
    { "id": 41, "name": "Tenali" }
  ]
  ```

#### 🔹 Get Constituencies
- **Method & Path**: `GET /api/locations/constituencies`
- **Query Parameter**: `mandal_id` (required)
- **Response (200 OK)**:
  ```json
  [
    { "id": 80, "name": "Tadikonda" }
  ]
  ```

#### 🔹 Get Villages
- **Method & Path**: `GET /api/locations/villages`
- **Query Parameter**: `mandal_id` (required)
- **Response (200 OK)**:
  ```json
  [
    { "id": 120, "name": "Amaravathi Village" },
    { "id": 121, "name": "Lemalle" }
  ]
  ```

---

### 👑 7. Admin Management Module (`/api/admin`)
Requires `ADMIN` role.

#### 🔹 Get Dashboard Summary Stats
- **Method & Path**: `GET /api/admin/dashboard/stats`
- **Response (200 OK)**:
  ```json
  {
    "message": "Dashboard stats loaded successfully",
    "data": {
      "usersCount": 150,
      "doctorsCount": 12,
      "employeesCount": 8
    }
  }
  ```

#### 🔹 Create Employee
- **Method & Path**: `POST /api/admin/employees`
- **Request Body**:
  ```json
  {
    "name": "Narendra Kumar",
    "email": "narendra@gowmithra.com",
    "password": "employeepassword123",
    "role": "STOCK"
  }
  ```
- **Response (210 Created)**:
  ```json
  {
    "message": "Employee created successfully",
    "data": {
      "id": 9,
      "name": "Narendra Kumar",
      "email": "narendra@gowmithra.com",
      "role": "STOCK"
    }
  }
  ```

#### 🔹 Get All Employees
- **Method & Path**: `GET /api/admin/employees`
- **Response (200 OK)**:
  ```json
  {
    "message": "Employees retrieved successfully",
    "data": [
      { "id": 1, "name": "John Doe", "email": "employee@example.com", "role": "ADMIN" }
    ]
  }
  ```

#### 🔹 Update Employee Status
- **Method & Path**: `PATCH /api/admin/employees/:id/status`
- **Request Body**:
  ```json
  {
    "status": "INACTIVE"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Employee status updated to INACTIVE",
    "data": { "id": 9, "name": "Narendra Kumar", "status": "INACTIVE" }
  }
  ```

#### 🔹 Update Employee Details
- **Method & Path**: `PATCH /api/admin/employees/:id`
- **Request Body**: (Any fields to update including password)
- **Response (200 OK)**:
  ```json
  {
    "message": "Employee updated successfully",
    "data": { ... }
  }
  ```

#### 🔹 Get All Users (Customers)
- **Method & Path**: `GET /api/admin/users`
- **Response (200 OK)**:
  ```json
  {
    "message": "Users retrieved successfully",
    "data": [
      {
        "id": 5,
        "full_name": "Jane Smith",
        "mobile": "9876543210",
        "state_id": 1,
        "district_id": 2,
        "mandal_id": 3,
        "constituency_id": 4,
        "village_id": 5,
        "address": "123 Main Road, Village",
        "is_mobile_verified": true,
        "status": "ACTIVE"
      }
    ]
  }
  ```

#### 🔹 Get All Area Doctors
- **Method & Path**: `GET /api/admin/area-doctors`
- **Response (200 OK)**:
  ```json
  {
    "message": "Area Doctors retrieved successfully",
    "data": [
      {
        "id": 3,
        "doctor_id": "AD0005",
        "full_name": "Dr. Ramesh Babu",
        "mobile": "8907654321",
        "status": "ACTIVE"
      }
    ]
  }
  ```

#### 🔹 Update Doctor Status
- **Method & Path**: `PATCH /api/admin/area-doctors/:id/status`
- **Request Body**:
  ```json
  {
    "status": "INACTIVE"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Area Doctor status updated to INACTIVE",
    "data": { "id": 3, "doctor_id": "AD0005", "status": "INACTIVE" }
  }
  ```

#### 🔹 Update Doctor Details
- **Method & Path**: `PATCH /api/admin/area-doctors/:id`
- **Request Body**: (Any doctor fields except `id`, `mobile`, `doctor_id` which are ignored/deleted for safety)
- **Response (200 OK)**:
  ```json
  {
    "message": "Area Doctor updated successfully",
    "data": { ... }
  }
  ```

---

### 📊 8. Dashboard Stats - Mobile/Public (`/api/dashboard`)

#### 🔹 Get Generic Counts
- **Method & Path**: `GET /api/dashboard`
- **Response (200 OK)**:
  ```json
  {
    "vendors": 8,
    "doctors": 12,
    "users": 150,
    "sales": 0
  }
  ```

---

### 📦 9. Orders Module (`/api/orders`)
All routes require authentication.

#### 🔹 Get Checkout Summary
- **Method & Path**: `POST /api/orders/checkout-summary`
- **Authentication**: Required (`USER` or any authorized role)
- **Request Body**:
  ```json
  {
    "items": [
      {
        "id": 10,
        "quantity": 2
      }
    ]
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "items": [
      {
        "medicine_id": "MED-0098",
        "id": 10,
        "name": "Calcium Vet Forte 1L",
        "price": 450,
        "quantity": 2,
        "subtotal": 900,
        "requires_prescription": false
      }
    ],
    "total_amount": 900,
    "requires_prescription": false
  }
  ```

#### 🔹 Place Order
- **Method & Path**: `POST /api/orders`
- **Authentication**: Required (`USER` or any authorized role)
- **Request Body**:
  ```json
  {
    "full_name": "Jane Smith",
    "mobile": "9876543210",
    "address": "123 Main Road, Village",
    "items": [
      {
        "id": 10,
        "quantity": 2
      }
    ],
    "payment_mode": "COD",
    "prescription_image": "https://example.com/prescription.jpg"
  }
  ```
  > [!NOTE]
  > Delivery details (`full_name`, `mobile`, and `address`) are **optional overrides**. If you do not pass them in the request body, the backend will automatically default them to the customer's registered profile details.
- **Response (201 Created)**:
  ```json
  {
    "id": 1,
    "user_id": 5,
    "full_name": "Jane Smith",
    "mobile": "9876543210",
    "address": "123 Main Road, Village",
    "items": [
      {
        "medicine_id": "MED-0098",
        "id": 10,
        "name": "Calcium Vet Forte 1L",
        "price": 450,
        "quantity": 2,
        "subtotal": 900,
        "requires_prescription": false
      }
    ],
    "total_amount": 900,
    "payment_mode": "COD",
    "payment_status": "PENDING",
    "order_status": "PENDING",
    "prescription_image": null,
    "shop_id": null,
    "cancellation_reason": null,
    "updatedAt": "2026-06-03T12:00:00.000Z",
    "createdAt": "2026-06-03T12:00:00.000Z"
  }
  ```

#### 🔹 Get My Orders
- **Method & Path**: `GET /api/orders/my-orders`
- **Authentication**: Required (`USER` or any authorized role)
- **Query Parameters**:
  - `page` (optional, default: `1`)
  - `limit` (optional, default: `10`)
  - `offset` (optional, bypasses page-based offset calculation if provided directly)
- **Response (200 OK)**:
  ```json
  {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "orders": [
      {
        "id": 1,
        "user_id": 5,
        "full_name": "Jane Smith",
        "mobile": "9876543210",
        "address": "123 Main Road, Village",
        "items": [
          {
            "medicine_id": "MED-0098",
            "id": 10,
            "name": "Calcium Vet Forte 1L",
            "price": 450,
            "quantity": 2,
            "subtotal": 900,
            "requires_prescription": false
          }
        ],
        "total_amount": 900,
        "payment_mode": "COD",
        "payment_status": "PENDING",
        "order_status": "PENDING",
        "createdAt": "2026-06-03T12:00:00.000Z"
      }
    ]
  }
  ```

#### 🔹 Get Order Details
- **Method & Path**: `GET /api/orders/:id`
- **Authentication**: Required (Owning `USER` or `ADMIN`/`STOCK`/`MARKETING`)
- **Response (200 OK)**:
  ```json
  {
    "id": 1,
    "user_id": 5,
    "full_name": "Jane Smith",
    "mobile": "9876543210",
    "address": "123 Main Road, Village",
    "items": [
      {
        "medicine_id": "MED-0098",
        "id": 10,
        "name": "Calcium Vet Forte 1L",
        "price": 450,
        "quantity": 2,
        "subtotal": 900,
        "requires_prescription": false
      }
    ],
    "total_amount": 900,
    "payment_mode": "COD",
    "payment_status": "PENDING",
    "order_status": "PENDING",
    "prescription_image": null,
    "shop_id": null
  }
  ```

#### 🔹 Cancel Order
- **Method & Path**: `POST /api/orders/:id/cancel`
- **Authentication**: Required (Owning `USER` or `ADMIN`/`STOCK`)
- **Request Body**:
  ```json
  {
    "reason": "Ordered wrong product"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Order cancelled successfully",
    "order": {
      "id": 1,
      "order_status": "CANCELLED",
      "cancellation_reason": "Ordered wrong product"
    }
  }
  ```

#### 🔹 Get All Orders (Admin View)
- **Method & Path**: `GET /api/orders`
- **Authentication**: Required (`ADMIN`, `STOCK`, or `MARKETING`)
- **Query Parameters**:
  - `order_status` (optional)
  - `payment_status` (optional)
  - `shop_id` (optional)
  - `user_id` (optional)
- **Response (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "user_id": 5,
      "full_name": "Jane Smith",
      "order_status": "PENDING",
      "total_amount": 900
    }
  ]
  ```

#### 🔹 Update Order Status (Admin/Stock only)
- **Method & Path**: `PATCH /api/orders/:id/status`
- **Authentication**: Required (`ADMIN` or `STOCK`)
- **Request Body**:
  ```json
  {
    "status": "ACCEPTED",
    "shop_id": 2
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Order status updated successfully",
    "order": {
      "id": 1,
      "order_status": "ACCEPTED",
      "shop_id": 2
    }
  }
  ```

#### 🔹 Update Payment Status (Admin only)
- **Method & Path**: `PATCH /api/orders/:id/payment`
- **Authentication**: Required (`ADMIN`)
- **Request Body**:
  ```json
  {
    "status": "PAID"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Payment status updated successfully",
    "order": {
      "id": 1,
      "payment_status": "PAID"
    }
  }
  ```

---

### 🏥 10. Pharmacy Module (`/api/pharmacy`)
> [!IMPORTANT]
> **Multi-Tenant Isolation:** All Pharmacy routes require a `Bearer Token` in the Authorization header. The token must belong to a shop owner (`PHARMACY_OWNER` or `ADMIN`). The system automatically strictly isolates all reads and writes to the currently logged-in shop!

#### 🔹 Get Inventory
- **Method & Path**: `GET /api/pharmacy/inventory`
- **Authentication**: Required (`PHARMACY_OWNER` or `ADMIN`)
- **Response (200 OK)**: Returns the current shop's medicine inventory.

#### 🔹 Update Stock
- **Method & Path**: `PUT /api/pharmacy/inventory/:medicine_id`
- **Authentication**: Required (`PHARMACY_OWNER` or `ADMIN`)
- **Request Body**: `{ "stock": 50 }`
- **Response (200 OK)**: Updates stock for the current shop.

#### 🔹 Create Sale (Checkout)
- **Method & Path**: `POST /api/pharmacy/checkout`
- **Authentication**: Required (`PHARMACY_OWNER` or `ADMIN`)
- **Request Body**:
  ```json
  {
    "customerName": "John Doe",
    "customerPhone": "9876543210",
    "items": [{ "medicine_id": 10, "quantity": 2 }],
    "total": 900.00,
    "paymentMode": "Cash"
  }
  ```
- **Response (201 Created)**: Logs sale for the current shop and auto-decrements local inventory.

#### 🔹 Get Sales
- **Method & Path**: `GET /api/pharmacy/sales`
- **Authentication**: Required (`PHARMACY_OWNER` or `ADMIN`)
- **Response (200 OK)**: Returns all sales made by the current shop.

#### 🔹 End of Day Settlements
- **Method & Path**: `GET /api/pharmacy/settlements` and `POST /api/pharmacy/settlements`
- **Authentication**: Required (`PHARMACY_OWNER` or `ADMIN`)
- **Description**: Returns or creates settlement requests strictly for the current shop.

#### 🔹 Returns
- **Method & Path**: `GET /api/pharmacy/returns` and `POST /api/pharmacy/returns`
- **Authentication**: Required (`PHARMACY_OWNER` or `ADMIN`)
- **Description**: Returns or creates refund/return logs strictly for the current shop.

---

## 🚫 Error Responses Structure

All standard HTTP errors follow this JSON format:
```json
{
  "message": "Description of the error"
}
```

### Common HTTP Status Codes returned:
- `400 Bad Request`: Validation failure or missing input parameters.
- `401 Unauthorized`: Token missing or expired.
- `403 Forbidden`: Token is valid, but the user role is not authorized.
- `404 Not Found`: Resource (e.g. employee, user, doctor, medicine) does not exist.
- `409 Conflict`: Conflict state (e.g. registration with duplicate mobile).
- `500 Internal Server Error`: Server/Database-side error.
