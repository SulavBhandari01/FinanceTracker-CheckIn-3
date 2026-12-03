# Finance Tracker Database Design

**Project:** International Student Finance Tracker  
**Database:** PostgreSQL  
**Focus:** Normalization through Third Normal Form (3NF), data integrity, and relational design

## 1. Problem definition

International students often receive income in one currency and pay expenses in another. This application records income and expenses, organizes transactions into categories, stores manual exchange-rate information, and compares monthly expenses with budgets.

The database must avoid duplicated user, category, and currency information while preserving the original transaction amount and its converted base-currency amount.

## 2. Initial two-table design

The first design uses two tables:

```text
USERS(
  user_id,
  user_name,
  email
)

TRANSACTIONS(
  transaction_id,
  user_id,
  user_name,
  category_name,
  amount,
  currency_code,
  exchange_rate,
  converted_amount,
  transaction_date,
  description
)
```

Primary keys:

```text
USERS.user_id
TRANSACTIONS.transaction_id
```

Foreign key:

```text
TRANSACTIONS.user_id → USERS.user_id
```

This design can store transactions, but it repeats user names and stores category and exchange-rate details directly inside transaction rows.

## 3. Normalization process

### First Normal Form (1NF)

The table satisfies 1NF when:

- Every column contains one atomic value.
- Each row represents one transaction.
- A transaction does not contain a list of categories or expenses in one field.
- Each row has a unique `transaction_id`.

The functional dependency is:

```text
transaction_id → user_id, user_name, category_name, amount,
currency_code, exchange_rate, converted_amount,
transaction_date, description
```

### Second Normal Form (2NF)

The tables use single-column primary keys, so there are no partial dependencies on part of a composite key. Therefore, the initial design satisfies the key requirement for 2NF.

However, the design still repeats descriptive information. For example, `user_name` depends on `user_id`, not directly on the transaction. Category and currency descriptions would also depend on their own identifiers rather than on the transaction.

### Third Normal Form (3NF)

To reach 3NF, remove transitive dependencies:

```text
user_id       → user_name, email
category_id   → category_name, category_type
currency_code → currency_name, symbol
budget_id     → budget details
```

The final design separates these facts into their own tables. Transactions keep only the foreign keys and values that describe the transaction itself.

## 4. Final normalized schema

### USERS

```text
USERS(
  user_id PK,
  name,
  email UNIQUE,
  password_hash,
  base_currency FK → CURRENCIES.currency_code,
  created_at,
  updated_at
)
```

### CATEGORIES

```text
CATEGORIES(
  category_id PK,
  user_id FK → USERS.user_id,
  name,
  type,
  created_at,
  UNIQUE(user_id, name)
)
```

`type` is either `INCOME` or `EXPENSE`.

### CURRENCIES

```text
CURRENCIES(
  currency_code PK,
  name,
  symbol
)
```

### EXCHANGE_RATES

```text
EXCHANGE_RATES(
  exchange_rate_id PK,
  user_id FK → USERS.user_id,
  from_currency FK → CURRENCIES.currency_code,
  to_currency FK → CURRENCIES.currency_code,
  rate,
  effective_date,
  created_at,
  UNIQUE(user_id, from_currency, to_currency, effective_date)
)
```

### TRANSACTIONS

```text
TRANSACTIONS(
  transaction_id PK,
  user_id FK → USERS.user_id,
  category_id FK → CATEGORIES.category_id,
  currency_code FK → CURRENCIES.currency_code,
  exchange_rate_id FK → EXCHANGE_RATES.exchange_rate_id,
  amount,
  base_amount,
  transaction_date,
  description,
  created_at,
  updated_at
)
```

`amount` preserves the original amount paid. `base_amount` stores the converted value in the user's base currency.

### BUDGETS

```text
BUDGETS(
  budget_id PK,
  user_id FK → USERS.user_id,
  category_id FK → CATEGORIES.category_id,
  currency_code FK → CURRENCIES.currency_code,
  month,
  limit_amount,
  created_at,
  updated_at,
  UNIQUE(user_id, category_id, month)
)
```

## 5. Entity-Relationship diagram

```mermaid
erDiagram
    USERS ||--o{ CATEGORIES : owns
    USERS ||--o{ TRANSACTIONS : records
    USERS ||--o{ BUDGETS : creates
    USERS ||--o{ EXCHANGE_RATES : saves
    CURRENCIES ||--o{ TRANSACTIONS : uses
    CURRENCIES ||--o{ BUDGETS : measures
    CURRENCIES ||--o{ EXCHANGE_RATES : source_currency
    CURRENCIES ||--o{ EXCHANGE_RATES : target_currency
    CATEGORIES ||--o{ TRANSACTIONS : classifies
    CATEGORIES ||--o{ BUDGETS : limits
    EXCHANGE_RATES ||--o{ TRANSACTIONS : converts
```

## 6. Anomalies in the early design

### Update anomaly

If a user's name is stored in 30 transaction rows, changing the name requires 30 updates. If one row is missed, the database contains conflicting names. In the 3NF design, the name is updated once in `USERS`.

### Insert anomaly

The early design cannot store a new category unless a transaction exists for that category. In the normalized design, a category can be inserted independently into `CATEGORIES`.

### Delete anomaly

If the only transaction for a user is deleted, the early design may also lose the only stored copy of the user's related information. In the normalized design, user and category records are stored independently and are protected by explicit foreign-key rules.

## 7. Data-integrity rules

- Primary keys uniquely identify every record.
- Foreign keys prevent orphaned transactions, budgets, and categories.
- Monetary amounts use `DECIMAL`, not floating-point numbers.
- Amounts, rates, and budget limits must be positive.
- Currency codes must reference `CURRENCIES`.
- A category and budget must belong to the same user as the related record.
- Budgets can only use expense categories.
- A user cannot have two budgets for the same category and month.
- Category names must be unique per user.
- Deleting a user may delete their dependent data; deleting a category or currency with dependent records is restricted.

## 8. Relational-algebra queries

Notation:

- `σ` = selection
- `π` = projection
- `⋈` = join
- `γ` = grouping/aggregation

### Query 1: Retrieve all expenses for one user

Relational algebra:

```text
σ(user_id = U AND type = 'EXPENSE')
(TRANSACTIONS ⋈ CATEGORIES)
```

SQL equivalent:

```sql
SELECT t.*
FROM transactions AS t
JOIN categories AS c ON c.category_id = t.category_id
WHERE t.user_id = :user_id
  AND c.type = 'EXPENSE';
```

### Query 2: Retrieve transactions for a month

Relational algebra:

```text
σ(user_id = U AND transaction_date >= start
  AND transaction_date < end)(TRANSACTIONS)
```

SQL equivalent:

```sql
SELECT *
FROM transactions
WHERE user_id = :user_id
  AND transaction_date >= :month_start
  AND transaction_date < :next_month_start;
```

### Query 3: Display transactions with category names

Relational algebra:

```text
π(transaction_id, amount, transaction_date, category_name)
(TRANSACTIONS ⋈ CATEGORIES)
```

SQL equivalent:

```sql
SELECT t.transaction_id, t.amount, t.transaction_date, c.name AS category_name
FROM transactions AS t
JOIN categories AS c ON c.category_id = t.category_id
WHERE t.user_id = :user_id;
```

### Query 4: Display transactions with exchange-rate information

Relational algebra:

```text
π(transaction_id, amount, rate, base_amount)
(TRANSACTIONS ⋈ EXCHANGE_RATES)
```

SQL equivalent:

```sql
SELECT t.transaction_id, t.amount, e.rate, t.base_amount
FROM transactions AS t
JOIN exchange_rates AS e ON e.exchange_rate_id = t.exchange_rate_id
WHERE t.user_id = :user_id;
```

### Query 5: Calculate monthly spending by category

Relational algebra:

```text
γ(category_id; SUM(base_amount))
(σ(user_id = U AND transaction_date >= start
   AND transaction_date < end)(TRANSACTIONS))
```

SQL equivalent:

```sql
SELECT category_id, SUM(base_amount) AS total_spending
FROM transactions
WHERE user_id = :user_id
  AND transaction_date >= :month_start
  AND transaction_date < :next_month_start
GROUP BY category_id;
```

## 9. Reflection

The main challenge was separating transaction facts from descriptive facts. The early design was easy to write because everything was stored in one transaction record, but it created duplication and update problems. Identifying functional dependencies showed that user, category, currency, and exchange-rate information had independent owners. Decomposing those facts into separate tables produced a 3NF design without losing transaction information. Foreign keys, unique constraints, decimal types, and indexes then preserve consistency and support the app's main queries.

## 10. Implementation source

The executable Prisma representation of this schema is stored in:

```text
prisma/schema.prisma
```

This document is the teacher-facing explanation of the database design; application/API implementation is outside the scope of this submission.
