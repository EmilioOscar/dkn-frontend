import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../auth/AuthContext";


// Reusable statistic card component //
function StatCard({ title, value, subtitle, badge }) {
    return (
        <div className="card shadow-sm h-100">
            <div className="card-body">
                <div className="d-flex align-items-start justify-content-between">
                    <div>
                        <div className="text-muted small">{title}</div>
                        <div className="display-5 fw-bold lh-1 mt-2">{value}</div>
                        {subtitle && <div className="text-muted small mt-2">{subtitle}</div>}
                    </div>
                    {badge && <span className="badge text-bg-dark">{badge}</span>}
                </div>
            </div>
        </div>
    );
}
// Main Dashboard component //
export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [top, setTop] = useState([]);
    const [pending, setPending] = useState([]);
    const [note, setNote] = useState("");
    const { currentUser } = useAuth();
    const isGovernance = currentUser?.role === "Administrator";

    // Function to load dashboard data //
    async function load() {
        try {
            const requests = [api.get("/stats"), api.get("/leaderboard")];

            if (isGovernance) {
                requests.push(api.get("/assets/pending"));
            }
            // Execute all requests in parallel //
            const res = await Promise.all(requests);
            const statsRes = res[0];
            const lbRes = res[1];
            const pendingRes = isGovernance ? res[2] : null;

            // Update state with fetched data //
            setStats(statsRes.data);
            setTop(lbRes.data.slice(0, 3));
            setPending(pendingRes ? pendingRes.data : []);
            setNote("");
        } catch {
            setNote("Failed to load dashboard data. Is the backend running on http://localhost:5000 ?");
        }
    }
    // Load data on component mount //
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    // Render dashboard UI //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Dashboard</h1>
                    <div className="text-muted">Overview of knowledge activity, governance, and engagement</div>
                </div>
                <div className="d-flex gap-2">
                    <span className="badge text-bg-secondary">REST: /stats</span>
                    <button className="btn btn-outline-primary btn-sm" onClick={load}>
                        Refresh
                    </button>
                </div>
            </div>

            {note && <div className="alert alert-warning">{note}</div>}

            {!stats ? (
                <div className="text-muted">Loading…</div>
            ) : (
                <>
                    {/* KPI Row */}
                    <div className="row g-3 mb-3">
                        <div className="col-12 col-md-6 col-lg-3">
                            <StatCard title="Users" value={stats.totalUsers} subtitle="Active profiles in the DKN" badge="Users" />
                        </div>
                        <div className="col-12 col-md-6 col-lg-3">
                            <StatCard title="Workspaces" value={stats.totalWorkspaces} subtitle="Collaboration hubs" badge="Workspaces" />
                        </div>
                        <div className="col-12 col-md-6 col-lg-3">
                            <StatCard
                                title="Knowledge Assets"
                                value={stats.totalAssets}
                                subtitle={`${stats.approvedAssets} approved • ${stats.pendingAssets} pending`}
                                badge="Assets"
                            />
                        </div>
                        <div className="col-12 col-md-6 col-lg-3">
                            <StatCard title="Governance Activity" value={stats.totalDecisions} subtitle="Validation decisions submitted" badge="Decisions" />
                        </div>
                    </div>

                    {/* Secondary Row */}
                    <div className="row g-3 mb-4">
                        <div className="col-12 col-lg-6">
                            <div className="card shadow-sm h-100">
                                <div className="card-body">
                                    <div className="d-flex align-items-center justify-content-between mb-2">
                                        <div className="fw-semibold">Governance status</div>
                                        <span className="badge text-bg-light border">Assets</span>
                                    </div>

                                    <div className="d-flex flex-wrap gap-2">
                                        <span className="badge text-bg-warning">Pending: {stats.pendingAssets}</span>
                                        <span className="badge text-bg-success">Approved: {stats.approvedAssets}</span>
                                        <span className="badge text-bg-danger">Rejected: {stats.rejectedAssets}</span>
                                    </div>

                                    <div className="text-muted small mt-3">
                                        Governance decisions update asset status and create audit entries.
                                    </div>

                                    <div className="d-flex gap-2 mt-3">
                                        <Link className="btn btn-primary btn-sm" to="/assets">
                                            Review Assets
                                        </Link>
                                        <Link className="btn btn-outline-secondary btn-sm" to="/audit-logs">
                                            View Audit Logs
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {isGovernance && (
                            <div className="col-12 col-lg-6">
                                <div className="card shadow-sm h-100">
                                    <div className="card-body">
                                        <div className="d-flex align-items-center justify-content-between mb-2">
                                            <div className="fw-semibold">Pending approvals</div>
                                            <span className="badge text-bg-warning">{pending.length} pending</span>
                                        </div>

                                        {pending.length === 0 ? (
                                            <div className="text-muted">No pending assets right now.</div>
                                        ) : (
                                            <div className="table-responsive">
                                                <table className="table table-sm align-middle mb-0">
                                                    <thead>
                                                        <tr>
                                                            <th>Asset</th>
                                                            <th>Workspace</th>
                                                            <th>Created By</th>
                                                            <th>Date</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {pending.slice(0, 6).map((a) => (
                                                            <tr key={a.assetID}>
                                                                <td>
                                                                    <div className="fw-semibold">{a.title}</div>
                                                                    <div className="text-muted small">{a.assetID}</div>
                                                                </td>
                                                                <td className="text-muted">{a.workspaceID}</td>
                                                                <td className="text-muted">{a.createdByUserID}</td>
                                                                <td className="text-muted">{a.createdDate}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        <div className="d-flex gap-2 mt-3">
                                            <Link className="btn btn-primary btn-sm" to="/assets">
                                                Review in Assets
                                            </Link>
                                            <button className="btn btn-outline-primary btn-sm" onClick={load}>
                                                Refresh queue
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="col-12 col-lg-6">
                            <div className="card shadow-sm h-100">
                                <div className="card-body">
                                    <div className="d-flex align-items-center justify-content-between mb-2">
                                        <div className="fw-semibold">Top contributors</div>
                                        <Link className="btn btn-outline-primary btn-sm" to="/leaderboard">
                                            Full Leaderboard
                                        </Link>
                                    </div>

                                    {top.length === 0 ? (
                                        <div className="text-muted">No leaderboard data yet.</div>
                                    ) : (
                                        <div className="list-group">
                                            {top.map((r, idx) => (
                                                <div
                                                    key={r.userID}
                                                    className="list-group-item d-flex align-items-center justify-content-between"
                                                >
                                                    <div>
                                                        <div className="fw-semibold">#{idx + 1} {r.name}</div>
                                                        <div className="text-muted small">{r.userID} • {r.role}</div>
                                                    </div>
                                                    <span className="badge text-bg-dark">{r.points} pts</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="text-muted small mt-3">
                                        Points are based on created assets, approvals, and validation decisions.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick actions */}
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <div className="fw-semibold mb-2">Quick actions</div>
                            <div className="d-flex flex-wrap gap-2">
                                <Link className="btn btn-dark" to="/assets">
                                    Create / Manage Assets
                                </Link>
                                <Link className="btn btn-outline-dark" to="/search">
                                    Search Knowledge
                                </Link>
                                <Link className="btn btn-outline-primary" to="/workspaces">
                                    View Workspaces
                                </Link>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
