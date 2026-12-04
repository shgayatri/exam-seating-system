import { useEffect, useState } from "react";
import { apiRequest } from "../api.jsx";

const initialForm = {
  examId: "",
  ruleName: "",
  patternType: "STANDARD",
  horizontalSeparation: false,
  verticalSeparation: false,
  diagonalSeparation: false,
  alternateSeat: false,
  rollNumberOrder: false,
  densityPercentage: 100,
};

function SeatingRules() {
  const [exams, setExams] = useState([]);
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadRules = async () => {
    try {
      const data = await apiRequest("/seating-rules");
      setRules(data.rules || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/exams"), apiRequest("/seating-rules")])
      .then(([examData, ruleData]) => {
        if (!active) return;
        setExams(examData.exams || []);
        setRules(ruleData.rules || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await apiRequest("/seating-rules", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          densityPercentage: Number(form.densityPercentage),
        }),
      });
      setForm(initialForm);
      setMessage("Seating rule add ho gaya.");
      await loadRules();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (ruleId) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/seating-rules/${ruleId}`, { method: "DELETE" });
      setMessage("Seating rule delete ho gaya.");
      await loadRules();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Seating rules</h1>
          <p>Optional settings to customize how students are assigned seats.</p>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <section>
        <h3>Add a seating rule</h3>
        <form onSubmit={handleCreate} className="rules-form">
          <select
            value={form.examId}
            onChange={(event) => setForm({ ...form, examId: event.target.value })}
            required
          >
            <option value="">Select exam</option>
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.examName}
              </option>
            ))}
          </select>
          <input
            placeholder="Rule name"
            value={form.ruleName}
            onChange={(event) => setForm({ ...form, ruleName: event.target.value })}
            required
          />
          <select
            value={form.patternType}
            onChange={(event) => setForm({ ...form, patternType: event.target.value })}
            required
          >
            <option value="STANDARD">Standard</option>
            <option value="ALTERNATE">Alternate</option>
            <option value="COURSE_MIX">Course mix</option>
          </select>
          <div className="rule-options">
            {[
              ["horizontalSeparation", "Horizontal separation"],
              ["verticalSeparation", "Vertical separation"],
              ["diagonalSeparation", "Diagonal separation"],
              ["alternateSeat", "Use alternate seats"],
              ["rollNumberOrder", "Order by roll number"],
            ].map(([field, label]) => (
              <label key={field}>
                <input
                  type="checkbox"
                  checked={form[field]}
                  onChange={(event) => setForm({ ...form, [field]: event.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
          <label>
            Seat density (%)
            <input
              type="number"
              min="1"
              max="100"
              value={form.densityPercentage}
              onChange={(event) => setForm({ ...form, densityPercentage: event.target.value })}
              required
            />
          </label>
          <button type="submit" disabled={exams.length === 0}>
            Save rule
          </button>
          {exams.length === 0 && <p>Create an exam before adding seating rules.</p>}
        </form>
      </section>

      {rules.length === 0 ? (
        !error && (
          <div className="empty-state">
            No seating rules yet. Rules are optional; seating can be generated without them.
          </div>
        )
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Exam</th>
                <th>Rule</th>
                <th>Pattern</th>
                <th>Density</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td>{exams.find((exam) => exam.id === rule.examId)?.examName || rule.examId}</td>
                  <td>{rule.ruleName}</td>
                  <td>{rule.patternType.replaceAll("_", " ")}</td>
                  <td>{rule.densityPercentage}%</td>
                  <td>
                    <button className="button-danger" onClick={() => handleDelete(rule.id)}>
                      Delete
                    </button>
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

export default SeatingRules;
