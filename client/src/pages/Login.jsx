import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import API from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import "../styles/app.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const { setToken } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const response = await API.post("/auth/login", { email, password });
            localStorage.setItem("token", response.data.token);
            setToken(response.data.token);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to sign in. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ui auth">
            <aside className="auth-hero">
                <div className="logo"><i>{"</>"}</i> CodeFolio</div>
                <div>
                    <h2>Your work, presented professionally.</h2>
                    <p>Build a polished developer portfolio in minutes and share one clean link with recruiters and clients.</p>
                </div>
                <small style={{ color: "#a5b4fc" }}>Projects · Skills · Education · Contact</small>
            </aside>

            <main className="auth-panel">
                <form onSubmit={handleSubmit}>
                    <div>
                        <h1>Welcome back</h1>
                        <p className="sub">New here? <Link to="/register">Create an account</Link></p>
                    </div>

                    {error && <p className="form-error" role="alert">{error}</p>}

                    <label className="ui-field">Email
                        <input type="email" value={email} autoComplete="email"
                            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
                    </label>
                    <label className="ui-field">Password
                        <input type="password" value={password} autoComplete="current-password"
                            onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                    </label>
                    <button className="ui-btn primary" type="submit" disabled={submitting}>
                        {submitting ? "Signing in…" : "Sign in"}
                    </button>
                </form>
            </main>
        </div>
    );
}

export default Login;
