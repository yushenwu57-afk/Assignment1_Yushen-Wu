An application for expense track.The design is minimalist with a clear layout, making it user-friendly.

An application that helps users monitor and categorize their spending.
User can add expense items to a logbook with a title, category, amount, date, and description.
User can modify or delete an expense item.
User can view expense items / total amounts by category, and trends in monthly expenditure.

## Project Structure
- frontend/ (React app)
- backend/ (Express + SQLite API)
- backend/data/expenses.db (SQLite database file)
- backend/export/expenses.json (database export)

## Backend Setup (CRUD API)
Start the backend server:
```bash
cd backend
npm install
npm run dev
```
Backend runs at `http://localhost:4000`.

## Frontend Setup
Start the frontend app:
```bash
cd frontend
npm install
npm run dev
```
Frontend talks to the backend at `http://localhost:4000`.

Optional: set API base URL in `frontend/.env`:
```
VITE_API_URL=http://localhost:4000
```

## CRUD Endpoints
- `GET /expenses` list all expenses
- `GET /expenses/:id` get a single expense
- `POST /expenses` create an expense
- `PUT /expenses/:id` update an expense
- `DELETE /expenses/:id` delete an expense

Example create payload:
```json
{
  "title": "Lunch",
  "amount": 12.5,
  "category": "Food",
  "date": "2026-04-02",
  "notes": "Sandwich"
}
```

## Database Export
Generate JSON export from the SQLite database:
```bash
cd backend
npm run export
```
Export file: `backend/export/expenses.json`
