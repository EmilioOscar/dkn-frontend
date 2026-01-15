import React, { useEffect, useState, useCallback } from "react";

import { api } from "../services/api";
import { useAuth } from "../auth/AuthContext";


// main assets page component and functions //
export default function Assets() {
    const [assets, setAssets] = useState([]);
    const [workspaces, setWorkspaces] = useState([]);
    const [users, setUsers] = useState([]);
    const [note, setNote] = useState("");

    //decisonbyasset history
    const [decisionsByAsset, setDecisionsByAsset] = useState({});
    const [showDecisionsFor, setShowDecisionsFor] = useState({});


    const { currentUser } = useAuth();
    const isGovernance = currentUser?.role === "Administrator";

    const [filterWorkspaceID, setFilterWorkspaceID] = useState("");

    const [recs, setRecs] = useState([]);
    const [nlpByAsset, setNlpByAsset] = useState({});

    // per-asset decision input state //
    const [decisionByAsset, setDecisionByAsset] = useState({}); // { [assetID]: { decision, comments } }

    const [form, setForm] = useState({
        assetID: "",
        title: "",
        description: "",
        createdDate: new Date().toISOString().slice(0, 10),
        status: "Pending",
        workspaceID: "",
        createdByUserID: "",
    });

    // load decisions for an asset // 
    async function loadDecisions(assetID) {
        try {
            const res = await api.get(`/assets/${assetID}/decisions`);
            setDecisionsByAsset((prev) => ({ ...prev, [assetID]: res.data }));
        } catch {
            setNote("Failed to load decisions for " + assetID);
        }
    }
    // load all data // 
    const loadAll = useCallback(async () => {
        try {
            const [aRes, wRes, uRes] = await Promise.all([
                api.get("/assets"),
                api.get("/workspaces"),
                api.get("/users"),
            ]);
            setAssets(aRes.data);
            setWorkspaces(wRes.data);
            setUsers(uRes.data);
            setNote("");
            await loadRecs("", "");
        } catch {
            setNote("Backend error: make sure backend is running on http://localhost:5000");
        }
    }, []);

    // initial load // 
    useEffect(() => {
        loadAll();
    }, [loadAll]);

    async function applyFilter(workspaceID) {
        setFilterWorkspaceID(workspaceID);
        try {
            const res = workspaceID
                ? await api.get(`/assets?workspaceID=${workspaceID}`)
                : await api.get("/assets");
            setAssets(res.data);
            setNote("");
        } catch {
            setNote("Could not load filtered assets.");
        }
    }
    // form change handler //
    function onChange(e) {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    }

    async function onSubmit(e) {
        e.preventDefault();

        const required = ["assetID", "title", "description", "workspaceID", "createdByUserID"];
        for (const key of required) {
            if (!form[key]) {
                setNote(`Please fill in ${key}`);
                return;
            }
        }
        //PENDING by default for all new assets per governance rule //
        try {
            const payload = {
                ...form,
                status: "Pending", // enforce governance rule for everyone at creation //
            };

            const res = await api.post("/assets", payload);

            setNote("Asset created successfully.");

            // refresh list based on current filter//
            if (filterWorkspaceID) {
                await applyFilter(filterWorkspaceID);
            } else {
                setAssets((prev) => [res.data, ...prev]);
            }

            await loadRecs("", filterWorkspaceID);
        } catch (err) {
            setNote(err?.response?.data?.error || "Failed to create asset");
        }
        // reset form //
        setForm({
            assetID: "",
            title: "",
            description: "",
            createdDate: new Date().toISOString().slice(0, 10),
            status: "Pending",
            workspaceID: "",
            createdByUserID: "",
        });
    }

    // helper functions //

    const workspaceName = (id) => workspaces.find((w) => w.workspaceID === id)?.name || id;
    const userName = (id) => users.find((u) => u.userID === id)?.name || id;

    async function loadNlp(assetID) {
        try {
            const res = await api.get(`/assets/${assetID}/nlp-report`);
            setNlpByAsset((prev) => ({ ...prev, [assetID]: res.data }));
        } catch {
            alert("Failed to load NLP report");
        }
    }
    //
    async function loadRecs(q = "", ws = "") {
        try {
            const url = `/recommendations?query=${encodeURIComponent(q)}&workspaceID=${encodeURIComponent(ws)}`;
            const res = await api.get(url);
            setRecs(res.data);
        } catch {
            // ignore if fails //
        }
    }
    // status badge helper //
    function statusBadge(status) {
        if (status === "Approved") return "text-bg-success";
        if (status === "Rejected") return "text-bg-danger";
        return "text-bg-warning";
    }

    // decision helpers //
    function onDecisionChange(assetID, field, value) {
        setDecisionByAsset((prev) => ({
            ...prev,
            [assetID]: {
                decision: prev[assetID]?.decision || "Approved",
                comments: prev[assetID]?.comments || "",
                [field]: value,
            },
        }));
    }
    // submit decision function //
    async function submitDecision(assetID) {
        try {
            const payload = {
                decisionID: "VD-" + Date.now(),
                decision: decisionByAsset[assetID]?.decision || "Approved",
                comments: decisionByAsset[assetID]?.comments || "",
                decidedByUserID: currentUser?.userID, // logged-in user //
            };

            const res = await api.post(`/assets/${assetID}/decisions`, payload);

            // Update asset status locally so UI reflects change immediately//
            setAssets((prev) =>
                prev.map((a) => (a.assetID === assetID ? { ...a, status: res.data.decision } : a))
            );

            setNote(`Decision saved: ${assetID} → ${res.data.decision}`);
        } catch (err) {
            setNote(err?.response?.data?.error || "Failed to submit decision");
        }
    }
    // render assets page //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Knowledge Assets</h1>
                    <div className="text-muted">KnowledgeAsset • ValidationStatus</div>
                </div>
                <span className="badge text-bg-secondary">REST: /assets</span>
            </div>

            {note && (
                <div
                    className={`alert ${note.includes("successfully") ? "alert-success" : "alert-info"} mb-3`}
                    role="alert"
                >
                    {note}
                </div>
            )}

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <h2 className="h5 mb-0">Recommendations</h2>
                        <button className="btn btn-outline-primary btn-sm" onClick={() => loadRecs("", filterWorkspaceID)}>
                            Refresh (current workspace filter)
                        </button>
                    </div>

                    <div className="row g-3 mt-1">
                        {recs.map((r) => (
                            <div className="col-12 col-lg-6" key={r.recID}>
                                <div className="border rounded p-3">
                                    <div className="fw-bold">
                                        {r.asset.title} <span className="text-muted fw-normal">({r.assetID})</span>
                                    </div>
                                    <div className="text-muted small">
                                        Score: {r.score} • {r.reason}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {recs.length === 0 && (
                            <div className="col-12">
                                <div className="text-muted">No recommendations yet.</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                        <h2 className="h5 mb-0">Create Knowledge Asset</h2>
                        <div className="d-flex align-items-center gap-2">
                            <span className="text-muted small">Filter:</span>
                            <select
                                className="form-select form-select-sm"
                                style={{ width: 260 }}
                                value={filterWorkspaceID}
                                onChange={(e) => {
                                    applyFilter(e.target.value);
                                    loadRecs("", e.target.value);
                                }}
                            >
                                <option value="">All workspaces</option>
                                {workspaces.map((w) => (
                                    <option key={w.workspaceID} value={w.workspaceID}>
                                        {w.workspaceID} — {w.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <form onSubmit={onSubmit} className="row g-3">
                        <div className="col-md-2">
                            <label className="form-label">Asset ID</label>
                            <input className="form-control" name="assetID" value={form.assetID} onChange={onChange} placeholder="A2" />
                        </div>
                        <div className="col-md-4">
                            <label className="form-label">Title</label>
                            <input className="form-control" name="title" value={form.title} onChange={onChange} placeholder="Project template" />
                        </div>
                        <div className="col-md-2">
                            <label className="form-label">Created Date</label>
                            <input className="form-control" type="date" name="createdDate" value={form.createdDate} onChange={onChange} />
                        </div>

                        <div className="col-md-2">
                            <label className="form-label">Workspace</label>
                            <select className="form-select" name="workspaceID" value={form.workspaceID} onChange={onChange}>
                                <option value="">Select…</option>
                                {workspaces.map((w) => (
                                    <option key={w.workspaceID} value={w.workspaceID}>
                                        {w.workspaceID}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12">
                            <label className="form-label">Description</label>
                            <textarea className="form-control" name="description" rows={3} value={form.description} onChange={onChange} />
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">Created By</label>
                            <select className="form-select" name="createdByUserID" value={form.createdByUserID} onChange={onChange}>
                                <option value="">Select user…</option>
                                {users.map((u) => (
                                    <option key={u.userID} value={u.userID}>
                                        {u.userID} — {u.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-12">
                            <button className="btn btn-primary" type="submit">
                                Add Asset
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="d-flex align-items-center justify-content-between mb-2">
                <h2 className="h5 mb-0">Assets</h2>
                <span className="badge text-bg-light border">Count: {assets.length}</span>
            </div>

            <div className="row g-3">
                {assets.map((a) => (
                    <div className="col-12 col-lg-6" key={a.assetID}>
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <div className="d-flex align-items-start justify-content-between">
                                    <div>
                                        <div className="fw-bold">{a.title}</div>
                                        <div className="text-muted small">AssetID: {a.assetID}</div>
                                    </div>
                                    <div className="text-end">
                                        <span className={`badge ${statusBadge(a.status)}`}>{a.status}</span>

                                        {!isGovernance && a.status === "Pending" && (
                                            <div className="text-muted small fst-italic mt-1">
                                                Awaiting Governance Council approval
                                            </div>
                                        )}
                                    </div>

                                </div>

                                <p className="mt-3 mb-2">{a.description}</p>

                                <div className="text-muted small">
                                    Workspace: {workspaceName(a.workspaceID)} • Created by: {userName(a.createdByUserID)} • {a.createdDate}
                                </div>

                                <div className="mt-3 d-flex flex-wrap gap-2">
                                    <button className="btn btn-outline-secondary btn-sm" onClick={() => loadNlp(a.assetID)}>
                                        View NLP Report
                                    </button>
                                </div>
                                <button
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={async () => {
                                        const next = !showDecisionsFor[a.assetID];
                                        setShowDecisionsFor((p) => ({ ...p, [a.assetID]: next }));
                                        if (next) await loadDecisions(a.assetID);
                                    }}
                                >
                                    {showDecisionsFor[a.assetID] ? "Hide Decisions" : "View Decisions"}
                                </button>

                                {/*  NEW: Governance Council Decision Panel */}
                                <div className="mt-3">
                                    {isGovernance ? (
                                        <div className="border rounded p-3">
                                            <div className="d-flex align-items-center justify-content-between">
                                                <div className="fw-bold">Validation Decision</div>
                                                <span className="badge text-bg-dark">Governance Council</span>
                                            </div>

                                            <div className="row g-2 mt-2">
                                                <div className="col-12 col-md-4">
                                                    <label className="form-label small mb-1">Decision</label>
                                                    <select
                                                        className="form-select form-select-sm"
                                                        value={decisionByAsset[a.assetID]?.decision || "Approved"}
                                                        onChange={(e) => onDecisionChange(a.assetID, "decision", e.target.value)}
                                                    >
                                                        <option value="Approved">Approved</option>
                                                        <option value="Rejected">Rejected</option>
                                                    </select>
                                                </div>

                                                <div className="col-12 col-md-8">
                                                    <label className="form-label small mb-1">Comments</label>
                                                    <input
                                                        className="form-control form-control-sm"
                                                        value={decisionByAsset[a.assetID]?.comments || ""}
                                                        onChange={(e) => onDecisionChange(a.assetID, "comments", e.target.value)}
                                                        placeholder="Reason / notes (optional)"
                                                    />
                                                </div>

                                                <div className="col-12 d-flex gap-2">
                                                    <button className="btn btn-primary btn-sm" onClick={() => submitDecision(a.assetID)}>
                                                        Submit Decision
                                                    </button>
                                                    <span className="text-muted small align-self-center">
                                                        Updates status + writes an audit entry.
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="alert alert-secondary mb-0 py-2">
                                            <strong>Restricted:</strong> Only Governance Council members can approve or reject assets.
                                        </div>
                                    )}
                                </div>
                                {showDecisionsFor[a.assetID] && (
                                    <div className="mt-3 border rounded p-3 bg-light">
                                        <div className="d-flex align-items-center justify-content-between">
                                            <div className="fw-bold">Decision History</div>
                                            <span className="badge text-bg-secondary">REST: /assets/{a.assetID}/decisions</span>
                                        </div>

                                        {(decisionsByAsset[a.assetID] || []).length === 0 ? (
                                            <div className="text-muted small mt-2">No decisions recorded yet.</div>
                                        ) : (
                                            <div className="table-responsive mt-2">
                                                <table className="table table-sm align-middle mb-0">
                                                    <thead>
                                                        <tr>
                                                            <th>Decision</th>
                                                            <th>Comments</th>
                                                            <th>By</th>
                                                            <th>Date</th>
                                                            <th className="text-muted">ID</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {decisionsByAsset[a.assetID].map((d) => (
                                                            <tr key={d.decisionID}>
                                                                <td>
                                                                    <span className={`badge ${d.decision === "Approved" ? "text-bg-success" : "text-bg-danger"}`}>
                                                                        {d.decision}
                                                                    </span>
                                                                </td>
                                                                <td className="text-muted">{d.comments || "-"}</td>
                                                                <td className="text-muted">{userName(d.decidedByUserID)}</td>
                                                                <td className="text-muted">{d.date}</td>
                                                                <td className="text-muted small">{d.decisionID}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {nlpByAsset[a.assetID] && (
                                    <div className="mt-3 border rounded p-3 bg-light">
                                        <div className="d-flex align-items-center justify-content-between">
                                            <div className="fw-bold">NLP Quality Report</div>
                                            <span className="badge text-bg-dark">{nlpByAsset[a.assetID].reportID}</span>
                                        </div>
                                        <div className="mt-2 small">
                                            <div>
                                                Clarity Score: <strong>{nlpByAsset[a.assetID].clarityScore}</strong>
                                            </div>
                                            <div>
                                                Quality Score: <strong>{nlpByAsset[a.assetID].qualityScore}</strong>
                                            </div>
                                            <div className="mt-2">
                                                Issues:
                                                {nlpByAsset[a.assetID].issues.length === 0 ? (
                                                    <span> None</span>
                                                ) : (
                                                    <ul className="mb-0">
                                                        {nlpByAsset[a.assetID].issues.map((iss, idx) => (
                                                            <li key={idx}>{iss}</li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
