import { useEffect, useState } from "react";
import { apiRequest } from "../api.jsx";

const emptyForm = {
  rollNo: "",
  registrationNo: "",
  firstName: "",
  lastName: "",
  courseId: "",
};

function Students() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadStudents = async () => {
    try {
      const data = await apiRequest("/students");
      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/students"), apiRequest("/courses")])
      .then(([studentData, courseData]) => {
        if (!active) return;
        setStudents(studentData.students || []);
        setCourses(courseData.courses || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAddStudent = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await apiRequest("/students", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          lastName: form.lastName || undefined,
        }),
      });
      setForm(emptyForm);
      setMessage("Student add ho gaya.");
      await loadStudents();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImportStudents = async (event) => {
    event.preventDefault();
    if (!file) {
      setError("Pehle Excel ya CSV file select karo.");
      return;
    }

    setError("");
    setMessage("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const result = await apiRequest("/students/import", {
        method: "POST",
        body,
      });
      setFile(null);
      event.target.reset();
      setMessage(result.message);
      await loadStudents();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const headers = [
      "rollNo",
      "registrationNo",
      "firstName",
      "lastName",
      "courseCode",
      "gender",
      "year",
      "semester",
      "section",
      "eligibilityStatus",
    ];
    const csv = `${headers.join(",")}\r\n`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "students-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (studentId) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/students/${studentId}`, { method: "DELETE" });
      setMessage("Student delete ho gaya.");
      await loadStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Students</h1>
          <p>Add students one at a time or upload a spreadsheet.</p>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <section style={{ marginBottom: 20 }}>
        <h3>Upload student list</h3>
        <p>
          Choose an Excel or CSV file. Make sure its course codes match the
          courses you have already added. Maximum file size: 5 MB.
        </p>
        <button className="button-secondary" type="button" onClick={downloadTemplate} style={{ marginBottom: 10 }}>
          Download CSV template
        </button>
        <form
          onSubmit={handleImportStudents}
          style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}
        >
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            required
          />
          <button type="submit" disabled={uploading || courses.length === 0}>
            {uploading ? "Importing..." : "Upload students"}
          </button>
          {courses.length === 0 && <span>Pehle Courses page par course add karo.</span>}
        </form>
      </section>
      <form onSubmit={handleAddStudent} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          placeholder="Roll number"
          value={form.rollNo}
          onChange={(event) => setForm({ ...form, rollNo: event.target.value })}
          required
        />
        <input
          placeholder="Registration number"
          value={form.registrationNo}
          onChange={(event) => setForm({ ...form, registrationNo: event.target.value })}
          required
        />
        <input
          placeholder="First name"
          value={form.firstName}
          onChange={(event) => setForm({ ...form, firstName: event.target.value })}
          required
        />
        <input
          placeholder="Last name (optional)"
          value={form.lastName}
          onChange={(event) => setForm({ ...form, lastName: event.target.value })}
        />
        <select
          value={form.courseId}
          onChange={(event) => setForm({ ...form, courseId: event.target.value })}
          required
        >
          <option value="">Select course</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.courseCode} - {course.courseName}
            </option>
          ))}
        </select>
        <button type="submit" disabled={loading || courses.length === 0}>
          {loading ? "Saving..." : "Add student"}
        </button>
        {courses.length === 0 && <p>Create a course before adding students.</p>}
      </form>

      {students.length === 0 ? (
        !error && <div className="empty-state">No students yet. Add a student or upload a spreadsheet above.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Roll number</th>
                <th>Registration number</th>
                <th>Name</th>
                <th>Course</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.rollNo}</td>
                  <td>{student.registrationNo}</td>
                  <td>{[student.firstName, student.lastName].filter(Boolean).join(" ")}</td>
                  <td>{student.course?.courseCode || "-"}</td>
                  <td>
                    <button className="button-danger" onClick={() => handleDelete(student.id)}>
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

export default Students;
