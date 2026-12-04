import { useEffect, useState } from "react";
import { apiRequest } from "../api.jsx";

const emptyForm = {
  roomNumber: "",
  roomName: "",
  building: "",
  rows: "",
  columns: "",
};

function Classrooms() {
  const [classrooms, setClassrooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadClassrooms = async () => {
    try {
      const data = await apiRequest("/classrooms");
      setClassrooms(data.classrooms || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/classrooms")
      .then((data) => {
        if (active) setClassrooms(data.classrooms || []);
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
    setLoading(true);
    try {
      await apiRequest("/classrooms", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          rows: Number(form.rows),
          columns: Number(form.columns),
        }),
      });
      setForm(emptyForm);
      setMessage("Classroom aur seats create ho gaye.");
      await loadClassrooms();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (classroomId) => {
    setError("");
    setMessage("");
    try {
      await apiRequest(`/classrooms/${classroomId}`, { method: "DELETE" });
      setMessage("Classroom delete ho gaya.");
      await loadClassrooms();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Classrooms</h1>
          <p>Register each real classroom once; you do not need to add the same room for every exam.</p>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <div className="info-note">
        When you generate seating, the system automatically chooses these rooms
        if they are available. Add another real room only if the total seat
        capacity is too small.
      </div>
      <form onSubmit={handleCreate} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          placeholder="Room number"
          value={form.roomNumber}
          onChange={(event) => setForm({ ...form, roomNumber: event.target.value })}
          required
        />
        <input
          placeholder="Room name (optional)"
          value={form.roomName}
          onChange={(event) => setForm({ ...form, roomName: event.target.value })}
        />
        <input
          placeholder="Building (optional)"
          value={form.building}
          onChange={(event) => setForm({ ...form, building: event.target.value })}
        />
        <input
          type="number"
          min="1"
          max="5000"
          placeholder="Rows"
          value={form.rows}
          onChange={(event) => setForm({ ...form, rows: event.target.value })}
          required
        />
        <input
          type="number"
          min="1"
          max="5000"
          placeholder="Columns"
          value={form.columns}
          onChange={(event) => setForm({ ...form, columns: event.target.value })}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Add classroom"}
        </button>
      </form>

      {classrooms.length === 0 ? (
        !error && <div className="empty-state">No classrooms yet. Add a room above to get started.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Room</th>
                <th>Building</th>
                <th>Capacity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {classrooms.map((classroom) => (
                <tr key={classroom.id}>
                  <td>{classroom.roomName || classroom.roomNumber}</td>
                  <td>{classroom.building || "-"}</td>
                  <td>{classroom.totalCapacity}</td>
                  <td>
                    <button className="button-danger" onClick={() => handleDelete(classroom.id)}>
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

export default Classrooms;
