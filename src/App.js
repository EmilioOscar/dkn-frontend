import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from "react-router-dom";
import Users from "./pages/Users";
import Workspaces from "./pages/Workspaces";
import Assets from "./pages/Assets";
import Search from "./pages/Search";
import AuditLogs from "./pages/AuditLogs";
import Login from "./pages/Login";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Leaderboard from "./pages/Leaderboard";


/* NAVBAR only shown when logged in */
function NavBar() {
    const { currentUser, logout } = useAuth();

    if (!currentUser) return null; // hide navbar on login page //

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
            <div className="container">
                <span className="navbar-brand fw-bold d-flex align-items-center gap-2">
                    <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center"
                        style={{
                            width: 28,
                            height: 28,
                            background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                            color: "white",
                            fontSize: 12,
                            fontWeight: 900,
                            letterSpacing: 1,
                        }}
                    >
                        D
                    </span>
                    DKN
                </span>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#nav"
                    aria-controls="nav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon" />
                </button>

                <div className="collapse navbar-collapse" id="nav">
                    <ul className="navbar-nav ms-auto gap-1 align-items-lg-center">

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/users">Users</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/workspaces">Workspaces</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/assets">Assets</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/search">Search</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/audit-logs">Audit Logs</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className="nav-link" to="/leaderboard">
                                Leaderboard
                            </NavLink>
                        </li>

                        <li className="nav-item ms-lg-3">
                            <span className="badge text-bg-light">
                                {currentUser.name}
                            </span>
                        </li>
                        <li className="nav-item">
                            <button
                                className="btn btn-outline-light btn-sm ms-lg-2"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}

/* APP */
export default function App() {
    return (
        <AuthProvider>
            <Router>
                <NavBar />

                <main className="container-lg my-4">

                    <Routes>
                        {/* START ON LOGIN */}
                        <Route path="/" element={<Navigate to="/login" replace />} />

                        {/* PUBLIC */}
                        <Route path="/login" element={<Login />} />
                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />

                        {/* PROTECTED */}
                        <Route
                            path="/users"
                            element={
                                <ProtectedRoute>
                                    <Users />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/workspaces"
                            element={
                                <ProtectedRoute>
                                    <Workspaces />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/assets"
                            element={
                                <ProtectedRoute>
                                    <Assets />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/search"
                            element={
                                <ProtectedRoute>
                                    <Search />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/audit-logs"
                            element={
                                <ProtectedRoute>
                                    <AuditLogs />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/leaderboard"
                            element={
                                <ProtectedRoute>
                                    <Leaderboard />
                                </ProtectedRoute>
                            }
                        />
                        {/* FALLBACK */}
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                </main>

                <footer className="border-top py-3">
                    <div className="container text-muted small">
                        © 2026 DKN. All rights reserved.
                    </div>
                </footer>

            </Router>
        </AuthProvider>

    );
}
