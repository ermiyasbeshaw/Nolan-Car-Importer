# API Documentation

## Base URL

- Development: `http://localhost:8000/api/v1`
- Production: `https://api.nolanimporter.com/api/v1`

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": {}
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "total": 100,
    "page": 1,
    "per_page": 20,
    "total_pages": 5
  }
}
```

## HTTP Status Codes

- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `204 No Content` - Successful request with no content
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation error
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

## Common Query Parameters

- `page` - Page number (default: 1)
- `per_page` - Items per page (default: 20, max: 100)
- `sort` - Sort field (prefix with `-` for descending)
- `search` - Search query
- `fields` - Comma-separated list of fields to return

## API Endpoints

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+251911234567"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Google OAuth
```http
POST /auth/google
Content-Type: application/json

{
  "token": "google_id_token"
}
```

#### Refresh Token
```http
POST /auth/refresh
Authorization: Bearer <refresh_token>
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer <access_token>
```

#### Forgot Password
```http
POST /auth/forgot-password
Content-Type: application/json

{
  "email": "user@example.com"
}
```

#### Reset Password
```http
POST /auth/reset-password
Content-Type: application/json

{
  "token": "reset_token",
  "password": "NewSecurePass123!"
}
```

### Vehicles

#### List Vehicles
```http
GET /vehicles?page=1&per_page=20&brand=Toyota&year_min=2020&status=available
Authorization: Bearer <access_token> (optional)
```

#### Get Vehicle
```http
GET /vehicles/{id}
Authorization: Bearer <access_token> (optional)
```

#### Create Vehicle
```http
POST /vehicles
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "vin": "1HGCM82633A123456",
  "brand_id": "uuid",
  "model_id": "uuid",
  "year": 2023,
  "mileage": 15000,
  "transmission": "automatic",
  "fuel_type": "gasoline",
  "body_type": "sedan",
  "drive_type": "awd",
  "color": "black",
  "engine": "2.5L I4",
  "horsepower": 203,
  "price": 45000.00,
  "negotiable": true,
  "condition": "excellent",
  "import_country": "USA",
  "description": "Well maintained vehicle...",
  "features": ["leather_seats", "sunroof", "navigation"]
}
```

#### Update Vehicle
```http
PUT /vehicles/{id}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "price": 43000.00,
  "status": "reserved"
}
```

#### Delete Vehicle
```http
DELETE /vehicles/{id}
Authorization: Bearer <access_token>
```

#### Upload Vehicle Images
```http
POST /vehicles/{id}/images
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

images: [file1, file2, file3]
```

### Reservations

#### List Reservations
```http
GET /reservations?page=1&status=pending
Authorization: Bearer <access_token>
```

#### Create Reservation
```http
POST /reservations
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "vehicle_id": "uuid",
  "customer_note": "Interested in this vehicle"
}
```

#### Update Reservation Status
```http
PATCH /reservations/{id}/status
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "confirmed",
  "admin_note": "Confirmed by sales team"
}
```

### Import Requests

#### List Import Requests
```http
GET /import-requests?page=1&status=pending
Authorization: Bearer <access_token>
```

#### Create Import Request
```http
POST /import-requests
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "brand": "Toyota",
  "model": "Camry",
  "year": 2024,
  "budget": 50000.00,
  "specifications": {
    "transmission": "automatic",
    "fuel_type": "hybrid",
    "color_preference": "white"
  },
  "additional_notes": "Looking for hybrid model"
}
```

### CRM (Leads)

#### List Leads
```http
GET /leads?page=1&status=new&assigned_to=uuid
Authorization: Bearer <access_token>
```

#### Create Lead
```http
POST /leads
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "first_name": "Jane",
  "last_name": "Smith",
  "email": "jane@example.com",
  "phone": "+251911234567",
  "source": "website",
  "interest": "Toyota Camry 2024",
  "notes": "Interested in hybrid models"
}
```

#### Update Lead
```http
PUT /leads/{id}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "status": "contacted",
  "assigned_to": "uuid"
}
```

#### Add Lead Note
```http
POST /leads/{id}/notes
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "note": "Called customer, scheduled viewing for tomorrow",
  "note_type": "call"
}
```

### Blog

#### List Posts
```http
GET /blog/posts?page=1&category=news&status=published
Authorization: Bearer <access_token> (optional)
```

#### Get Post
```http
GET /blog/posts/{slug}
Authorization: Bearer <access_token> (optional)
```

#### Create Post
```http
POST /blog/posts
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Latest Car Import Trends",
  "slug": "latest-car-import-trends",
  "content": "Post content here...",
  "excerpt": "Brief excerpt...",
  "category_id": "uuid",
  "tags": ["trends", "import"],
  "featured_image": "url",
  "status": "published",
  "seo_title": "SEO Title",
  "seo_description": "SEO Description"
}
```

### Users

#### Get Profile
```http
GET /users/me
Authorization: Bearer <access_token>
```

#### Update Profile
```http
PUT /users/me
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+251911234567"
}
```

#### List Users (Admin)
```http
GET /users?page=1&role=customer
Authorization: Bearer <access_token>
```

### Analytics

#### Get Dashboard Stats
```http
GET /analytics/dashboard
Authorization: Bearer <access_token>
```

#### Get Sales Report
```http
GET /analytics/sales?start_date=2024-01-01&end_date=2024-12-31
Authorization: Bearer <access_token>
```

#### Get Inventory Report
```http
GET /analytics/inventory
Authorization: Bearer <access_token>
```

## Rate Limiting

- Anonymous: 60 requests per hour
- Authenticated: 1000 requests per hour
- Admin: 5000 requests per hour

Rate limit headers:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640000000
```

## Webhooks

Webhooks are sent for important events:

- `reservation.created`
- `reservation.confirmed`
- `reservation.cancelled`
- `import_request.created`
- `import_request.quoted`
- `lead.created`
- `vehicle.sold`

Webhook payload:
```json
{
  "event": "reservation.created",
  "data": {},
  "timestamp": "2024-01-01T12:00:00Z"
}
```

## Error Codes

- `INVALID_CREDENTIALS` - Invalid email or password
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Validation failed
- `DUPLICATE_ERROR` - Resource already exists
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `INTERNAL_ERROR` - Server error
