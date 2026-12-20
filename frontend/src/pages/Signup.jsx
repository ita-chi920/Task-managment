import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(name, email, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page signup-page">
      <section className="signup-shell">
        <aside className="signup-promo">
          <Link to="/login" className="auth-brand promo-brand">
            <span className="brand-mark">P</span>
            <span>ProjectHub</span>
          </Link>

          <div className="promo-copy">
            <span className="promo-kicker">PLAN BETTER. DO MORE.</span>
            <h1>Make space for your best work.</h1>
            <p>
              Keep your projects moving with one clear, calm place for all
              your tasks.
            </p>
          </div>

          <div className="promo-preview" aria-hidden="true">
            <div className="preview-topbar">
              <span className="preview-dots"><i /><i /><i /></span>
              <span>My task board</span>
              <span className="preview-avatar">A</span>
            </div>
            <div className="preview-summary">
              <div><span>Open tasks</span><strong>12</strong></div>
              <div><span>Completed</span><strong>08</strong></div>
            </div>
            <div className="preview-column-label">THIS WEEK <span>•••</span></div>
            <div className="preview-task">
              <span className="preview-task-dot purple-dot" />
              <div><strong>Plan the next sprint</strong><small>Product · Today</small></div>
              <span className="preview-check">✓</span>
            </div>
            <div className="preview-task">
              <span className="preview-task-dot green-dot" />
              <div><strong>Review project notes</strong><small>Planning · Tomorrow</small></div>
              <span className="preview-check">✓</span>
            </div>
            <div className="preview-task preview-task-muted">
              <span className="preview-task-dot peach-dot" />
              <div><strong>Share the weekly update</strong><small>Team · Friday</small></div>
              <span className="preview-check">✓</span>
            </div>
          </div>

          <div className="promo-quote">
            <span className="quote-avatar">M</span>
            <p>“A little more focus, a lot less juggling.”<strong> — Maya, ProjectHub member</strong></p>
          </div>
        </aside>

        <section className="signup-panel">
          <div className="signup-panel-top">
            <span>Already have an account?</span>
            <Link to="/login" className="text-link">Sign in</Link>
          </div>

          <div className="signup-form-wrap">
            <span className="eyebrow">GET STARTED FOR FREE</span>
            <h2>Create your account</h2>
            <p className="signup-description">
              Your next organized day starts here.
            </p>

            <div className="auth-tabs signup-tabs" aria-label="Account options">
              <Link to="/login">Sign in</Link>
              <Link className="active" to="/signup">Sign up</Link>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {error && <div className="error-message" role="alert">{error}</div>}

              <label htmlFor="signup-name">Your name</label>
              <input
                id="signup-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                autoComplete="name"
                required
              />

              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />

              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                autoComplete="new-password"
                required
              />

              <button className="primary-button auth-submit" type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create account"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            <p className="terms-copy">
              By creating an account, you agree to our <span>Terms</span> and <span>Privacy Policy</span>.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
};

export default Signup;
