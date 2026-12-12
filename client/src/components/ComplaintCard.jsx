// Purpose: shows one complaint. Admins also see status and delete controls.
// Connects to: used by ComplaintList.jsx.

const STATUSES = ["open", "in-progress", "resolved"];

function ComplaintCard({ complaint, isAdmin, onStatusChange, onDelete }) {
  const { _id, title, description, category, status, location, reporterName, createdAt } = complaint;
  const mapLink = `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=17/${location.lat}/${location.lng}`;

  return (
    <article className="card complaint">
      <header>
        <h3>{title}</h3>
        <span className={`badge badge-${status}`}>{status}</span>
      </header>

      <p>{description}</p>
      <p className="hint">
        {category} · reported by {reporterName} · {new Date(createdAt).toLocaleDateString()} ·{" "}
        <a href={mapLink} target="_blank" rel="noreferrer">View on map</a>
      </p>

      {isAdmin && (
        <div className="admin-actions">
          <select value={status} onChange={(event) => onStatusChange(_id, event.target.value)} aria-label="Change status">
            {STATUSES.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <button type="button" className="danger" onClick={() => onDelete(_id)}>Delete</button>
        </div>
      )}
    </article>
  );
}

export default ComplaintCard;
