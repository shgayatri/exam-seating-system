import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.jsx";

function getItems(result, key) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.[key])) return result[key];
  if (Array.isArray(result?.data)) return result.data;
  return [];
}

function formatDate(value) {
  if (!value) return "Date not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date not set"
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/courses"),
      apiRequest("/classrooms"),
      apiRequest("/students"),
      apiRequest("/exams"),
    ])
      .then(([courseData, classroomData, studentData, examData]) => {
        if (!active) return;
        const courses = getItems(courseData, "courses");
        const classrooms = getItems(classroomData, "classrooms");
        const students = getItems(studentData, "students");
        const exams = getItems(examData, "exams");
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        setSummary({
          counts: [
            { label: "Total exams", value: exams.length, icon: "EX" },
            { label: "Classrooms", value: classrooms.length, icon: "RM" },
            { label: "Students", value: students.length, icon: "ST" },
            { label: "Courses", value: courses.length, icon: "CR" },
          ],
          upcomingExams: exams
            .filter((exam) => {
              const date = new Date(exam.examDate);
              return !Number.isNaN(date.getTime()) && date >= today;
            })
            .sort((a, b) => new Date(a.examDate) - new Date(b.examDate))
            .slice(0, 4),
          recentExams: [...exams]
            .sort(
              (a, b) =>
                new Date(b.createdAt || b.examDate) -
                new Date(a.createdAt || a.examDate),
            )
            .slice(0, 5),
        });
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="page dashboard-page">
      {error && <p role="alert">{error}</p>}

      <div className="dashboard-hero">
        <div>
          <h1>Welcome to your dashboard</h1>
          <p>
            Add your real classrooms once. For each exam, the system automatically
            uses available seats and assigns students to rooms.
          </p>
        </div>
        <Link className="button" to="/exams">
          Create or manage exams
        </Link>
      </div>

      {summary ? (
        <>
          <div className="dashboard-stats" aria-label="Project totals">
            {summary.counts.map((item) => (
              <article className="stat-card" key={item.label}>
                <span className="stat-icon" aria-hidden="true">{item.icon}</span>
                <span>
                  <span className="stat-label">{item.label}</span>
                  <strong className="stat-value">{item.value}</strong>
                </span>
              </article>
            ))}
          </div>

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading">
                <h2>Upcoming exams</h2>
                <Link to="/exams">View all</Link>
              </div>
              {summary.upcomingExams.length ? (
                <ul className="dashboard-list">
                  {summary.upcomingExams.map((exam) => (
                    <li key={exam.id}>
                      <span>
                        <span className="dashboard-item-title">{exam.examName}</span>
                        <span className="dashboard-item-meta">
                          {formatDate(exam.examDate)}
                          {exam.examType ? ` · ${exam.examType.replaceAll("_", " ")}` : ""}
                        </span>
                      </span>
                      <Link to={`/exams/${exam.id}`}>Open exam</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  No upcoming exams yet. Create an exam to get started.
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Recently added</h2>
                <Link to="/exams">All exams</Link>
              </div>
              {summary.recentExams.length ? (
                <ul className="dashboard-list">
                  {summary.recentExams.map((exam) => (
                    <li key={exam.id}>
                      <span>
                        <span className="dashboard-item-title">{exam.examName}</span>
                        <span className="dashboard-item-meta">{formatDate(exam.examDate)}</span>
                      </span>
                      <Link to={`/exams/${exam.id}`}>Manage</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  Your exams will show here after you create one.
                </div>
              )}
            </section>
          </div>
        </>
      ) : (
        !error && <div className="empty-state">Loading your dashboard...</div>
      )}

      <div className="dashboard-help" aria-label="Getting started">
        <article className="help-step">
          <span className="help-step-number">1</span>
          <strong>Add your data</strong>
          <p>Add courses and students; register each real classroom once.</p>
        </article>
        <article className="help-step">
          <span className="help-step-number">2</span>
          <strong>Create an exam</strong>
          <p>Set the exam name, type, date, and time in the Exams section.</p>
        </article>
        <article className="help-step">
          <span className="help-step-number">3</span>
          <strong>Generate seating</strong>
          <p>Open the exam and select Generate Seating. Students are assigned automatically.</p>
        </article>
      </div>
    </section>
  );
}

export default Dashboard;
