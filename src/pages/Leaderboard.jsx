import React, { useEffect, useState } from "react";
import { api } from "../services/api";

// Leaderboard page showing top users by contribution points //
export default function Leaderboard() {
    const [rows, setRows] = useState([]);
    const [note, setNote] = useState("");

    // Load leaderboard data from backend //
    async function load() {
        try {
            const res = await api.get("/leaderboard");
            setRows(res.data);
            setNote("");
        } catch {
            setNote("Failed to load leaderboard. Is backend running on http://localhost:5000 ?");
        }
    }
    // Load data //
    useEffect(() => {
        load();
    }, []);

    // Render leaderboard //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Knowledge Leaderboard</h1>
                    <div className="text-muted">Gamification: contributions and validation activity</div>
                </div>
                <div className="d-flex gap-2">
                    <span className="badge text-bg-secondary">REST: /leaderboard</span>
                    <button className="btn btn-outline-primary btn-sm" onClick={load}>
                        Refresh
                    </button>
                </div>
            </div>

            {note && <div className="alert alert-warning">{note}</div>}

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                        <div className="fw-semibold">Top performers</div>
                        <div className="text-muted small">
                            Points system = (+2 points per asset created) + (+3 extra points per asset approved) + (+1 point per validation decision made)
                        </div>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-sm align-middle mb-0">
                            <thead>
                                <tr>
                                    <th>Rank</th>
                                    <th>User</th>
                                    <th className="text-end">Assets Created</th>
                                    <th className="text-end">Approved Assets</th>
                                    <th className="text-end">Decisions</th>
                                    <th className="text-end">Points</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r, idx) => (
                                    <tr key={r.userID}>
                                        <td className="fw-bold">{idx + 1}</td>
                                        <td>
                                            <div className="fw-semibold">{r.name}</div>
                                            <div className="text-muted small">
                                                {r.userID} • {r.role}
                                            </div>
                                        </td>
                                        <td className="text-end">{r.createdAssets}</td>
                                        <td className="text-end">{r.approvedAssets}</td>
                                        <td className="text-end">{r.validationDecisions}</td>
                                        <td className="text-end">
                                            <span className="badge text-bg-dark">{r.points}</span>
                                        </td>
                                    </tr>
                                ))}

                                {rows.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-muted">
                                            No users yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="text-muted small mt-3">
                        Tip: Create assets + submit validation decisions to see points increase.
                    </div>
                </div>
            </div>
        </div>
    );
}
