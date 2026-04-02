export default function TotalAmount({ expenses }) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div>
      <h2>Total Amount</h2>
      <p>${total.toFixed(2)}</p>
    </div>
  );
}