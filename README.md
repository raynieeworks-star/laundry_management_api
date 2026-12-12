# LaunderIQ – Laundry Management API

LaunderIQ is a RESTful backend API for managing laundry operations. It handles customers, laundry services, orders, payments, email notifications and an AI-powered laundry assistant.

# Technology Stack

- Node.js – JavaScript runtime
- Express.js – Backend framework
- MongoDB – Database
- Mongoose – Database management
- JWT – Authentication
- bcryptjs – Password hashing
- Groq API – AI integration
- Brevo API – Email notifications
- Postman – API testing

# Features

1. Admin Authentication

- Admin login.
- Secure password hashing.
- JWT authentication.
- Protected routes.
- Create additional admin accounts.
- Retrieve logged-in admin details.

2. Customer Management

- Register customers.
- View all customers.
- Retrieve customers by Id.
- Update customer details.
- Delete customer records.

3. Laundry Services

- Create laundry services.
- View all services.
- Retrieve services by Id.
- Update service details and prices.
- Delete services.

4. Order Management

- Create customer orders.
- View all orders.
- Retrieve orders by Id.
- Update order status.
- Record clothing details, materials, thickness and quantities.
- Calculate order costs.
- Track payments and outstanding balances.

Order statuses:

- Pending
- Processing
- Ready
- Collected
- Cancelled

5. Payment Management

- Record payments.
- View all payments.
- Retrieve payment records by Id.
- Track payments against orders.
- Calculate outstanding balances.

Customers can make full payments or partial payments.

6. Email Notifications

- Send order confirmation emails.
- Include relevant order information.
- Support clothing-care tips generated through Groq AI.

Email delivery is integrated using Brevo.

7. Groq AI Laundry Assistant

The AI assistant is designed for laundry attendants.

It can:

- Answer laundry-related questions.
- Provide clothing-care recommendations.
- Give information about laundry services.
- Assist attendants with garment-care information.

# Project Structure
```text
laundry_api/
│
├── src/
│   ├── config/
|   |___controllers
|   |___middlewares/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── services/
|   |___Template/
│   └── utils/
│
├──.gitignore
├── app.js
├── config.env
├── package-lock.json
├──package.json
├── README.md
└── server.js
```

# Installation and Setup

1. Clone the repository

`git clone https://github.com/raynieeworks-star/laundry_management_api.git`

2. Enter the project directory

`cd laundry_api`

3. Install dependencies

`npm install`

4. Configure environment variables

Create a "config.env" file in the project root.

Add the following:

```bash
USERNAME=your_username
PASSWORD=your_password

DBURL=your_mongodb_connection_string

PORT=5000

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=LaunderIQ
```

5. Run the application

- Development mode:

`npm run dev`

- Production mode:

`npm run start`

- The API runs on:

`http://localhost:5000`

# API Documentation

- Base URL:

`http://localhost:5000`

- Health Check-:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Check API status |

- Authentication-:

- Base route: "/api/auth"

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/login` | Admin login | Public |
| GET | `/me` | Get current admin | Protected |
| POST | `/admins` | Create admin | Protected |

- Customers-:

- Base route: "/api/customers"

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create customer |
| GET | `/` | Get all customers |
| GET | `/:id` | Get customer by ID |
| PATCH| `/:id` | Update customer |
| DELETE | `/:id` | Delete customer |

All customer routes require authentication.

- Services-:

- Base route: `/api/services`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | Get all services| Public |
| GET | `/:id` | Get service by ID | Public |
| POST | `/` | Create service | Protected |
| PATCH | `/:id`| Update service | Protected |
| DELETE | `/:id` | Delete service | Protected |

- Orders-:

- Base route: `/api/orders`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Create order |
| GET| `/` | Get all orders |
| GET | `/:id` | Get order by ID |
| PATCH | `/:id/status` | Update order status |

All order routes require authentication.

- Payments-:

- Base route: `/api/payments`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/` | Record payment |
| GET | `/` | Get all payments |
| GET | `/:id` | Get payment by ID |

All payment routes require authentication.

- AI Assistant-:

- Base route: `/api/assisstant`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/` | Ask the AI laundry assistant | Protected |

- Example request:
```bash
{
  "question": "How should I care for cotton clothes?"
}
```
# Authentication

- Protected endpoints require a valid JWT.

- Include the token in your request headers:

- Authorization: Bearer YOUR_TOKEN

- Obtain your token by logging in as an administrator.

# Testing

- The API is tested using Postman.

Testing includes:

- Admin authentication.
- Customer management.
- Laundry service management.
- Order creation and updates.
- Payment records.
- Email notifications.
- Groq AI responses.

# Authors:

- RAY-ELEWA SWEENEY CHIGWEYARUM---WBD/2026/TC-9/0025
- OMEH KINGSLEY---BAD/2026/TC-9/0068

# Summary

- Developed as a backend development project.
- LaunderIQ – Making Laundry Management Easier.