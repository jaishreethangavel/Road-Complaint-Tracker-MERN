// Purpose: the main screen. Holds the shared state (complaints, filters, admin key)
// and connects the form, filter bar and list to the API functions.
// Connects to: api/complaintApi.js (server calls) and all components.

import { useEffect, useState } from "react";
import ComplaintForm from "./components/ComplaintForm.jsx";
import ComplaintList from "./components/ComplaintList.jsx";
import FilterBar from "./components/FilterBar.jsx";
import * as api from "./api/complaintApi.js";

function App() {
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters] = useState({ status: "", category: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [adminInput, setAdminInput] = useState("");

  // Admin mode simply means "an admin key has been entered".
  // The server is what really checks the key.
  const isAdmin = adminKey !== "";

  async function loadComplaints() {
    setIsLoading(true);
    setListError("");
    try {
      setComplaints(await api.fetchComplaints(filters));
    } catch (err) {
      setListError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  // Reload whenever the filters change (and once when the page opens).
  useEffect(() => {
    loadComplaints();
  }, [filters]);

  async function handleCreate(newComplaint) {
    await api.createComplaint(newComplaint); // errors are shown by the form
    await loadComplaints();
  }

  async function handleStatusChange(id, status) {
    try {
      await api.updateComplaintStatus(id, status, adminKey);
      await loadComplaints();
    } catch (err) {
      setListError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this complaint?")) return;
    try {
      await api.deleteComplaint(id, adminKey);
      await loadComplaints();
    } catch (err) {
      setListError(err.message);
    }
  }

  function handleAdminLogin(event) {
    event.preventDefault();
    setAdminKey(adminInput.trim());
  }

  function handleAdminLogout() {
    setAdminKey("");
    setAdminInput("");
  }

  return (
    <main className="container">
      <header className="top-bar">
        <h1>Road Complaint Tracker</h1>

        {isAdmin ? (
          <button type="button" onClick={handleAdminLogout}>Leave admin mode</button>
        ) : (
          <form onSubmit={handleAdminLogin} className="admin-login">
            <input type="password" placeholder="Admin key" value={adminInput} onChange={(e) => setAdminInput(e.target.value)} />
            <button type="submit">Admin</button>
          </form>
        )}
      </header>

      <div className="layout">
        <ComplaintForm onSubmit={handleCreate} />

        <section>
          <h2>Complaints</h2>
          <FilterBar filters={filters} onChange={setFilters} />
          {listError && <p className="error" role="alert">{listError}</p>}
          <ComplaintList
            complaints={complaints}
            isLoading={isLoading}
            isAdmin={isAdmin}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        </section>
      </div>
    </main>
  );
}

export default App;
