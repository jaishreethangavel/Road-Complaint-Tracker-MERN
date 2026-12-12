// Purpose: the form where a citizen reports a road problem.
// Connects to: App.jsx passes onSubmit; this form uses MapPicker for the location.

import { useState } from "react";
import MapPicker from "./MapPicker.jsx";

const CATEGORIES = ["pothole", "streetlight", "drainage", "road-damage", "other"];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "pothole",
  reporterName: "",
};

function ComplaintForm({ onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [location, setLocation] = useState(null);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // One handler updates whichever input changed, using its "name" attribute.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setFormError("");

    // Quick checks here for fast feedback. The server checks again.
    if (form.title.trim().length < 5) return setFormError("Title must be at least 5 characters.");
    if (form.description.trim().length < 10) return setFormError("Description must be at least 10 characters.");
    if (!location) return setFormError("Click on the map to choose the location.");

    setIsSubmitting(true);
    try {
      await onSubmit({ ...form, location });
      setForm(EMPTY_FORM); // clear the form after success
      setLocation(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Report a road problem</h2>

      <label>
        Title
        <input name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="e.g. Pothole near bus stand" />
      </label>

      <label>
        Description
        <textarea name="description" value={form.description} onChange={handleChange} maxLength={1000} rows={3} placeholder="Describe the problem" />
      </label>

      <label>
        Category
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>

      <label>
        Your name (optional)
        <input name="reporterName" value={form.reporterName} onChange={handleChange} maxLength={60} />
      </label>

      <p className="hint">Click on the map to mark the location:</p>
      <MapPicker position={location} onPick={setLocation} />
      {location && <p className="hint">Selected: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>}

      {formError && <p className="error" role="alert">{formError}</p>}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit complaint"}
      </button>
    </form>
  );
}

export default ComplaintForm;
