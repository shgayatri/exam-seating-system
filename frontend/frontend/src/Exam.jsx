import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.jsx";

const emptyForm = {
  examName: "",
  examType: "REGULAR",
  examDate: "",
  startTime: "",
  endTime: "",
};

function Exams() {
  const [exams, setExams] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadExams = async () => {
    try {
      const data = await apiRequest("/exams");
      setExams(data.exams || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/exams")
      .then((data) => {
        if (active) setExams(data.exams || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAddExam = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await apiRequest("/exams", {
        method: "POST",
        body: JSON.stringify({
          examName: form.examName,
          examType: form.examType,
          examDate: new Date(`${form.examDate}T00:00:00`).toISOString(),
          startTime: new Date(`${form.examDate}T${form.startTime}:00`).toISOString(),
          endTime: new Date(`${form.examDate}T${form.endTime}:00`).toISOString(),
        }),
      });
      setForm(emptyForm);
      setMessage("Exam create ho gaya.");
      await loadExams();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (examId) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/exams/${examId}`, { method: "DELETE" });
      setMessage("Exam delete ho gaya.");
      await loadExams();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Exams</h1>
          <p>Create an exam, then open it to generate and review seating.</p>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <form onSubmit={handleAddExam} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          placeholder="Exam name"
          value={form.examName}
          onChange={(event) => setForm({ ...form, examName: event.target.value })}
          required
        />
        <select
          value={form.examType}
          onChange={(event) => setForm({ ...form, examType: event.target.value })}
          required
        >
          <option value="REGULAR">Regular</option>
          <option value="MID_TERM">Mid-term</option>
          <option value="FINAL">Final</option>
          <option value="PRACTICAL">Practical</option>
        </select>
        <input
          type="date"
          value={form.examDate}
          onChange={(event) => setForm({ ...form, examDate: event.target.value })}
          required
        />
        <label>
          Start
          <input
            type="time"
            value={form.startTime}
            onChange={(event) => setForm({ ...form, startTime: event.target.value })}
            required
          />
        </label>
        <label>
          End
          <input
            type="time"
            value={form.endTime}
            onChange={(event) => setForm({ ...form, endTime: event.target.value })}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create exam"}
        </button>
      </form>

      {exams.length === 0 ? (
        !error && <div className="empty-state">No exams yet. Create your first exam above.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Exam</th>
                <th>Type</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((exam) => (
                <tr key={exam.id}>
                  <td>{exam.examName}</td>
                  <td>{exam.examType.replaceAll("_", " ")}</td>
                  <td>{new Date(exam.examDate).toLocaleDateString()}</td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/exams/${exam.id}`}>Manage seating</Link>
                      <button className="button-danger" onClick={() => handleDelete(exam.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Exams;
