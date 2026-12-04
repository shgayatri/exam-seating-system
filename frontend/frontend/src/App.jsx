import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../login.jsx";
import Courses from "./course.jsx";
import Classrooms from "./Classrooms.jsx";
import Students from "./Students.jsx";
import Exams from "./Exam.jsx";
import ExamDetail from "./ExamDetail.jsx";
import Layout from "../layout.jsx";
import Dashboard from "./Dashboard.jsx";
import SeatingRules from "./SeatingRules.jsx";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="courses" element={<Courses />} />
          <Route path="classrooms" element={<Classrooms />} />
          <Route path="students" element={<Students />} />
          <Route path="exams" element={<Exams />} />
          <Route path="exams/:id" element={<ExamDetail />} />
          <Route path="seating-rules" element={<SeatingRules />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;