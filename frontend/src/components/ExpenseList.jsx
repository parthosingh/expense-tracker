export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) return <p className="muted">No expenses found for this filter.</p>;

  return (
    <ul className="list">
      {expenses.map((e) => (
        <li key={e._id} className="card item">
          <div>
            <strong>{e.title}</strong>
            <div className="muted">{e.category} · {e.date.slice(0, 10)}{e.note ? ` · ${e.note}` : ''}</div>
          </div>
          <div className="row">
            <span className="amount">₹{e.amount.toFixed(2)}</span>
            <button className="secondary" onClick={() => onEdit(e)}>Edit</button>
            <button className="danger" onClick={() => onDelete(e)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}