import React, { useEffect, useState } from "react";
import { api } from "../services/api";

// Audit Logs page component //
export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [note, setNote] = useState("");

    // Function to load audit logs from the backend //
    async function load() {
        try {
            const res = await api.get("/audit-logs");
            setLogs(res.data);
            setNote("");
        } catch {
            setNote("Failed to load audit logs. Is backend running?");
        }
    }

    // Load audit logs on component mount //
    useEffect(() => {
        load();
    }, []);

    // Render the Audit Logs page //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Audit Logs</h1>
                    <div className="text-muted">Traceability for governance and compliance</div>
                </div>
                <div className="d-flex gap-2">
                    <span className="badge text-bg-secondary">REST: /audit-logs</span>
                    <button className="btn btn-outline-primary btn-sm" onClick={load}>
                        Refresh
                    </button>
                </div>
            </div>

            {note && <div className="alert alert-warning">{note}</div>}

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-sm align-middle mb-0">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Entity</th>
                                    <th>Entity ID</th>
                                    <th>Action</th>
                                    <th>Changed By</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((l) => (
                                    <tr key={l.auditID}>
                                        <td className="text-muted small">{new Date(l.timestamp).toLocaleString()}</td>
                                        <td>{l.entityName}</td>
                                        <td className="text-muted">{l.entityID}</td>
                                        <td>{l.action}</td>
                                        <td>{l.changedBy}</td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="text-muted">
                                            No audit logs yet. Create assets and submit decisions to generate logs.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}