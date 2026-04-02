import { useState } from 'react';

export default function AddExpense({ onAddExpense }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !date || !category || !description || !amount) return;

    const success = await onAddExpense({
      title,
      date,
      category,
      description,
      amount: parseFloat(amount),
    });

    if (success) {
      setTitle('');
      setDate('');
      setCategory('');
      setDescription('');
      setAmount('');
    }
  };

  return (
    <>
      <h2>Add New Expense</h2>

      <form onSubmit={handleSubmit}>
        <h3>Title</h3>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <h3>Category</h3>
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <h3>Amount</h3>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <h3>Date</h3>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

        <h3>Description</h3>
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <br />

        <button className="app-button" type="submit" onClick={(e) => (e.target.value)}>
          Add
        </button>
      </form>
    </>
  );
}
