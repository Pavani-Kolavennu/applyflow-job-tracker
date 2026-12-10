# ApplyFlow – Job Application Tracker

ApplyFlow is a MERN-stack web application designed to help job seekers organize and manage their job applications in one place.

It allows users to track application progress, maintain application details and raise support requests. The application also provides an administrator portal for monitoring platform statistics and managing user support requests.

## Features

### 1. User Features

- **User Registration and Login:** Create an account and securely authenticate.
- **Application Management:** Create, view, update and delete personal job applications.
- **Application Status Tracking:** Track applications through different stages:
  - Applied
  - Screening
  - Interview
  - Offer
  - Rejected
  - Withdrawn
- **Application Details:** Maintain company name, job position, job type, location, application date and notes.
- **Support Tickets:** Create support requests and view submitted tickets.
- **Admin Responses:** View administrator replies and ticket status updates.

### 2. Admin Features

- **Admin Authentication:** Access the administrator portal through a seeded administrator account.
- **Platform Statistics:** View registered user count, total application count and application status statistics.
- **Support Ticket Management:** View support requests submitted by users.
- **Ticket Responses:** Reply to user support requests.
- **Ticket Status Management:** Update ticket statuses:
  - Open
  - In Progress
  - Resolved

### 3. Access Control and Security

- Authentication is implemented using JSON Web Tokens (JWT).
- Passwords are hashed before being stored.
- JWT authentication uses HTTP-only cookies.
- Role-based authorization separates USER and ADMIN permissions.
- Users can access and modify only their own applications and support tickets.
- Administrators can access platform statistics and manage support tickets.
- Administrators cannot access individual users' private application records.
- Public registration does not allow users to assign themselves administrator privileges.
- Request validation is implemented using Zod.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| API Testing | Postman, Node.js Test Runner |
| Version Control | Git, GitHub |
| AI Development Tool | Code0 VS Code Extension |

## Application Architecture

ApplyFlow follows a frontend-backend architecture.

```text
applyflow-job-tracker/
│
├── ApplyFlowFrontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── ApplyFlowBackend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── scripts/
│   │   ├── services/
│   │   └── server.js
│   │
│   ├── test/
│   ├── package.json
│   └── .env.example
│
├── docs/
├── .gitignore
└── README.md
```

### Request Flow

1. Users interact with the React frontend.
2. The frontend sends HTTP requests to the Express backend.
3. Authentication middleware verifies the user's JWT.
4. Authorization middleware checks the user's role for protected routes.
5. Controllers process requests and interact with MongoDB through Mongoose.
6. The backend returns JSON responses to the frontend.

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js (20.19+ or 22+)
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Pavani-Kolavennu/applyflow-job-tracker.git

cd applyflow-job-tracker
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd ApplyFlowBackend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `ApplyFlowBackend` directory using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_at_least_32_characters
CLIENT_ORIGIN=http://localhost:5173

ADMIN_NAME=Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_secure_admin_password
```

Replace the example values with your own configuration.

**Important:** Never commit your `.env` file or expose database credentials, JWT secrets or administrator passwords publicly.

### 3. Start the Backend

For development:

```bash
npm run dev
```

To start without Nodemon:

```bash
npm start
```

The backend runs on:

```text
http://localhost:5000
```

### 4. Administrator Account Setup

Configure the administrator credentials in the backend `.env` file.

From the backend directory, execute:

```bash
npm run seed:admin
```

This runs the administrator seed script, which creates the administrator account if it does not already exist.

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory from the project root:

```bash
cd ApplyFlowFrontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## API Health Check

The backend provides a health-check endpoint:

```http
GET http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "message": "Server is healthy."
}
```

## Testing

The backend includes automated tests using Node.js's built-in test runner (`node:test`) and assertion library (`node:assert/strict`).

### Run Automated Tests

Navigate to the backend directory:

```bash
cd ApplyFlowBackend
```

Run:

```bash
npm test
```

### Test Coverage

The automated tests cover:

| Area | Test Scenarios |
|---|---|
| Authentication | Registration validation, email normalization, duplicate registration and role assignment |
| Application Management | Create, list, retrieve, update and delete applications |
| Authorization | Authentication requirements, role restrictions and application ownership |
| Input Validation | Invalid IDs, missing required fields and invalid application statuses |
| Support Tickets | Ticket creation, retrieval and ownership restrictions |
| Admin Functionality | Aggregate statistics, ticket management, replies and status updates |

### Test Results

Latest automated test execution:

- Total tests: 18
- Passed: 18
- Failed: 0

The automated tests use mock models to verify route and application logic without requiring a live MongoDB connection.

Additional API workflows were manually tested using Postman, and frontend workflows were verified through the browser.

## Screenshots and Demo

Screenshots and demonstration details will be added here.

Planned screenshots:

1. Login and Registration
2. User Dashboard
3. Application Management
4. Application Creation and Editing
5. Admin Dashboard
6. Support Ticket Management

## AI-Assisted Development – Code0

Code0 was used as an AI development assistant during the development of ApplyFlow.

It assisted with application understanding, implementation, debugging and development workflows.

The development activities, prompts, independent verification steps and outcomes are documented separately:

**[Code0 Development Activities](docs/CODE0_USAGE.md)**

## Known Limitations

- ApplyFlow is designed to track job applications; it does not automatically submit job applications to company websites.
- Email notifications are not currently implemented.
- Real-time support updates are not implemented.
- Administrators can view aggregate application statistics but cannot access individual users' application records.
- Automated backend tests use mock models rather than a live MongoDB database.

## Future Enhancements

- Application search and filtering.
- Dashboard analytics and visual progress reports.
- Email notifications for important application updates.
- Additional frontend and database integration tests.

## Author

**Kolavennu Pavani**

- GitHub: [Pavani-Kolavennu](https://github.com/Pavani-Kolavennu)
- Project Repository: [ApplyFlow – Job Application Tracker](https://github.com/Pavani-Kolavennu/applyflow-job-tracker)

---
