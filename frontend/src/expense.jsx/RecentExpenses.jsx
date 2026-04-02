import { useState } from 'react';

export default function RecentExpenses({ expenses, onUpdateExpense, onDeleteExpense }) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({
    title: '',
    date: '',
    category: '',
    description: '',
    amount: '',
  });

  const deleteExpense = async (id) => {
    await onDeleteExpense(id);
  };

  const startEdit = (expense) => {
    setEditingId(expense.id);
    setDraft({
      title: expense.title,
      date: expense.date,
      category: expense.category,
      description: expense.description,
      amount: String(expense.amount ?? ''),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const updateDraft = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async (id) => {
    if (!draft.title || !draft.date || !draft.category || !draft.description || !draft.amount) {
      return;
    }

    const success = await onUpdateExpense(id, {
      title: draft.title,
      date: draft.date,
      category: draft.category,
      description: draft.description,
      amount: parseFloat(draft.amount),
    });
    if (success) {
      setEditingId(null);
    }
  };

  return (
    <div>
      <h2>Recent Expenses</h2>
      
      <div className="recent-expense__table">
        <div className="recent-expense__header">
          <span>Title</span>
          <span>Category</span>
          <span>Amount</span>
          <span>Date</span>
          <span>Description</span>
          <span className="recent-expense__header-actions">Actions</span>
        </div>
        <br />
        {expenses.length === 0 ? <p>No expenses added yet.</p> : null}
      </div>
      <ul className="recent-expense__list">
        {expenses.map((expense) => (
          <li key={expense.id}>
            {editingId === expense.id ? (
              <>
                <div className="recent-expense__row">
                  <span className="recent-expense__cell">
                    <input
                      type="text"
                      placeholder="Title"
                      value={draft.title}
                      onChange={(e) => updateDraft('title', e.target.value)}
                    />
                  </span>
                  <span className="recent-expense__cell">
                    <input
                      type="text"
                      placeholder="Category"
                      value={draft.category}
                      onChange={(e) => updateDraft('category', e.target.value)}
                    />
                  </span>
                  <span className="recent-expense__cell">
                    <input
                      type="number"
                      placeholder="Amount"
                      value={draft.amount}
                      onChange={(e) => updateDraft('amount', e.target.value)}
                    />
                  </span>
                  <span className="recent-expense__cell">
                    <input
                      type="date"
                      value={draft.date}
                      onChange={(e) => updateDraft('date', e.target.value)}
                    />
                  </span>
                  <span className="recent-expense__cell">
                    <input
                      type="text"
                      placeholder="Description"
                      value={draft.description}
                      onChange={(e) => updateDraft('description', e.target.value)}
                    />
                  </span>
                </div>
                <div className="recent-expense__actions">
                  <button
                    className="app-button recent-expense__edit-button"
                    type="button"
                    onClick={() => saveEdit(expense.id)}
                    disabled={
                      !draft.title ||
                      !draft.date ||
                      !draft.category ||
                      !draft.description ||
                      !draft.amount
                    }
                  >
                    Save
                  </button>
                  <button
                    className="app-button_1 recent-expense__delete-button"
                    type="button"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="recent-expense__row">
                  <span className="recent-expense__cell">{expense.title}</span>
                  <span className="recent-expense__cell">{expense.category}</span>
                  <span className="recent-expense__cell">${expense.amount}</span>
                  <span className="recent-expense__cell">{expense.date}</span>
                  <span className="recent-expense__cell">
                    {expense.description || '-'}
                  </span>
                </div>
                <div className="recent-expense__actions">
                  <button
                    className="app-button recent-expense__edit-button"
                    type="button"
                    onClick={() => startEdit(expense)}
                  >
                    Edit
                  </button>
                  <button
                    className="app-button_1 recent-expense__delete-button"
                    type="button"
                    onClick={() => deleteExpense(expense.id)}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
