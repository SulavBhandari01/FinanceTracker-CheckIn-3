
# FinanceTracker

## Project Check-in 3

## 1. Introduction

FinanceTracker is a mobile application that helps international students manage their personal finances. Users can record income and expenses, check their balance and view their spending history.

For this check-in, we worked on connecting the database to the mobile application, testing the application and handling invalid user inputs.

## 2. Technologies Used

| Component | Technology |
|---|---|
| Frontend | React Native and Expo |
| Backend | Node.js and Express |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Database Hosting | Neon |
| Backend Hosting | Vercel |
| Authentication | JWT |

## 3. Database Integration

The database consists of six main tables.

- Users
- Categories
- Transactions
- Budgets
- Currencies
- Exchange rates

We normalized the database to reduce data duplication and maintain relationships between tables.

The mobile application communicates with the backend through REST APIs. The backend uses Prisma to access the PostgreSQL database.

For example, when a user registers, the account information is sent to the backend. The backend validates the information and uses Prisma to create the user record.

The database design and normalization details can be found in the following files.

[Database Design](docs/database-design.md)

[Normalization](assignment/checkin-2-normalization.md)

[Prisma Schema](prisma/schema.prisma)

### Validation and Authentication

The application has forms for registration, login and transaction entry.

The validation requirements include checking required fields, email formats, login credentials and transaction amounts.

We use JWT for authentication. Protected API requests require an authentication token.

Database credentials and authentication secrets are stored in environment variables.

## 4. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/categories | Get categories |
| POST | /api/categories | Add category |
| GET | /api/currencies | Get currencies |
| POST | /api/exchange-rates | Add exchange rate |
| GET | /api/transactions | Get transactions |
| POST | /api/transactions | Add transaction |
| GET | /api/budgets | Get budgets |
| POST | /api/budgets | Add budget |
| GET | /api/reports/monthly | Get monthly report |

## 5. Running the Application

### Backend

Install the dependencies.

```bash
npm ci
```

Create a local .env file with the following environment variables.

```text
DATABASE_URL
DATABASE_URL_UNPOOLED
JWT_SECRET
```

Configure the database variables for the local PostgreSQL instance and set a JWT secret.

Start the database and backend.

```bash
docker compose up -d postgres
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Local backend URL:

http://localhost:3000

### Mobile Application

```bash
cd mobile
npm install
```

Set the API URL in the mobile .env file.

```text
EXPO_PUBLIC_API_URL=https://finance-tracker-1gxx.vercel.app
```

Start Expo.

```bash
npx expo start -c --tunnel
```

Scan the QR code using Expo Go.

### Deployment

The backend is hosted on Vercel and the database is hosted on Neon.

Backend URL:

https://finance-tracker-1gxx.vercel.app/

Health check:

https://finance-tracker-1gxx.vercel.app/health

## 6. Application Testing

We tested the application on an iPhone using Expo Go.

| ID | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC-01 | Create account | Account created | Not tested | Not verified |
| TC-02 | Invalid registration email | Error displayed | Not tested | Not verified |
| TC-03 | Empty password | Login rejected | Validation failed | Pass |
| TC-04 | Valid login | Dashboard opens | Dashboard opened | Pass |
| TC-05 | Incorrect password | Login rejected | Error displayed | Pass |
| TC-06 | Add income | Income recorded | $1300 displayed | Pass |
| TC-07 | Add expense | Expense recorded | $300 displayed | Pass |
| TC-08 | Invalid transaction amount | Input rejected | Not tested | Not verified |
| TC-09 | Check balance | Correct balance | $1000 displayed | Pass |
| TC-10 | Expense analytics | Expense data displayed | Displayed | Pass |
| TC-11 | Income analytics | Income data displayed | Displayed | Pass |
| TC-12 | Change profile picture | Picture updated | Not tested | Not verified |
| TC-13 | Change theme | Theme changes | Theme changed | Pass |
| TC-14 | Hide balance | Balance hidden | Balance hidden | Pass |
| TC-15 | Logout | Login screen opens | Login screen opened | Pass |
| TC-16 | Invalid login input | Error displayed | Validation failed | Pass |
| TC-17 | Transaction history | Transactions displayed | History updated | Pass |

### Balance Calculation

We entered the following transactions during the demonstration.

| Transaction | Type | Amount | Balance |
|---|---|---:|---:|
| Starting balance | | $0 | $0 |
| Salary | Income | $1000 | $1000 |
| Netflix | Expense | $200 | $800 |
| Clothing | Expense | $100 | $700 |
| Allowance | Income | $300 | $1000 |

Total income: $1300

Total expenses: $300

Final balance: $1000

The balance displayed in the application matched our calculation.

### Invalid Input Testing

We performed three additional login tests.

#### Invalid Login Input

We entered an invalid email and left the password empty. The application displayed a validation error.

![Invalid Login](screenshots/invalid_login.jpg)

#### Empty Password

We entered a valid email format and left the password empty. The application rejected the login attempt.

![Empty Password](screenshots/empty_password.png)

#### Incorrect Password

We entered an incorrect password. The application displayed an invalid email or password message.

![Incorrect Password](screenshots/incorrect_password.jpg)

### Test Results

Total tests: 17

Passed: 13

Failed: 0

Not verified: 4

The additional login tests were performed separately from the demonstration video. We confirmed that invalid inputs were rejected but did not separately verify whether the errors came from the frontend or backend.

## 7. Overcoming Abstraction Roadblocks

While checking the database locally, we encountered an error when running the following command.

```bash
npx prisma migrate status
```

Error received:

```text
Error code: P1012
Environment variable not found: DATABASE_URL_UNPOOLED.
```

We checked the project directory and found that the local database environment configuration was missing.

We started PostgreSQL using Docker.

```bash
docker compose up -d postgres
docker compose exec postgres pg_isready
```

After confirming that PostgreSQL was running, we configured the required database environment variables and ran the migrations.

```bash
npx prisma migrate deploy
npx prisma migrate status
```

Both migrations were applied successfully.

```text
20260917142607_init
20260925150000_add_username
```

Prisma returned the following result.

```text
Database schema is up to date!
```

### Direct SQL Verification

We wanted to check whether the username constraints were actually created in PostgreSQL instead of relying only on the Prisma migration status.

The username migration adds a username column, assigns usernames to existing accounts when present and applies the required database constraints.

We used the PostgreSQL command line to run SQL queries directly.

```bash
docker compose exec postgres psql -U postgres -d finance_tracker
```

### Query 1

Check whether the username column exists and allows null values.

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'users'
AND column_name = 'username';
```

Result:

| column_name | data_type | is_nullable |
|---|---|---|
| username | text | NO |

This confirmed that the username column does not allow null values.

### Query 2

Check whether the username has a unique index.

```sql
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'users'
AND indexname = 'users_username_key';
```

Result:

```sql
CREATE UNIQUE INDEX users_username_key
ON public.users USING btree (username);
```

This confirmed that PostgreSQL prevents duplicate usernames.

Using SQL directly helped us verify the database constraints without relying on Prisma.

We performed this verification on the local Docker database. No changes were made to the deployed Neon database. We did not separately test the migration with existing user records.

## 8. Demonstration Video

The demonstration was recorded on an iPhone using Expo Go.

The video shows login, the dashboard, income and expense entry, transaction history, analytics, balance visibility, theme switching and logout.

[FinanceTracker Demo Video](FinanceTracker_Demo.mp4)
