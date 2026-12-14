# Expense Tracker

A full-stack MERN app to record daily expenses, filter them by month and category, see a monthly summary, and track spending against a monthly budget limit.

## Features

- Add, edit and delete expenses (title, amount, category, date, optional note)
- Filter the list by month and category
- Monthly summary: total spent, expense count, and category-wise breakdown
- Monthly budget limit, saved in MongoDB, with remaining amount, percent used and an over-budget warning
- Request validation (express-validator) and a central error handler on the API
- Form errors, loading states and API errors shown in the UI

## Tech Stack

- **Frontend:** React (Vite), plain CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Atlas) with Mongoose
- **Validation:** express-validator
- **Testing:** [Jest + Supertest, fill in once done]
- **AI tool:** Code0 (VS Code extension)

## Architecture

```
expense-tracker/
├── backend/
│   ├── app.js                  Express app, routes, error handlers
│   ├── server.js               DB connection and server start
│   ├── models/                 Expense.js, Budget.js
│   ├── controllers/            expenseController.js, summaryController.js
│   ├── routes/                 expenses.js, summary.js
│   ├── middleware/             validation.js, errorHandler.js
│   └── .env.example
├── frontend/
│   └── src/
│       ├── api.js              All API calls in one place
│       ├── App.jsx             State and data loading
│       └── components/         ExpenseForm, ExpenseList, CategoryFilter, Summary
└── docs/screenshots/
```

Request flow: `Request → routes → validation middleware → controller → Mongoose model → MongoDB`. Any error goes to `errorHandler.js` and returns a consistent JSON response.

### API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?month=YYYY-MM&category=Food` | List expenses (filters optional) |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/summary?month=YYYY-MM` | Monthly total, category breakdown, budget status |
| GET / PUT | `/api/budgets/:month` | Read or set the budget for a month |
| GET | `/api/health` | Health check |

## Setup and Installation

Requirements: Node.js 18+, a MongoDB Atlas cluster (or local MongoDB).

```bash
git clone https://github.com/parthosingh/expense-tracker.git
cd expense-tracker

cd backend
npm install
cp .env.example .env      # then put your own MongoDB URI in .env

cd ../frontend
npm install
```

`backend/.env`:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/expense-tracker
PORT=5000
```

## Running the Application

Terminal 1 (backend):

```bash
cd backend
npm run dev
```

Terminal 2 (frontend):

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` to `http://localhost:5000`.

## Testing

## Testing

Backend API tests use Jest and Supertest (`backend/tests/expenses.test.js`, 26 tests): create/list/update/delete, month and category filters, validation errors, 404 and invalid ids, monthly summary, and budgets.

```bash
cd backend
npm test
```

Tests run against a separate database (`expense-tracker-test`) on the cluster in `MONGODB_URI`; a guard refuses to run if the database name does not contain "test", and the test database is dropped afterwards. I first tried `mongodb-memory-server`, but its binary would not start on my Windows machine (`spawn UNKNOWN`), so I switched to this approach.

I also checked that the tests catch real regressions by temporarily changing `$lt` to `$lte` in the date filter and reversing the summary sort; the relevant tests failed, and I reverted the changes.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)
![Validation error](docs/screenshots/validation-error.png)
![Over budget](docs/screenshots/over-budget.png)

Demo video: [link]

## AI Development Experience (Code0)

I used the Code0 VS Code extension (OpenRouter free model). [Write one honest line about how much of the code Code0 helped with.]

### Task 1: Project planning (Planned mode)
- **What I asked:** A project plan and folder structure for a MERN expense tracker.
- **How it helped:** It produced a phased plan with tasks and verification commands.
- **What I verified/changed:** It had added authentication and a separate Category model that I did not need, and had no testing phase. I asked it to remove both and add validation, error handling, Jest + Supertest tests, .env.example and .gitignore.
- **Outcome:** A smaller, focused 23-task plan that I approved.

### Task 2: [fill after doing it]
- **What I asked:**
- **How it helped:**
- **What I verified:**
- **Outcome:**

### Task 3: [fill after doing it]

### Task 4: [fill after doing it]

## Known Limitations

- Single user, no authentication
- The category filter applies to the expense list only; the summary always covers the whole month
- No pagination on the expense list
- No automated frontend tests
- [Add the real bugs you found and what you did about them]
