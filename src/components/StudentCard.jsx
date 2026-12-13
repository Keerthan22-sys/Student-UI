/**
 * One student. Purely presentational: every action is a callback passed in
 * as a prop, so this component never knows the API exists.
 */
export default function StudentCard({ student, onEdit, onDelete, onFeedback, feedback, aiEnabled }) {
  const { name, usn, course, semester, marks } = student;
  const passed = marks >= 40;

  return (
    <article className="card student">
      <header className="student-head">
        <div>
          <h3>{name}</h3>
          <p className="muted">{usn} · {course} · Semester {semester}</p>
        </div>
        <span className={passed ? "badge pass" : "badge fail"}>
          {marks}
        </span>
      </header>

      {marks >= 85 && <p className="star">Top performer</p>}

      <div className="actions">
        {aiEnabled && (
          <button className="ai" onClick={() => onFeedback(student._id)}>
            AI study tips
          </button>
        )}
        <button className="ghost" onClick={() => onEdit(student)}>Edit</button>
        <button className="danger" onClick={() => onDelete(student._id)}>Delete</button>
      </div>

      {feedback && (
        <div className="ai-box">
          <span className="ai-tag">AI generated</span>
          <p>{feedback}</p>
        </div>
      )}
    </article>
  );
}
