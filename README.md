
# FinanceTracker

## Project Check-in 3: High-Level Integration and Demonstration

## 1. Project Overview

FinanceTracker is a mobile application designed to help international students manage their personal finances. The application allows users to record their income and expenses, view their financial activities, and understand their spending habits.

The main goal of this project is to connect a normalized relational database with a mobile application using an API and Object-Relational Mapping (ORM). The project also focuses on data integrity, input validation, authentication, and application testing.

## 2. Application Features

- User account creation
- User sign-in and logout
- Personal financial dashboard
- Income and expense tracking
- Transaction categorization
- Transaction history
- Income and expense analytics
- Profile picture customization
- Balance visibility control
- Light and dark mode

## 3. Technology Stack

| Component | Technology |
|---|---|
| Mobile Frontend | React Native and Expo |
| Backend | Node.js and Express.js |
| Programming Language | TypeScript |
| Database | PostgreSQL |
| Database Hosting | Neon |
| ORM | Prisma |
| API | REST API |
| Authentication | JSON Web Token (JWT) |
| Backend Deployment | Vercel |
| Version Control | Git and GitHub |
| Mobile Testing | Expo Go on iOS |

## 4. Application Architecture

The application is divided into four main layers: the mobile frontend, the backend API, the ORM layer, and the database.

```mermaid
flowchart TD
    A[Mobile Application - React Native and Expo]
    B[REST API - Express.js]
    C[Prisma ORM]
    D[PostgreSQL Database - Neon]

    A <--> B
    B <--> C
    C <--> D
```

The mobile application provides the interface through which users interact with the system. The REST API handles requests from the mobile application. Prisma acts as a connection between the backend and the PostgreSQL database.

This structure separates the user interface, application logic, and database operations, making the application easier to maintain and update.

## 5. Database and ORM Integration

The project uses PostgreSQL as its relational database and Prisma as its ORM.

Prisma allows the backend to interact with the database using TypeScript instead of writing raw SQL for every database operation.

The database supports information related to:

- Users
- Categories
- Transactions
- Budgets
- Currencies
- Exchange rates

The database was designed using normalization principles to reduce unnecessary data duplication and maintain data integrity.

The database schema and normalization process are available in:

[Database Design Documentation](docs/database-design.md)

The Prisma schema defines the database models, relationships, and constraints.

### Example of Application Integration

When a user creates an account:

1. The user enters account information in the mobile application.
2. The application sends a request to the registration API.
3. The backend processes and validates the request.
4. Prisma communicates with the PostgreSQL database.
5. The user account is created if the request is valid.
6. The backend returns a response to the mobile application.

This process demonstrates how the mobile application communicates with the relational database through the API and ORM layers.

## 6. Front-End Integrity and Validation

Input validation is important because incorrect or incomplete data can cause application errors and affect database integrity.

The application includes forms for account creation, login, and financial transactions.

The following validation requirements are considered during application testing:

- Required fields should not be left empty.
- Email addresses should follow a valid format.
- Incorrect login credentials should be rejected.
- Transaction amounts should be valid positive numbers.
- Required transaction information should be provided.
- Invalid requests should display appropriate error messages.
- Unauthorized users should not access protected API endpoints.

Validation at the frontend helps prevent unnecessary requests from reaching the backend. Backend validation and database constraints provide additional protection.

The actual validation results are documented in the testing section.

## 7. Authentication and Security

The application uses JSON Web Tokens (JWT) for authentication.

After a successful login, the backend returns an authentication token. This token is used when communicating with protected API endpoints.

Authenticated API requests use the following header:

```text
Authorization: Bearer <token>
```

Sensitive information such as database credentials and JWT secrets is managed through environment variables and should not be uploaded to GitHub.

## 8. Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create a user account |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/categories | Retrieve categories |
| POST | /api/categories | Create a category |
| GET | /api/currencies | Retrieve currencies |
| POST | /api/exchange-rates | Add exchange rates |
| GET | /api/transactions | Retrieve transactions |
| POST | /api/transactions | Create a transaction |
| GET | /api/budgets | Retrieve budgets |
| POST | /api/budgets | Create a budget |
| GET | /api/reports/monthly | Retrieve a monthly financial report |

Example monthly report request:

```text
/api/reports/monthly?month=2026-09-01
```

## 9. Project Setup and Installation

### Prerequisites

- Node.js
- npm
- Git
- Docker Desktop for local database setup
- Expo Go for mobile testing

### Backend Setup

Install the project dependencies:

```bash
npm install
```

Create the environment configuration file:

```bash
cp .env.example .env
```

Configure the required environment variables for the database and authentication.

Start the local PostgreSQL database:

```bash
docker compose up -d postgres
```

Run the database migration:

```bash
npx prisma migrate dev --name init
```

Seed the database:

```bash
npm run prisma:seed
```

Start the backend:

```bash
npm run dev
```

The local API runs at:

```text
http://localhost:3000
```

### Mobile Application Setup

Navigate to the mobile application directory:

```bash
cd mobile
```

Install the dependencies:

```bash
npm install
```

Configure the API URL in the mobile `.env` file:

```text
EXPO_PUBLIC_API_URL=https://finance-tracker-1gxx.vercel.app
```

Start the Expo development server:

```bash
npx expo start -c
```

If there are network connection issues, use tunnel mode:

```bash
npx expo start -c --tunnel
```

Scan the QR code using an iOS or Android device with Expo Go installed.

## 10. Backend Deployment

The backend is deployed using Vercel, and the PostgreSQL database is hosted using Neon.

The following environment variables are required for the production backend:

```text
DATABASE_URL
DATABASE_URL_UNPOOLED
JWT_SECRET
```

### Deployed API

https://finance-tracker-1gxx.vercel.app/

### Health Check

https://finance-tracker-1gxx.vercel.app/health

### Backend Verification

The following commands can be used to validate the Prisma schema, generate the Prisma client, and build the backend:

```bash
npx prisma validate
npx prisma generate
npm run build
```

## 11. Application Testing

The mobile application demonstration was recorded using Expo Go on a physical iPhone.

The purpose of testing is to verify that the core features work correctly and that the application handles user inputs appropriately.

### Required Test Cases

| Test ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC-01 | Create a new account | A new user account is created | To verify |
| TC-02 | Register with an invalid email | Validation error is displayed | To verify |
| TC-03 | Submit empty required fields | Submission is prevented | To verify |
| TC-04 | Sign in with valid credentials | User accesses the dashboard | To verify |
| TC-05 | Sign in with incorrect credentials | Login is rejected | To verify |
| TC-06 | Add an income transaction | Income is recorded | To verify |
| TC-07 | Add an expense transaction | Expense is recorded | To verify |
| TC-08 | Enter an invalid transaction amount | Invalid amount is rejected | To verify |
| TC-09 | View the dashboard | Financial information is displayed | To verify |
| TC-10 | View expense analytics | Expense information is displayed | To verify |
| TC-11 | View income analytics | Income information is displayed | To verify |
| TC-12 | Change the profile picture | Profile picture is updated | To verify |
| TC-13 | Switch application theme | Application theme changes | To verify |
| TC-14 | Hide or show the balance | Balance visibility changes | To verify |
| TC-15 | Logout | User returns to the authentication screen | To verify |

The test cases are used to evaluate the application functionality, input validation, and user experience.

## 12. Overcoming Abstraction Roadblocks

Prisma simplifies database operations by allowing developers to interact with PostgreSQL through TypeScript. However, using an ORM can sometimes make it difficult to identify the actual cause of database errors.

Direct SQL queries can help developers understand what is happening at the database level.

### Development Roadblock

This section will document an actual database-related issue encountered during the development of FinanceTracker.

### Troubleshooting Process

The troubleshooting documentation will include:

1. Description of the problem encountered.
2. Error or unexpected behavior observed through Prisma or the API.
3. Direct SQL queries used to investigate the problem.
4. Identification of the underlying cause.
5. Changes made to resolve the problem.
6. Verification of the solution.

The purpose of this process is to demonstrate how database problems can be investigated beyond the ORM layer.

## 13. Mobile Application Demonstration

The demonstration video shows FinanceTracker running on a physical iPhone.

The video demonstrates the application's main features, including user authentication, the financial dashboard, transaction management, analytics, profile customization, theme switching, and logout.

### Demo Video

[Watch FinanceTracker Application Demo](FinanceTracker_Demo.mp4)

## 14. Learning Outcomes

Through this project, we gained practical experience in:

- Designing and working with a normalized relational database.
- Connecting a mobile application to a backend API.
- Using Prisma ORM with PostgreSQL.
- Implementing user authentication.
- Working with frontend and backend validation.
- Testing mobile application features.
- Deploying a backend application.
- Using Git and GitHub for project collaboration.
- Understanding the importance of debugging at the database level.

## 15. Conclusion

FinanceTracker demonstrates how a relational database can be integrated with a mobile application using modern development tools.

The project combines database design, ORM, REST APIs, authentication, and mobile application development into a single application.

It provides a simple way for international students to manage their personal finances while demonstrating the practical application of database management concepts.

---

**Project Check-in 3**

**Database Management**

**FinanceTracker**
