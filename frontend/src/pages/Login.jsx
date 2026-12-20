import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page login-page">
      <section className="auth-card login-card">
        <Link to="/login" className="auth-brand">
          <span className="brand-mark">P</span>
          <span>ProjectHub</span>
        </Link>

        <div className="auth-heading">
          <span className="eyebrow">YOUR SPACE TO GET THINGS DONE</span>
          <h1>Welcome back</h1>
          <p>Sign in to pick up right where you left off.</p>
        </div>

        <div className="auth-tabs" aria-label="Account options">
          <Link className="active" to="/login">Sign in</Link>
          <Link to="/signup">Create account</Link>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="error-message" role="alert">{error}</div>}

          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <div className="label-row">
            <label htmlFor="login-password">Password</label>
          </div>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          <button className="primary-button auth-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="auth-footnote">
          New to ProjectHub? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
