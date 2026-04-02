import { all, get, run } from '../db.js';

const normalizeAmount = (value) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

export const listExpenses = async (req, res) => {
  try {
    const rows = await all('SELECT * FROM expenses ORDER BY date DESC, id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
};

export const getExpense = async (req, res) => {
  try {
    const row = await get('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Expense not found' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch expense' });
  }
};

export const createExpense = async (req, res) => {
  const { title, amount, category = 'Other', date, notes = '' } = req.body;
  const parsedAmount = normalizeAmount(amount);

  if (!title || parsedAmount === null || !date) {
    return res.status(400).json({ error: 'title, amount, and date are required' });
  }

  try {
    const result = await run(
      'INSERT INTO expenses (title, amount, category, date, notes) VALUES (?, ?, ?, ?, ?)',
      [title.trim(), parsedAmount, category, date, notes]
    );
    const created = await get('SELECT * FROM expenses WHERE id = ?', [result.id]);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create expense' });
  }
};

export const updateExpense = async (req, res) => {
  const { title, amount, category, date, notes } = req.body;
  const parsedAmount = normalizeAmount(amount);

  if (!title || parsedAmount === null || !date) {
    return res.status(400).json({ error: 'title, amount, and date are required' });
  }

  try {
    const result = await run(
      'UPDATE expenses SET title = ?, amount = ?, category = ?, date = ?, notes = ? WHERE id = ?',
      [title.trim(), parsedAmount, category || 'Other', date, notes || '', req.params.id]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const updated = await get('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update expense' });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const result = await run('DELETE FROM expenses WHERE id = ?', [req.params.id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete expense' });
  }
};
