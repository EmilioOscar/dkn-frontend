import React, { useEffect, useState } from "react";
import { api } from "../services/api";

// Sample data for fallback //
const sampleWorkspaces = [
    { workspaceID: "W1", name: "Consulting Hub", createdDate: "2026-01-01", managedByUserID: "U2" },
    { workspaceID: "W2", name: "Knowledge Champions", createdDate: "2026-01-05", managedByUserID: "U1" },
];

// Workspaces page component //
export default function Workspaces() {
    const [workspaces, setWorkspaces] = useState([]); // List of workspaces //
    const [users, setUsers] = useState([]); // List of users //
    const [note, setNote] = useState("");// Notification message //
    const [form, setForm] = useState({// Form state for creating a new workspace //

        workspaceID: "",
        name: "",
        createdDate: new Date().toISOString().slice(0, 10),
        managedByUserID: "",
    });
    // Fetch workspaces and users on component mount //
    useEffect(() => {
        Promise.all([api.get("/workspaces"), api.get("/users")])// Fetch workspaces and users //
            .then(([wRes, uRes]) => {
                setWorkspaces(wRes.data);
                setUsers(uRes.data);
                setNote("");
            })
            .catch(() => {
                setWorkspaces(sampleWorkspaces);
                setNote("Backend not connected — showing sample workspaces."); // Fallback to sample data //
            });
    }, []);

    // Handle form input changes //
    function onChange(e) {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    }
    // Handle form submission to create a new workspace //
    async function onSubmit(e) {
        e.preventDefault();

        if (!form.workspaceID || !form.name || !form.managedByUserID) {
            setNote("Please fill in workspaceID, name, and managedByUserID.");
            return;
        }
        // Create the new workspace via API //
        try {
            const res = await api.post("/workspaces", form);
            setWorkspaces((prev) => [res.data, ...prev]);
            setNote("Workspace created successfully.");
        } catch (err) {
            setNote(err?.response?.data?.error || "Failed to create workspace.");
        }
        // Reset form after submission //
        setForm({
            workspaceID: "",
            name: "",
            createdDate: new Date().toISOString().slice(0, 10), // Reset to today's date //
            managedByUserID: "",
        });
    }
    // Get manager name by user ID //
    const managerName = (id) => users.find((u) => u.userID === id)?.name || id;
    // Render the component //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Workspaces</h1>
                    <div className="text-muted">Collaboration hubs (User and workspace management)</div>
                </div>
                <span className="badge text-bg-secondary">REST: /workspaces</span>
            </div>

            {note && (
                <div className={`alert ${note.includes("successfully") ? "alert-success" : "alert-info"} mb-3`} role="alert">
                    {note}
                </div>
            )}

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <h2 className="h5">Create Workspace</h2>

                    <form onSubmit={onSubmit} className="row g-3">
                        <div className="col-md-3">
                            <label className="form-label">Workspace ID</label>
                            <input className="form-control" name="workspaceID" value={form.workspaceID} onChange={onChange} placeholder="W3" />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Name</label>
                            <input className="form-control" name="name" value={form.name} onChange={onChange} placeholder="Renewables Team" />
                        </div>
                        <div className="col-md-2">
                            <label className="form-label">Created Date</label>
                            <input className="form-control" type="date" name="createdDate" value={form.createdDate} onChange={onChange} />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Managed By (User)</label>
                            <select className="form-select" name="managedByUserID" value={form.managedByUserID} onChange={onChange}>
                                <option value="">Select manager…</option>
                                {users.map((u) => (
                                    <option key={u.userID} value={u.userID}>
                                        {u.userID} — {u.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12">
                            <button className="btn btn-primary" type="submit">
                                Add Workspace
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="row g-3">
                {workspaces.map((w) => (
                    <div className="col-12 col-md-6 col-lg-4" key={w.workspaceID}>
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <div className="d-flex align-items-start justify-content-between">
                                    <div>
                                        <div className="fw-bold">{w.name}</div>
                                        <div className="text-muted small">Created: {w.createdDate}</div>
                                    </div>
                                    <span className="badge text-bg-dark">{w.workspaceID}</span>
                                </div>
                                <div className="mt-3">
                                    <span className="badge text-bg-info">Manager</span>{" "}
                                    <span className="ms-1">{managerName(w.managedByUserID)}</span>
                                    <div className="text-muted small mt-1">UserID: {w.managedByUserID}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
