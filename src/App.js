import { useEffect, useState } from "react";
import Login from "./Login";
import CompanyAdmin from "./CompanyAdmin";
import MainAdminPanel from "./MainAdminPanel";
import { API_URL } from "./config/api";

function getStoredUser() {
  try {
    const saved = localStorage.getItem("bus_user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function persistUser(userData, token) {
  localStorage.setItem("bus_user", JSON.stringify(userData));
  localStorage.setItem("bus_token", token);
  if (userData.role === "main-admin") {
    localStorage.setItem("admin_token", token);
  } else {
    localStorage.removeItem("admin_token");
  }
}

function PasswordChangeGate({ user, onPasswordChanged, onLogout }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill all password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("bus_token");
      const res = await fetch(`${API_URL}/api/auth/company-admin/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.error || "Failed to update password.");
        setLoading(false);
        return;
      }

      const nextUser = {
        ...user,
        ...data.user,
        role: "company-admin",
        token: data.token,
        mustChangePassword: false,
      };
      persistUser(nextUser, data.token);
      onPasswordChanged(nextUser);
    } catch (err) {
      console.error("Password change error:", err);
      setError("Unable to update password right now.");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "rgba(15, 23, 42, 0.45)" }}>
      <div style={{
        width: "100%",
        maxWidth: 460,
        background: "rgba(255,255,255,0.94)",
        borderRadius: 20,
        padding: 32,
        boxShadow: "0 20px 60px rgba(15,23,42,.25)",
      }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>Change Password</div>
        <p style={{ margin: "0 0 24px", color: "#64748b", lineHeight: 1.6 }}>
          First login detected for <strong>{user.userId || user.username}</strong>. Set a new password to open your company dashboard.
        </p>

        <form onSubmit={submit} style={{ display: "grid", gap: 16 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: .6 }}>Current Password</span>
            <PasswordField
              value={currentPassword}
              onChange={setCurrentPassword}
              visible={showCurrentPassword}
              onToggle={() => setShowCurrentPassword((value) => !value)}
            />
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: .6 }}>New Password</span>
            <PasswordField
              value={newPassword}
              onChange={setNewPassword}
              visible={showNewPassword}
              onToggle={() => setShowNewPassword((value) => !value)}
            />
          </label>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: .6 }}>Confirm Password</span>
            <PasswordField
              value={confirmPassword}
              onChange={setConfirmPassword}
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((value) => !value)}
            />
          </label>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: "10px 12px", borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            background: "#4f46e5",
            color: "white",
            border: "none",
            borderRadius: 10,
            padding: "13px 16px",
            fontSize: 15,
            fontWeight: 800,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? .7 : 1,
          }}>
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>

        <button onClick={onLogout} style={{
          marginTop: 14,
          width: "100%",
          background: "transparent",
          border: "1px solid #cbd5e1",
          borderRadius: 10,
          padding: "11px 14px",
          color: "#334155",
          fontWeight: 700,
          cursor: "pointer",
        }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}

function PasswordField({ value, onChange, visible, onToggle }) {
  return (
    <div style={{ position: "relative" }}>
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ padding: "12px 14px", paddingRight: 44, borderRadius: 10, border: "1px solid #cbd5e1", fontSize: 14, width: "100%", boxSizing: "border-box" }}
      />
      <button
        type="button"
        onClick={onToggle}
        style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0, display: "flex" }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {visible ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>}
        </svg>
      </button>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);

  useEffect(() => {
    document.body.style.backgroundImage = "url('/bg.jpg')";
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";
    document.body.style.backgroundRepeat = "no-repeat";
  }, []);

  const handleLogin = async (loginId, password) => {
    const attempts = [
      {
        url: `${API_URL}/api/auth/main-admin/login`,
        role: "main-admin",
        body: { username: loginId, password },
      },
      {
        url: `${API_URL}/api/auth/company-admin/login`,
        role: "company-admin",
        body: { userId: loginId, password },
      },
    ];

    for (const attempt of attempts) {
      try {
        const res = await fetch(attempt.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(attempt.body),
        });
        const data = await res.json();
        if (!data.success) continue;

        const userData = {
          ...data.user,
          role: attempt.role,
          token: data.token,
        };
        persistUser(userData, data.token);
        setUser(userData);
        return { success: true, user: userData };
      } catch (err) {
        console.error("Login fetch error:", err);
      }
    }

    return { success: false, error: "Invalid credentials or backend offline." };
  };

  const handleLogout = () => {
    localStorage.removeItem("bus_user");
    localStorage.removeItem("bus_token");
    localStorage.removeItem("admin_token");
    setUser(null);
  };

  if (!user) return <Login onLogin={handleLogin} />;
  if (user.role === "main-admin") return <MainAdminPanel user={user} onLogout={handleLogout} />;
  if (user.role === "company-admin" && user.mustChangePassword) {
    return <PasswordChangeGate user={user} onPasswordChanged={setUser} onLogout={handleLogout} />;
  }
  if (user.role === "company-admin") return <CompanyAdmin user={user} onLogout={handleLogout} />;

  return <Login onLogin={handleLogin} />;
}
