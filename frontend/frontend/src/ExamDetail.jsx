import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiRequest } from "../api.jsx";

function ExamDetail() {
  const { id } = useParams();

  const [courses, setCourses] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedClassroomId, setSelectedClassroomId] = useState("");
  const [seatingList, setSeatingList] = useState([]);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shortfall, setShortfall] = useState(null);
  const [roomForm, setRoomForm] = useState({
    roomNumber: "",
    building: "",
    rows: "",
    columns: "",
  });

  const loadSeating = async () => {
    try {
      const data = await apiRequest(`/seating-plan/${id}`);
      const list = Array.isArray(data)
        ? data
        : data.seating || data.allocations || data.seats || data.data || [];
      setSeatingList(Array.isArray(list) ? list : []);
    } catch (err) {
      setSeatingList([]);
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;

    Promise.all([apiRequest("/courses"), apiRequest("/classrooms")])
      .then(([courseData, classroomData]) => {
        if (!active) return;
        setCourses(
          Array.isArray(courseData)
            ? courseData
            : courseData.courses || courseData.data || [],
        );
        setClassrooms(
          Array.isArray(classroomData)
            ? classroomData
            : classroomData.classrooms || classroomData.data || [],
        );
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    apiRequest(`/seating-plan/${id}`)
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : data.seating || data.allocations || data.seats || data.data || [];
        setSeatingList(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setSeatingList([]);
        setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAssignCourse = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await apiRequest(`/exams/${id}/courses`, {
        method: "POST",
        body: JSON.stringify({ courseId: selectedCourseId }),
      });
      setMessage("Course exam se attach ho gaya.");
      setSelectedCourseId("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleAssignClassroom = async (e) => {
    e.preventDefault();
    if (!selectedClassroomId) return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await apiRequest(`/exams/${id}/classrooms`, {
        method: "POST",
        body: JSON.stringify({ classroomId: selectedClassroomId }),
      });
      setMessage("Classroom exam se attach ho gaya.");
      setSelectedClassroomId("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateSeating = async () => {
    setError("");
    setMessage("");
    setShortfall(null);
    setBusy(true);
    try {
      const result = await apiRequest(`/seating-plan/${id}/generate`, {
        method: "POST",
      });
      const roomNames = result.assignedClassrooms?.join(", ");
      setMessage(
        `Seating plan generate ho gaya: ${result.totalAssigned} students, ${result.assignedCourseCount} courses${roomNames ? `, rooms ${roomNames}` : ""}.`,
      );
      await loadSeating();
    } catch (err) {
      setError(err.message);
      if (Number.isInteger(err.data?.shortfall)) {
        setShortfall(err.data.shortfall);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddRoomAndGenerate = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await apiRequest(`/exams/${id}/classrooms/new`, {
        method: "POST",
        body: JSON.stringify({
          ...roomForm,
          rows: Number(roomForm.rows),
          columns: Number(roomForm.columns),
        }),
      });
      setRoomForm({ roomNumber: "", building: "", rows: "", columns: "" });
      setShortfall(null);

      const result = await apiRequest(`/seating-plan/${id}/generate`, {
        method: "POST",
      });
      const roomNames = result.assignedClassrooms?.join(", ");
      setMessage(
        `Room add karke seating plan generate ho gaya: ${result.totalAssigned} students${roomNames ? `, rooms ${roomNames}` : ""}.`,
      );
      await loadSeating();
    } catch (err) {
      setError(err.message);
      if (Number.isInteger(err.data?.shortfall)) {
        setShortfall(err.data.shortfall);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Exam seating plan</h1>
          <p>Generate seating automatically, or optionally limit this exam to selected courses or rooms.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <div className="info-note">
        No need to assign a room for every student. The system places eligible
        students into your available classrooms automatically.
      </div>

      <details>
        <summary>Optional: choose courses or rooms</summary>
        <p className="details-help">
          Leave these blank to include eligible students from all courses and use all available rooms.
          Only choose these if you want to limit this exam.
        </p>
        <div className="assignment-forms">
          <form className="inline-form" onSubmit={handleAssignCourse}>
            <select
              value={selectedCourseId}
              onChange={(event) => setSelectedCourseId(event.target.value)}
              required
            >
              <option value="">Select course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.courseCode} - {course.courseName}
                </option>
              ))}
            </select>
            <button type="submit" disabled={busy}>Add course</button>
          </form>

          <form className="inline-form" onSubmit={handleAssignClassroom}>
            <select
              value={selectedClassroomId}
              onChange={(event) => setSelectedClassroomId(event.target.value)}
              required
            >
              <option value="">Select classroom</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.roomName || classroom.roomNumber || classroom.id}
                </option>
              ))}
            </select>
            <button type="submit" disabled={busy}>Add classroom</button>
          </form>
        </div>
      </details>

      <div className="seating-actions">
        <button className="button" onClick={handleGenerateSeating} disabled={busy}>
          {busy ? "Generating..." : "Generate Seating"}
        </button>
        <button className="button-secondary" onClick={loadSeating} disabled={busy}>
          Refresh seating
        </button>
      </div>

      {shortfall !== null && (
        <section className="shortfall-card">
          <h3>More room capacity is needed</h3>
          <p>
            You need {shortfall} more seats. Enter details for a real classroom;
            it will be added to this exam and seating will be generated again.
          </p>
          <form onSubmit={handleAddRoomAndGenerate}>
            <input
              placeholder="Actual room number"
              value={roomForm.roomNumber}
              onChange={(event) =>
                setRoomForm({ ...roomForm, roomNumber: event.target.value })
              }
              required
            />
            <input
              placeholder="Building (optional)"
              value={roomForm.building}
              onChange={(event) =>
                setRoomForm({ ...roomForm, building: event.target.value })
              }
            />
            <input
              type="number"
              min="1"
              max="5000"
              placeholder="Rows"
              value={roomForm.rows}
              onChange={(event) =>
                setRoomForm({ ...roomForm, rows: event.target.value })
              }
              required
            />
            <input
              type="number"
              min="1"
              max="5000"
              placeholder="Columns"
              value={roomForm.columns}
              onChange={(event) =>
                setRoomForm({ ...roomForm, columns: event.target.value })
              }
              required
            />
            {Number(roomForm.rows) * Number(roomForm.columns) > 5000 && (
              <span className="room-form-error" role="alert">One room can have a maximum of 5,000 seats.</span>
            )}
            <button
              type="submit"
              disabled={
                busy ||
                Number(roomForm.rows) * Number(roomForm.columns) > 5000
              }
            >
              {busy ? "Adding room..." : "Add room and generate"}
            </button>
          </form>
        </section>
      )}

      <section>
        <h3>Assigned seats</h3>
        {seatingList.length === 0 ? (
          <div className="empty-state">No seating has been generated for this exam yet. Select Generate Seating to begin.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Classroom</th>
                  <th>Seat</th>
                  <th>Student / roll number</th>
                  <th>Course</th>
                </tr>
              </thead>
              <tbody>
                {seatingList.map((row, index) => (
                  <tr key={row.id || row._id || index}>
                    <td>
                      {row.classroom?.roomName ||
                        row.classroom?.roomNumber ||
                        row.classroomId ||
                        "-"}
                    </td>
                    <td>
                      {row.seat?.seatNumber ||
                        row.seatCode ||
                        (row.seat?.rowNumber != null && row.seat?.columnNumber != null
                          ? `R${row.seat.rowNumber}-C${row.seat.columnNumber}`
                          : "-")}
                    </td>
                    <td>
                      {row.student?.rollNo
                        ? `${row.student.rollNo} (${[
                            row.student.firstName,
                            row.student.lastName,
                          ]
                            .filter(Boolean)
                            .join(" ")})`
                        : row.student?.firstName || row.studentId || "-"}
                    </td>
                    <td>{row.student?.course?.courseCode || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default ExamDetail;