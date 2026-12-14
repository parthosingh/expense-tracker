import { CATEGORIES } from '../api';

export default function CategoryFilter({ month, category, onMonth, onCategory }) {
  return (
    <div className="row filters">
      <input type="month" value={month} onChange={(e) => onMonth(e.target.value)} />
      <select value={category} onChange={(e) => onCategory(e.target.value)}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
  );
}