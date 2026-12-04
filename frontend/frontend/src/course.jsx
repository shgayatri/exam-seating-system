import { useEffect, useState } from "react";
import { apiRequest } from "../api.jsx";

function Courses() {
  const [courses, setCourses] = useState([]);
  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadCourses = async () => {
    try {
      const data = await apiRequest("/courses");
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/courses")
      .then((data) => {
        if (active) setCourses(data.courses || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAddCourse = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await apiRequest("/courses", {
        method: "POST",
        body: JSON.stringify({ courseCode, courseName }),
      });
      setCourseCode("");
      setCourseName("");
      setMessage("Course add ho gaya.");
      await loadCourses();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (courseId) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/courses/${courseId}`, { method: "DELETE" });
      setMessage("Course delete ho gaya.");
      await loadCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Courses</h1>
          <p>Add and manage the courses linked to your students.</p>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <form onSubmit={handleAddCourse} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          placeholder="Course code (e.g. CS101)"
          value={courseCode}
          onChange={(event) => setCourseCode(event.target.value)}
          required
        />
        <input
          placeholder="Course name"
          value={courseName}
          onChange={(event) => setCourseName(event.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add course"}
        </button>
      </form>

      {courses.length === 0 ? (
        !error && <div className="empty-state">No courses yet. Add a course above to get started.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>{course.courseCode}</td>
                  <td>{course.courseName}</td>
                  <td>
                    <button className="button-danger" onClick={() => handleDelete(course.id)}>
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

export default Courses;
