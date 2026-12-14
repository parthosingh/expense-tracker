# Expense Tracker

A full-stack MERN app to record daily expenses, filter them by month and category, see a monthly summary, and track spending against a monthly budget limit.

## Features

- Add, edit and delete expenses (title, amount, category, date, optional note)
- Filter the list by month and category
- Monthly summary: total spent, expense count and a category-wise breakdown
- Monthly budget limit stored in MongoDB, with remaining amount, percent used and an over-budget warning
- Request validation (express-validator) and a central error handler on the API
- Loading states, form validation errors and API errors shown in the UI

Categories: Food, Transport, Shopping, Bills, Entertainment, Health, Other.

## Tech Stack

- **Frontend:** React (Vite), plain CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose
- **Validation:** express-validator
- **Testing:** Jest, Supertest
- **AI tool:** Code0 (VS Code extension)

## Architecture

```
expense-tracker/
├── backend/
│   ├── app.js                  Express app, routes, error handlers
│   ├── server.js               Database connection and server start
│   ├── models/                 Expense.js, Budget.js
│   ├── controllers/            expenseController.js, summaryController.js
│   ├── routes/                 expenses.js, summary.js
│   ├── middleware/             validation.js, errorHandler.js
│   ├── tests/                  expenses.test.js
│   └── .env.example
├── frontend/
│   └── src/
│       ├── api.js              All API calls in one place
│       ├── App.jsx             State and data loading
│       └── components/         ExpenseForm, ExpenseList, CategoryFilter, Summary
└── docs/screenshots/
```

Request flow:

```
Request -> routes -> validation middleware -> controller -> Mongoose model -> MongoDB
Any error -> errorHandler.js -> consistent JSON response
```

`app.js` (Express setup) and `server.js` (database connection) are separate files so the tests can import the app without starting a server.

### API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?month=YYYY-MM&category=Food` | List expenses (filters are optional) |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/summary?month=YYYY-MM` | Monthly total, category breakdown and budget status |
| GET / PUT | `/api/budgets/:month` | Read or set the budget for a month |
| GET | `/api/health` | Health check |

Errors return JSON, for example `400 { "message": "Validation failed", "errors": [{ "field": "amount", "message": "..." }] }`.

## Setup and Installation

Requirements: Node.js 18 or newer, and a MongoDB Atlas cluster (or a local MongoDB).

```bash
git clone https://github.com/parthosingh/expense-tracker.git
cd expense-tracker

cd backend
npm install
# create backend/.env from the example (copy on Windows, cp on Mac/Linux)
cp .env.example .env

cd ../frontend
npm install
```

Edit `backend/.env`:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/expense-tracker
PORT=5000
```

Never commit `.env`; it is in `.gitignore`.

If you see `querySrv ECONNREFUSED` when connecting to Atlas, your system DNS is not resolving the SRV record. `server.js` already sets Node's DNS servers (`dns.setServers`) as a workaround; keep those lines.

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

Backend API tests use Jest and Supertest (`backend/tests/expenses.test.js`, 26 tests). They cover create, list, update and delete, month and category filters, validation errors, 404s and invalid ids, the monthly summary, and budgets.

```bash
cd backend
npm test
```

The tests use the cluster in `MONGODB_URI` but a separate database, `expense-tracker-test`. A guard in the test setup refuses to run unless the database name contains "test", and the test database is dropped afterwards, so real data is never touched. I first tried `mongodb-memory-server`, but its binary would not start on my Windows machine (`spawn UNKNOWN`), so I switched to this approach.

To check that the tests catch real bugs, I temporarily changed `$lt` to `$lte` in the month filter. The test "filters by month and includes the last day, excludes the next month" failed because an expense dated 1 January appeared in December. I reverted the change and all tests passed again.

![Tests passing](docs/screenshots/npm-test.png)
![Mutation check](docs/screenshots/mutation-check.png)

I also tested every endpoint manually with PowerShell `Invoke-RestMethod`, and the UI flows in the browser: add, edit, delete, filters, budget, validation errors, and the backend-down state.

## Screenshots

![Dashboard] ![image alt](https://github.com/parthosingh/expense-tracker/blob/main/Screenshot%202026-12-14%20121254.png?raw=true)


![Validation error] ![image alt](https://github.com/parthosingh/expense-tracker/blob/main/Screenshot%202026-12-14%20121347.png?raw=true)


![Over budget] ![image alt](https://github.com/parthosingh/expense-tracker/blob/main/Screenshot%202026-12-14%20121500.png?raw=true)

Demo video: [ADD LINK HERE]

## AI Development Experience (Code0)

I used the Code0 VS Code extension with a free OpenRouter model. Code0 helped with planning, understanding the codebase and a security review. It did not manage to write the tests (see Task 3). Parts of the application code were written with help from another AI assistant; I ran, tested and reviewed each part myself.

### Task 1: Project planning (Planned mode)
- **What I asked:** A project plan and folder structure for a MERN expense tracker (CRUD, category filter, monthly summary, budget limit).
- **How it helped:** It produced a phased plan with tasks, a file list and verification commands.
- **What I verified/changed:** The first plan added authentication and a separate Category model that I did not need, and it had no testing phase. I asked Code0 to remove both and to add express-validator, central error handling, Jest and Supertest tests, `.env.example` and `.gitignore`.
- **Outcome:** A smaller 23-task plan that I approved. Code0 could not write files from the approved plan (it treated the repository as not checked out), so I built the app myself and used Code0 for the tasks below.

![Code0 plan](docs/screenshots/code0-plan.png)

### Task 2: Understanding the backend structure
- **What I asked:** To explain the structure of the backend folder in 5 lines.
- **How it helped:** It gave a correct overview of entry point, routes, controllers, models and middleware.
- **What I verified:** I compared it with my folders. One detail was wrong: it said middleware may handle "auth", but this app has no authentication; the middleware is validation and error handling.
- **Outcome:** I used the overview to cross-check my structure and fixed nothing, because the code was right.

### Task 3: Writing API tests (attempt that failed)
- **What I asked:** Jest, Supertest and mongodb-memory-server tests for all endpoints.
- **What happened:** Code0 read the code and wrote a plan, but the free model produced a malformed tool call and OpenRouter rejected the request, so no test file was created.
- **What I did instead:** I wrote the tests with the other AI assistant, read every test, ran them, and verified them with the mutation check described in Testing.
- **Outcome:** 26 passing tests. I am listing this because it is what really happened.

### Task 4: Security review (read-only)
- **What I asked:** Review the backend and tests for security issues and weak spots, without changing files.
- **How it helped:** It read every backend file and reported 7 findings. Useful ones were open CORS settings and untested edge cases (budget limit 0, title and note length, missing fields). Its Security Reviewer sub-agent could not run because a file-system tool was unavailable, so the lead agent did the review itself.
- **What I verified:** I checked each finding against the code. One was wrong: it said `.env.example` was missing, but the file is committed. "No authentication" is an intentional scope decision for a single-user app, so I list it as a limitation.
- **Outcome:** [UPDATE after you fix: e.g. "I restricted CORS to a configured origin, made a budget limit of 0 invalid, and added 5 tests."]

![Code0 review](docs/screenshots/code0-review.png)

## Known Limitations

- Single user, no authentication: anyone who can reach the API can read and change data
- The category filter applies to the expense list only; the summary always covers the whole month
- No pagination on the expense list
- No automated frontend tests
- `npm test` needs a MongoDB connection string in `backend/.env` (it uses a separate test database)
- [Add the real bugs you found while testing and what you did about them]
