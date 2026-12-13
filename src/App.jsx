import { useEffect, useState } from "react";
import {
  getStudents, getStats, createStudent, updateStudent, deleteStudent,
  getFeedback, getAiStatus, apiError,
} from "./api";
import StudentForm from "./components/StudentForm";
import StudentCard from "./components/StudentCard";
import StatsBar from "./components/StatsBar";
import AiChat from "./components/AiChat";
import "./App.css";

export default function App() {
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState({});   // { [studentId]: text }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [aiEnabled, setAiEnabled] = useState(false);

  // Ask the server once whether AI is configured, so we can hide the AI
  // buttons instead of showing something that always fails.
  useEffect(() => {
    getAiStatus()
      .then((s) => setAiEnabled(s.configured))
      .catch(() => setAiEnabled(false));
  }, []);

  // Re-runs whenever `search` changes, because search is in the dependency array.
  useEffect(() => {
    let cancelled = false;   // guard: ignore a slow response that arrives after a newer one
    setLoading(true);

    getStudents(search)
      .then((data) => {
        if (!cancelled) { setStudents(data); setError(""); }
      })
      .catch((err) => {
        if (!cancelled) setError(apiError(err, "Could not load students. Is the API running?"));
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [search]);

  // Statistics come from the server so the whole class is counted,
  // not just the students currently on screen.
  const refreshStats = () => getStats().then(setStats).catch(() => setStats(null));
  useEffect(() => { refreshStats(); }, []);

  async function handleSave(data) {
    setSaving(true);
    try {
      if (editing) {
        const updated = await updateStudent(editing._id, data);
        // map returns a NEW array, which is how React notices the change
        setStudents((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
        setEditing(null);
      } else {
        const created = await createStudent(data);
        setStudents((prev) => [created, ...prev]);
      }
      setError("");
      refreshStats();
      return true;
    } catch (err) {
      setError(apiError(err, "Save failed"));   // shows the server's own message
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this student?")) return;
    try {
      await deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s._id !== id));
      if (editing?._id === id) setEditing(null);
      refreshStats();
    } catch (err) {
      setError(apiError(err, "Delete failed"));
    }
  }

  async function handleFeedback(id) {
    setFeedback((f) => ({ ...f, [id]: "Thinking..." }));
    try {
      const text = await getFeedback(id);
      setFeedback((f) => ({ ...f, [id]: text }));
    } catch (err) {
      setFeedback((f) => ({ ...f, [id]: apiError(err, "AI is unavailable right now.") }));
    }
  }

  return (
    <div className="app">
      <header className="nav">
        <div>
          <h1>Student Records</h1>
          <p className="muted">MERN + AI workshop project</p>
        </div>
        <span className={aiEnabled ? "pill on" : "pill off"}>
          AI {aiEnabled ? "enabled" : "off"}
        </span>
      </header>

      <main className="container">
        {error && <p className="error" role="alert">{error}</p>}

        <StatsBar stats={stats} />

        <StudentForm
          onSave={handleSave}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
          saving={saving}
        />

        <div className="toolbar">
          <input
            className="search"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="muted">{students.length} shown</span>
        </div>

        {loading ? (
          <p className="muted pad">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="muted pad">
            {search ? `No student matches "${search}".` : "No students yet. Add one above."}
          </p>
        ) : (
          <section className="grid">
            {students.map((s) => (
              <StudentCard
                key={s._id}
                student={s}
                onEdit={setEditing}
                onDelete={handleDelete}
                onFeedback={handleFeedback}
                feedback={feedback[s._id]}
                aiEnabled={aiEnabled}
              />
            ))}
          </section>
        )}
      </main>

      {aiEnabled && <AiChat />}
    </div>
  );
}
