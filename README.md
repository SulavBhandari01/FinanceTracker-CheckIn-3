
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

The mobile application demonstration was recorded using Expo Go on a physical iPhone. Testing was performed to verify the core application features, financial calculations, authentication, and input validation.

### 11.1 Required Test Cases

| Test ID | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC-01 | Create a new account | A new user account is created | Not verified during testing | Not verified |
| TC-02 | Register with an invalid email | Validation error is displayed | Not tested separately | Not verified |
| TC-03 | Submit empty password | Login is rejected | Validation failed message displayed | Pass |
| TC-04 | Sign in with valid credentials | User accesses the dashboard | Dashboard opened successfully | Pass |
| TC-05 | Sign in with incorrect credentials | Login is rejected | Invalid email or password message displayed | Pass |
| TC-06 | Add an income transaction | Income is recorded | Total income of $1,300 displayed | Pass |
| TC-07 | Add an expense transaction | Expense is recorded | Total expenses of $300 displayed | Pass |
| TC-08 | Enter an invalid transaction amount | Invalid amount is rejected | Not tested | Not verified |
| TC-09 | View the dashboard | Correct financial information is displayed | Final balance of $1,000 displayed | Pass |
| TC-10 | View expense analytics | Expense information is displayed | Expense analytics displayed correctly | Pass |
| TC-11 | View income analytics | Income information is displayed | Income analytics displayed correctly | Pass |
| TC-12 | Change the profile picture | Profile picture is updated | Not verified during testing | Not verified |
| TC-13 | Switch application theme | Application theme changes | Light and dark modes displayed | Pass |
| TC-14 | Hide or show the balance | Balance visibility changes | Balance visibility changed successfully | Pass |
| TC-15 | Logout | User returns to the authentication screen | Authentication screen displayed | Pass |
| TC-16 | Submit invalid login input | Validation error is displayed | Validation failed message displayed | Pass |
| TC-17 | View transaction history | Recent transactions are displayed | Transaction history updated successfully | Pass |

### 11.2 Financial Calculation Verification

The following transactions were entered during the mobile application demonstration.

| Transaction | Type | Amount | Running Balance |
|---|---|---:|---:|
| Initial balance | - | $0 | $0 |
| Company salary | Income | $1,000 | $1,000 |
| Netflix subscription | Expense | $200 | $800 |
| Clothing | Expense | $100 | $700 |
| Allowance from mother | Income | $300 | $1,000 |

- Total income: $1,300
- Total expenses: $300
- Final balance: $1,000

The final balance displayed in the application matched the expected calculation.

### 11.3 Input Validation and Error Handling

Additional authentication tests were performed to verify that the application rejects invalid inputs and displays error messages instead of allowing unsuccessful login attempts.

#### Test 1: Invalid Login Input

An invalid email address and an empty password were submitted. The application rejected the input and displayed a "Validation failed" message.

![Invalid Login Input](screenshots/invalid_login.jpg)

#### Test 2: Empty Password

A valid email format was entered while the password field was left empty. The application rejected the login attempt and displayed a "Validation failed" message.

![Empty Password Validation](screenshots/empty_password.png)

#### Test 3: Incorrect Login Credentials

An incorrect password was entered for a registered email address. The application rejected the login attempt and displayed an "Invalid email or password" message.

![Incorrect Password Validation](screenshots/incorrect_password.jpg)

### 11.4 Testing Summary

- Total test cases: 17
- Passed: 13
- Failed: 0
- Not verified: 4

The observed test results demonstrate that the core application features, financial calculations, and authentication error handling work as expected in the tested scenarios.

The demonstration video provides evidence of successful application functionality, while the additional screenshots provide evidence of invalid input handling.

Tests that were not performed or observed are marked as not verified. The screenshots demonstrate user-facing error handling but do not independently establish whether validation occurs before an API request or at the backend.
 


## 12. Overcoming Abstraction Roadblocks

Prisma ORM simplifies database operations by allowing developers to interact with PostgreSQL through TypeScript. However, database configuration, schema migrations, and integrity constraints sometimes require investigation beyond the ORM layer.

### 12.1 Problem Encountered

During local database verification, Prisma failed to execute the migration status command:

```bash
npx prisma migrate status
```

The following error was returned:

```text
Error code: P1012
Environment variable not found: DATABASE_URL_UNPOOLED.
```

The error prevented Prisma from completing its configuration validation and connecting to the database.

### 12.2 Root Cause Analysis

The Prisma schema required two database connection environment variables:

- DATABASE_URL
- DATABASE_URL_UNPOOLED

Inspection of the local project directory revealed that the required environment configuration was missing.

Instead of modifying the application code or the deployed database, a local PostgreSQL 16 database was started using Docker.

```bash
docker compose up -d postgres
docker compose exec postgres pg_isready
```

PostgreSQL confirmed that it was accepting connections.

The required environment variables were then configured to point to the local PostgreSQL database.

### 12.3 Resolution

After configuring the database connection, the existing Prisma migrations were applied.

```bash
npx prisma migrate deploy
```

Both migrations were successfully applied:

- 20260917142607_init
- 20260925150000_add_username

The migration status was checked again:

```bash
npx prisma migrate status
```

The following result confirmed successful migration deployment:

```text
Database schema is up to date!
```

### 12.4 Investigating Beyond the ORM Layer

Although Prisma reported that the migrations were successfully applied, direct SQL queries were executed to independently verify the underlying PostgreSQL schema and database integrity constraints.

The username migration was selected for investigation because it introduces a required and unique username field while accounting for existing user records.

The migration performs four operations:

1. Adds the username column to the users table.
2. Generates usernames for existing accounts.
3. Applies the NOT NULL constraint.
4. Creates a unique index to prevent duplicate usernames.

#### SQL Query 1: Verify the Username Column

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'users'
AND column_name = 'username';
```

Actual result:

| column_name | data_type | is_nullable |
|---|---|---|
| username | text | NO |

The result confirmed that the username column exists and does not permit NULL values.

#### SQL Query 2: Verify the Unique Index

```sql
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'users'
AND indexname = 'users_username_key';
```

Actual result:

```sql
CREATE UNIQUE INDEX users_username_key
ON public.users USING btree (username);
```

The result confirmed that PostgreSQL enforces username uniqueness through a database-level unique index.

Both queries were executed directly through the PostgreSQL command-line interface (psql), bypassing Prisma's ORM query abstraction.

### 12.5 Troubleshooting Results

| Verification | Result |
|---|---|
| Database configuration error identified | Successful |
| Local PostgreSQL connection established | Successful |
| Initial database migration applied | Successful |
| Username migration applied | Successful |
| Migration status verified | Successful |
| Username NOT NULL constraint verified | Successful |
| Username unique index verified | Successful |

### 12.6 Lessons Learned

This troubleshooting exercise demonstrated that ORM tools simplify application development but do not eliminate the need to understand the underlying database.

Direct SQL queries provided independent verification of database structures and integrity constraints rather than relying exclusively on Prisma's migration status.

The exercise also reinforced the importance of environment configuration, schema migrations, database constraints, and SQL-based troubleshooting.

All troubleshooting and verification were performed in an isolated local PostgreSQL environment without modifying the deployed production database or application source code.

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
