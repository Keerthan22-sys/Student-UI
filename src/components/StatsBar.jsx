// Small presentational component: it receives data and draws it.
// All the fetching happens in App.jsx, which keeps this easy to reuse and test.

export default function StatsBar({ stats }) {
  if (!stats || stats.count === 0) return null;

  const items = [
    { label: "Students", value: stats.count },
    { label: "Average", value: stats.average },
    { label: "Highest", value: stats.highest },
    { label: "Pass rate", value: `${stats.passRate}%` },
  ];

  return (
    <section className="stats" aria-label="Class statistics">
      {items.map((i) => (
        <div className="stat" key={i.label}>
          <span className="stat-value">{i.value}</span>
          <span className="stat-label">{i.label}</span>
        </div>
      ))}
    </section>
  );
}
