// Purpose: two dropdowns to filter the complaint list by status and category.
// Connects to: App.jsx owns the filter values and passes them in (a "controlled" component).
// Search text is typed into local state first and sent to App only after 300 ms of no typing.
import { useEffect, useState } from "react";

const STATUSES = ["open", "in-progress", "resolved"];
const CATEGORIES = ["pothole", "streetlight", "drainage", "road-damage", "other"];

function FilterBar({ filters, onChange }) {
  // Local state holds what the user is typing right now; App.jsx only sees it after debounce.
  const [searchText, setSearchText] = useState(filters.search || "");

  // Status and category fire onChange immediately — debounce only applies to search.
  function handleChange(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  // Debounce search: send the final typed value to App once the user stops typing for 300 ms.
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange({ ...filters, search: searchText });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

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
          value={searchText}
          placeholder="Search…"
          onChange={(event) => setSearchText(event.target.value)}
        />
      </label>
    </div>
  );
}

export default FilterBar;
