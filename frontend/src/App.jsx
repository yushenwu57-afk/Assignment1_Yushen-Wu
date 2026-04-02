import { useEffect, useMemo, useState } from 'react';
import './App.css';
import AddExpense from './expense.jsx/AddExpense.jsx';
import RecentExpenses from './expense.jsx/RecentExpenses.jsx';
import TotalAmount from './expense.jsx/TotalAmount.jsx';
import Summary from './expense.jsx/Summary.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const response = await fetch(`${API_BASE}/expenses`);
        if (!response.ok) throw new Error('Failed to load expenses');
        const data = await response.json();
        const normalized = data.map((row) => ({
          ...row,
          description: row.description ?? row.notes ?? '',
        }));
        setExpenses(normalized);
      } catch (err) {
        console.error(err);
      }
    };

    loadExpenses();
  }, [API_BASE]);

  const addExpense = async (expense) => {
    try {
      const payload = {
        title: expense.title,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        notes: expense.description,
      };
      const response = await fetch(`${API_BASE}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Failed to create expense');
      const created = await response.json();
      setExpenses((prev) => [
        { ...created, description: created.description ?? created.notes ?? '' },
        ...prev,
      ]);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const updateExpense = async (id, updates) => {
    try {
      const payload = {
        title: updates.title,
        amount: updates.amount,
        category: updates.category,
        date: updates.date,
        notes: updates.description,
      };
      const response = await fetch(`${API_BASE}/expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Failed to update expense');
      const updated = await response.json();
      setExpenses((prev) =>
        prev.map((expenseItem) =>
          expenseItem.id === id
            ? {
                ...updated,
                description: updated.description ?? updated.notes ?? '',
              }
            : expenseItem
        )
      );
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const deleteExpense = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/expenses/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete expense');
      setExpenses((prev) => prev.filter((expenseItem) => expenseItem.id !== id));
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const summaryExpenses = useMemo(() => expenses, [expenses]);

  return (
    <>
      <header>
        <h1>Expense Trackers</h1>
      </header>

      <div className="container">
        <div className="add-expense">
          <AddExpense onAddExpense={addExpense} />
        </div>

        <div className="recent-expense">
          <RecentExpenses
            expenses={expenses}
            onUpdateExpense={updateExpense}
            onDeleteExpense={deleteExpense}
          />
        </div>

        <div className="summary">
          <div id="SummaryCharts">
            <Summary expenses={summaryExpenses} />
          </div>
          <div id="TotalAmount">
            <TotalAmount expenses={expenses} />
          </div>
        </div>
      </div>

      <footer>
        <p>Assignment1_Yushen Wu</p>
      </footer>
    </>
  );
}
