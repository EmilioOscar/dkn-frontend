import React, { useState } from "react";
import { api } from "../services/api";

// Search page component //
export default function Search() {
    const [query, setQuery] = useState("");
    const [request, setRequest] = useState(null);
    const [results, setResults] = useState([]);
    const [note, setNote] = useState("");

    // Handle search form submission //
    async function onSearch(e) {
        e.preventDefault();
        setNote("");

        const q = query.trim();
        if (!q) {
            setResults([]);
            setRequest(null);
            return;
        }

        // Make API call to search endpoint //
        try {
            const res = await api.get(`/search?query=${encodeURIComponent(q)}`);
            setRequest(res.data.request);
            setResults(res.data.results);
        } catch {
            setNote("Search failed — is the backend running on http://localhost:5000 ?");
            setRequest(null);
            setResults([]);
        }
    }

    // Render search page //
    return (
        <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h1 className="h3 mb-0">Search</h1>
                    <div className="text-muted">SearchRequest for KnowledgeAsset results</div>
                </div>
                <span className="badge text-bg-secondary">REST: /search</span>
            </div>

            {note && <div className="alert alert-warning">{note}</div>}

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <form onSubmit={onSearch} className="row g-2">
                        <div className="col-12 col-md-9">
                            <input
                                className="form-control"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search by title or description…"
                            />
                        </div>
                        <div className="col-12 col-md-3 d-grid">
                            <button className="btn btn-primary" type="submit">
                                Search
                            </button>
                        </div>
                    </form>

                    {request && (
                        <div className="mt-3 small text-muted">
                            <div><strong>SearchRequest:</strong> {request.requestID}</div>
                            <div><strong>Query:</strong> {request.query}</div>
                            <div><strong>Timestamp:</strong> {new Date(request.timestamp).toLocaleString()}</div>
                        </div>
                    )}
                </div>
            </div>

            <div className="d-flex align-items-center justify-content-between mb-2">
                <h2 className="h5 mb-0">Results</h2>
                <span className="badge text-bg-light border">Count: {results.length}</span>
            </div>

            <div className="row g-3">
                {results.map((a) => (
                    <div className="col-12 col-lg-6" key={a.assetID}>
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <div className="d-flex align-items-start justify-content-between">
                                    <div>
                                        <div className="fw-bold">{a.title}</div>
                                        <div className="text-muted small">AssetID: {a.assetID}</div>
                                    </div>
                                    <span className={`badge ${a.status === "Approved" ? "text-bg-success" : a.status === "Rejected" ? "text-bg-danger" : "text-bg-warning"}`}>
                                        {a.status}
                                    </span>
                                </div>

                                <p className="mt-3 mb-2">{a.description}</p>

                                <div className="text-muted small">
                                    WorkspaceID: {a.workspaceID} • CreatedBy: {a.createdByUserID} • Date: {a.createdDate}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {results.length === 0 && (
                    <div className="col-12">
                        <div className="alert alert-light border">No results yet. Try searching “Guide” or “Onboarding”.</div>
                    </div>
                )}
            </div>
        </div>
    );
}
