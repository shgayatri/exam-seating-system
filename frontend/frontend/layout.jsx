import { NavLink, Outlet, useNavigate } from "react-router-dom";

const navigation = [
  { to: "/dashboard", label: "Overview" },
  { to: "/courses", label: "Courses" },
  { to: "/classrooms", label: "Classrooms" },
  { to: "/students", label: "Students" },
  { to: "/exams", label: "Exams" },
  { to: "/seating-rules", label: "Seating Rules" },
];

function Layout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/dashboard">
          <span className="brand-mark" aria-hidden="true">ES</span>
          <span>
            <span className="brand-name">Exam Seat Planner</span>
            <span className="brand-caption">Simple exam management</span>
          </span>
        </NavLink>

        <nav className="topbar-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-actions">
          <span className="admin-label">Admin</span>
          <button className="logout-button" onClick={handleLogout} type="button">
            Log out
          </button>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
