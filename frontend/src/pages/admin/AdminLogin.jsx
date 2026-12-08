import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login, logout, verifyToken } from "../../api/admin";
import CustomCursor from "../../components/CustomCursor";
import "../../styles/admin.css";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    const checkExistingSession = async () => {
      const valid = await verifyToken();
      if (cancelled) return;

      if (valid) {
        navigate("/admin", { replace: true });
        return;
      }

      // Stale token would otherwise cause /admin ↔ /admin/login reload loop
      logout();
      setChecking(false);
    };

    checkExistingSession();
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="admin-loading">
        <div className="admin-loading__spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-login">
      <CustomCursor />
      <div className="admin-login__card">
        <div className="admin-login__header">
          <h1>Admin Panel</h1>
          <p>Enter your password to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login__form">
          {error && <div className="admin-login__error">{error}</div>}

          <div className="admin-login__field">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
              autoFocus
            />
          </div>

          <button type="submit" disabled={loading} className="admin-login__btn">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <a href="/" className="admin-login__back">
          ← Back to website
        </a>
      </div>
    </div>
  );
}
