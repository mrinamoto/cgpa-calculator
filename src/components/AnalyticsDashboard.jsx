import { BarChart3 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function shortLabel(value) {
  const text = String(value || '');
  return text.length > 14 ? `${text.slice(0, 12)}…` : text;
}

function ChartCard({ title, subtitle, summary, children }) {
  return (
    <div className="card chart-card">
      <div className="section-heading compact"><div><h3>{title}</h3><p>{subtitle}</p></div></div>
      <p className="chart-text-summary">{summary}</p>
      <div className="chart-wrap" role="img" aria-label={`${title}. ${summary}`}>{children}</div>
    </div>
  );
}

export default function AnalyticsDashboard({ history, maxGpa }) {
  const data = history
    .map((semester, index) => ({ ...semester, _index: index }))
    .sort((a, b) => {
      const dateDifference = new Date(a.savedAt).getTime() - new Date(b.savedAt).getTime();
      return dateDifference || b._index - a._index;
    })
    .map((semester) => ({
      semester: semester.semesterName,
      GPA: Number(semester.semesterGPA),
      CGPA: Number(semester.overallCGPA),
      Credits: Number(semester.currentCredits),
    }));

  if (!data.length) {
    return <section className="card empty-state"><BarChart3 size={34} /><h2>No academic history yet</h2><p>Save your first semester result to start visualizing your academic progress.</p></section>;
  }

  const historicalMax = Math.max(...data.flatMap((item) => [item.GPA, item.CGPA]).filter(Number.isFinite), 0);
  const axisMax = Math.max(maxGpa, historicalMax);
  const first = data[0];
  const latest = data[data.length - 1];
  const highest = data.reduce((best, item) => item.GPA > best.GPA ? item : best, data[0]);
  const tooltipStyle = { borderRadius: 12, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' };
  const commonXAxis = { dataKey: 'semester', tick: { fill: 'var(--muted)', fontSize: 11 }, tickFormatter: shortLabel, minTickGap: 18 };
  const commonYAxis = { domain: [0, axisMax], tick: { fill: 'var(--muted)', fontSize: 11 }, width: 34 };

  return (
    <section className="analytics-grid">
      <ChartCard
        title="Semester GPA Trend"
        subtitle="Weighted GPA for each saved semester"
        summary={`Latest semester GPA is ${latest.GPA.toFixed(2)}. Highest saved semester is ${highest.semester} at ${highest.GPA.toFixed(2)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis {...commonXAxis} />
            <YAxis {...commonYAxis} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => Number(value).toFixed(2)} />
            <Line type="monotone" dataKey="GPA" stroke="var(--accent)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Overall CGPA Progression"
        subtitle="Cumulative result after each saved semester"
        summary={`Overall CGPA moves from ${first.CGPA.toFixed(2)} in the first saved point to ${latest.CGPA.toFixed(2)} in the latest saved point.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis {...commonXAxis} />
            <YAxis {...commonYAxis} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => Number(value).toFixed(2)} />
            <Line type="monotone" dataKey="CGPA" stroke="var(--accent-2)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Credits per Semester"
        subtitle="Completed credits represented by each saved result"
        summary={`Latest saved semester contains ${latest.Credits} credits. Saved history currently contains ${data.length} semester${data.length === 1 ? '' : 's'}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis {...commonXAxis} />
            <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} width={34} domain={[0, 'dataMax + 2']} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="Credits" fill="var(--accent)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="card analytics-note">
        <div><strong>Highest semester GPA</strong><span>{highest.semester} — {highest.GPA.toFixed(2)}</span></div>
        <p>Charts use each semester's saved grade points and saved cumulative values. The GPA axes start at 0 and extend to {axisMax.toFixed(2)}{historicalMax > maxGpa ? ' so older results from a higher historical scale are not clipped.' : ', matching the active grading-scale maximum.'}</p>
      </div>
    </section>
  );
}
