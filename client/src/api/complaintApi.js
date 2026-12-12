// Purpose: every call to the backend lives here, so components never use fetch directly.
// Connects to: used by App.jsx. Talks to the Express routes in server/src/routes.

const BASE_URL = "/api/complaints";

// Sends the request and turns error responses into a JavaScript Error
// whose message is readable by the user.
async function sendRequest(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // The API sends { message, errors: [...] } for validation problems.
    const details = Array.isArray(data.errors) ? data.errors.join(". ") : "";
    throw new Error(details || data.message || "Request failed");
  }
  return data;
}

export function fetchComplaints(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.category) params.set("category", filters.category);
  if (filters.search) params.set("search", filters.search);
  return sendRequest(`${BASE_URL}?${params.toString()}`);
}

export function createComplaint(complaint) {
  return sendRequest(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(complaint),
  });
}

export function updateComplaintStatus(id, status, adminKey) {
  return sendRequest(`${BASE_URL}/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
    body: JSON.stringify({ status }),
  });
}

export function deleteComplaint(id, adminKey) {
  return sendRequest(`${BASE_URL}/${id}`, {
    method: "DELETE",
    headers: { "x-admin-key": adminKey },
  });
}
