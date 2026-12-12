// Purpose: two dropdowns to filter the complaint list by status and category.
// Connects to: App.jsx owns the filter values and passes them in (a "controlled" component).

const STATUSES = ["open", "in-progress", "resolved"];
const CATEGORIES = ["pothole", "streetlight", "drainage", "road-damage", "other"];

function FilterBar({ filters, onChange }) {
  function handleChange(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  return (
    <div className="filter-bar">
      <label>
        Status
        <select name="status" value={filters.status} onChange={handleChange}>
          <option value="">All</option>
          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </label>

      <label>
        Category
        <select name="category" value={filters.category} onChange={handleChange}>
          <option value="">All</option>
          {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>

      <label>
        Search title or description
        <input
          name="search"
          type="text"
          value={filters.search || ""}
          placeholder="Search…"
          onChange={handleChange}
        />
      </label>
    </div>
  );
}

export default FilterBar;
