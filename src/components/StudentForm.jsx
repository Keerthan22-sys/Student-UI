import { useEffect, useState } from "react";

const empty = { name: "", usn: "", email: "", course: "BCA", semester: 5, marks: 0 };

/**
 * Add / edit form.
 * One component does both jobs: when `editing` is null it creates a student,
 * otherwise it pre-fills with that student and saves an update.
 */
export default function StudentForm({ onSave, editing, onCancelEdit, saving }) {
  const [form, setForm] = useState(empty);

  // When the parent picks a student to edit, copy them into the form.
  // The dependency array means this runs again every time `editing` changes.
  useEffect(() => {
    setForm(editing ? { ...empty, ...editing } : empty);
  }, [editing]);

  // One handler for every field, using the input's name attribute.
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault(); // without this the browser reloads the page
    const ok = await onSave({
      ...form,
      semester: Number(form.semester),
      marks: Number(form.marks),
    });
    if (ok && !editing) setForm(empty); // clear only after a successful create
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{editing ? `Edit ${editing.name}` : "Add a student"}</h2>

      <div className="field">
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" value={form.name} onChange={onChange} required />
      </div>

      <div className="field">
        <label htmlFor="usn">USN</label>
        <input id="usn" name="usn" value={form.usn} onChange={onChange} required placeholder="1KS23CA001" />
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={onChange} required />
      </div>

      <div className="row">
        <div className="field">
          <label htmlFor="course">Course</label>
          <select id="course" name="course" value={form.course} onChange={onChange}>
            <option>BCA</option><option>BSc</option><option>BE</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="semester">Semester</label>
          <input id="semester" name="semester" type="number" min="1" max="8" value={form.semester} onChange={onChange} />
        </div>
        <div className="field">
          <label htmlFor="marks">Marks</label>
          <input id="marks" name="marks" type="number" min="0" max="100" value={form.marks} onChange={onChange} />
        </div>
      </div>

      <div className="actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save changes" : "Add student"}
        </button>
        {editing && (
          <button type="button" className="ghost" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
