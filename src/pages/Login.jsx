import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../auth/AuthContext";
import "./login.css";

// demo password constant varible // 
const DEMO_PASSWORD = "dkn123";


// logo design component//

function Logo() {
    return (
        <div className="d-flex align-items-center gap-2 mb-3">
            <div className="logo-circle">
                DKN
            </div>
            <div>
                <div className="fw-bold">Digital Knowledge Network</div>
                <div className="text-muted small">Velion Dynamics</div>
            </div>
        </div>
    );
}
// main login component and functions //
export default function Login() {
    const navigate = useNavigate();
    const { currentUser, login } = useAuth();

    const [users, setUsers] = useState([]);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [note, setNote] = useState("");

    useEffect(() => {
        if (currentUser) navigate("/users", { replace: true });

        api
            .get("/users")
            .then((res) => setUsers(res.data))
            .catch(() => setNote("Backend not reachable. Start backend on http://localhost:5000"));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // restrict scrolling on login page// 
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "auto";
        };
    }, []);

    // handle form submission plus //
    function onSubmit(e) {
        e.preventDefault();
        setNote("");

        const eClean = email.trim().toLowerCase();
        if (!eClean || !password) {
            setNote("Please enter email and password.");
            return;
        }

        if (password !== DEMO_PASSWORD) {
            setNote(`Invalid password. Demo password is: ${DEMO_PASSWORD}`);
            return;
        }

        const matched = users.find((u) => (u.email || "").toLowerCase() === eClean);
        if (!matched) {
            setNote("No user found with that email. Use amina@example.com or daniel@example.com.");
            return;
        }

        login(matched);
        navigate("/dashboard", { replace: true });
    }

    /// render login page //
    return (
        <div className="login-page">
            <div className="row justify-content-center w-100">
                <div className="col-11 col-sm-9 col-md-7 col-lg-4 col-xl-3">
                    <div className="card shadow-lg login-card">
                        <div className="card-body p-4">
                            <Logo />

                            {note && <div className="alert alert-warning">{note}</div>}

                            <form onSubmit={onSubmit} className="d-grid gap-3">
                                <div>
                                    <label className="form-label">Email</label>
                                    <input
                                        className="form-control"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="amina@example.com"
                                    />
                                </div>

                                <div>
                                    <label className="form-label">Password</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="dkn123"
                                    />
                                    <div className="form-text">
                                        Demo password: <span className="fw-bold">{DEMO_PASSWORD}</span>
                                    </div>
                                </div>

                                <button className="btn btn-dark" type="submit">
                                    Sign in
                                </button>

                                <div className="text-muted small">
                                    Existing users:{" "}
                                    {users.length ? users.map((u) => u.email).join(", ") : "Loading..."}
                                </div>
                            </form>
                        </div>
                    </div>

                    <div className="text-muted small mt-3 text-center">

                    </div>
                </div>
            </div>
        </div>
    );

}
