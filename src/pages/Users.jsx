import React, { useEffect, useState } from "react";
import { api } from "../services/api";

// Possible roles for users //
const ROLES = [
    "Consultant",
    "SeniorConsultant",
    "KnowledgeChampion",
    "Administrator",
];

// Sample users for demo purposes //
const sampleUsers = [
    { userID: "U1", name: "Amina Khan", email: "amina@example.com", role: "Consultant" },
    { userID: "U2", name: "Daniel Reed", email: "daniel@example.com", role: "Administrator" },
];

// Users management page //
export default function Users() {
    const [users, setUsers] = useState([]);
    const [note, setNote] = useState("");

    const [form, setForm] = useState({
        userID: "",
        name: "",
        email: "",
        role: "Consultant",
    });

    // Fetch users on component mount //
    useEffect(() => {
        api
            .get("/users")
            .then((res) => {
                setUsers(res.data);
                setNote("");
            })
            .catch(() => {
                setUsers(sampleUsers);
                setNote("Backend not connected — showing sample users.");
            });
    }, []);

    // Handle form input changes //
    function onChange(e) {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    }

    // Handle form submission to create a new user //
    async function onSubmit(e) {
        e.preventDefault();

        // Basic validation //
        if (!form.userID || !form.name || !form.email) {
            setNote("Please fill in userID, name, and email.");
            return;
        }
        if (!form.email.includes("@")) {
            setNote("Please enter a valid email address.");
            return;
        }
        // Send POST request to create user //
        try {
            const res = await api.post("/users", form);
            setUsers((prev) => [res.data, ...prev]);
            setNote("User created successfully.");
        } catch (err) {
            setNote(err?.response?.data?.error || "Failed to create user.");
        }
        // Reset form //
        setForm({ userID: "", name: "", email: "", role: "Consultant" });
    }

    // Render the Users management page //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Users</h1>
                    <div className="text-muted">Management for users and roles (User + Role)</div>
                </div>
                <span className="badge text-bg-secondary">REST: /users</span>
            </div>

            {note && (
                <div className={`alert ${note.includes("successfully") ? "alert-success" : "alert-info"} mb-3`} role="alert">
                    {note}
                </div>
            )}

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <h2 className="h5">Create User</h2>

                    <form onSubmit={onSubmit} className="row g-3">
                        <div className="col-md-3">
                            <label className="form-label">User ID</label>
                            <input className="form-control" name="userID" value={form.userID} onChange={onChange} placeholder="U3" />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Name</label>
                            <input className="form-control" name="name" value={form.name} onChange={onChange} placeholder="Emilio Soul" />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Email</label>
                            <input className="form-control" name="email" value={form.email} onChange={onChange} placeholder="emilio@example.com" />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">Role</label>
                            <select className="form-select" name="role" value={form.role} onChange={onChange}>
                                {ROLES.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12">
                            <button className="btn btn-primary" type="submit">
                                Add User
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="row g-3">
                {users.map((u) => (
                    <div className="col-12 col-md-6 col-lg-4" key={u.userID}>
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <div className="d-flex align-items-start justify-content-between">
                                    <div>
                                        <div className="fw-bold">{u.name}</div>
                                        <div className="text-muted small">{u.email}</div>
                                    </div>
                                    <span className="badge text-bg-dark">{u.userID}</span>
                                </div>
                                <div className="mt-3">
                                    <span className="badge text-bg-info">Role</span>{" "}
                                    <span className="ms-1">{u.role}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
