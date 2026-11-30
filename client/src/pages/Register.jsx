import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "../styles/app.css";

// These paths are app routes, so a portfolio can't use them as its /:username
const RESERVED = ["login", "register", "dashboard", "api", "admin", "settings"];

function Register() {
    const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const { setToken } = useAuth();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const username = form.username.trim().toLowerCase();
        if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
            return setError("Username must be 3–30 characters: letters, numbers, - or _.");
        }
        if (RESERVED.includes(username)) {
            return setError("That username is reserved. Please choose another.");
        }
        if (form.password.length < 6) {
            return setError("Password must be at least 6 characters.");
        }

        setSubmitting(true);
        try {
            const response = await API.post("/auth/register", {
                name: form.name.trim(),
                username,
                email: form.email.trim(),
                password: form.password
            });
            localStorage.setItem("token", response.data.token);
            setToken(response.data.token);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create account. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ui auth">
            <aside className="auth-hero">
                <div className="logo"><i>{"</>"}</i> CodeFolio</div>
                <div>
                    <h2>Create your portfolio in minutes.</h2>
                    <p>Pick a username and get a public link like <b>codefolio.app/{form.username.trim().toLowerCase() || "yourname"}</b> to share with recruiters.</p>
                </div>
                <small style={{ color: "#a5b4fc" }}>Free · No credit card</small>
            </aside>

            <main className="auth-panel">
                <form onSubmit={handleSubmit}>
                    <div>
                        <h1>Create your account</h1>
                        <p className="sub">Already have one? <Link to="/login">Sign in</Link></p>
                    </div>

                    {error && <p className="form-error" role="alert">{error}</p>}

                    <label className="ui-field">Full name
                        <input type="text" name="name" value={form.name} onChange={handleChange}
                            autoComplete="name" placeholder="Omkar Sharma" required />
                    </label>
                    <label className="ui-field">Username
                        <input type="text" name="username" value={form.username} onChange={handleChange}
                            autoComplete="username" placeholder="omkar" required />
                    </label>
                    <label className="ui-field">Email
                        <input type="email" name="email" value={form.email} onChange={handleChange}
                            autoComplete="email" placeholder="you@example.com" required />
                    </label>
                    <label className="ui-field">Password
                        <input type="password" name="password" value={form.password} onChange={handleChange}
                            autoComplete="new-password" placeholder="At least 6 characters" required />
                    </label>
                    <button className="ui-btn primary" type="submit" disabled={submitting}>
                        {submitting ? "Creating account…" : "Create account"}
                    </button>
                </form>
            </main>
        </div>
    );
}

export default Register;
