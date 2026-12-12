// Purpose: shows the list of complaints, or a message when there are none.
// Connects to: used by App.jsx, renders one ComplaintCard per complaint.

import ComplaintCard from "./ComplaintCard.jsx";

function ComplaintList({ complaints, isLoading, isAdmin, onStatusChange, onDelete }) {
  if (isLoading) return <p>Loading complaints...</p>;
  if (complaints.length === 0) return <p>No complaints found.</p>;

  return (
    <div className="list">
      {complaints.map((complaint) => (
        <ComplaintCard
          key={complaint._id}
          complaint={complaint}
          isAdmin={isAdmin}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default ComplaintList;
