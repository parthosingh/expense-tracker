# Expense Tracker
## AI Development Experience (Code0)

I am using the Code0 VS Code extension (OpenRouter free model) during development.

### Task 1: Project planning and architecture
- **What I asked:** In Planned mode, I asked Code0 for a project plan and folder
  structure for a MERN Expense Tracker (CRUD, category filter, monthly summary,
  budget limit).
- **How it helped:** It produced a phased plan with 18 tasks, a file list and
  verification commands.
- **What I verified/changed:** I reviewed the plan before approving. It had added
  authentication and a separate Category model that I did not need, and it had no
  testing phase. I asked it to remove auth and the Category model (category is now
  an enum field on Expense) and to add express-validator, central error handling,
  Jest + Supertest tests, .env.example and .gitignore.
- **Outcome:** A smaller, focused 23-task plan that I approved. Screenshot:
  `docs/screenshots/code0-plan.png`
