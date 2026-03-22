import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Copy,
  LayoutDashboard,
  LogOut,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { API_URL } from "./config/api";

const COLORS = {
  accent: "#4f46e5",
  accentDark: "#4338ca",
  bg: "rgba(241,245,249,0.68)",
  border: "#e2e8f0",
  card: "rgba(255,255,255,0.88)",
  danger: "#ef4444",
  muted: "#64748b",
  surface: "#f8fafc",
  text: "#0f172a",
  success: "#16a34a",
  warning: "#f59e0b",
};

const TABS = [
  { key: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { key: "companies", label: "Companies", Icon: Building2 },
  { key: "admins", label: "Company Admins", Icon: Users },
  { key: "trips", label: "Trip Monitor", Icon: Radio },
];

const cardStyle = {
  background: COLORS.card,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 22,
  boxShadow: "0 20px 45px rgba(15,23,42,.08)",
};

const inputStyle = {
  width: "100%",
  borderRadius: 12,
  border: `1px solid ${COLORS.border}`,
  padding: "12px 14px",
  fontSize: 14,
  color: COLORS.text,
  outline: "none",
  boxSizing: "border-box",
};

function getAdminToken() {
  return localStorage.getItem("admin_token") || localStorage.getItem("bus_token");
}

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(getAdminToken() ? { Authorization: `Bearer ${getAdminToken()}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

function formatDateTime(value) {
  if (!value) return "Never";
  try {
    return new Date(value).toLocaleString("en-IN");
  } catch {
    return value;
  }
}

function StatusBadge({ active, activeText = "active", inactiveText = "inactive" }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        borderRadius: 999,
        background: active ? "#dcfce7" : "#fee2e2",
        color: active ? "#166534" : "#991b1b",
        padding: "5px 11px",
        fontSize: 12,
        fontWeight: 800,
        textTransform: "capitalize",
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: active ? COLORS.success : COLORS.danger,
        }}
      />
      {active ? activeText : inactiveText}
    </span>
  );
}

function ModalShell({ title, onClose, children, footer }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,.45)",
        display: "grid",
        placeItems: "center",
        padding: 24,
        zIndex: 1000,
      }}
    >
      <div style={{ ...cardStyle, width: "100%", maxWidth: 560, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.text }}>{title}</div>
          <button onClick={onClose} style={{ border: "none", background: COLORS.surface, borderRadius: 10, padding: "8px 10px", cursor: "pointer", color: COLORS.text }}>
            Close
          </button>
        </div>
        <div style={{ display: "grid", gap: 16 }}>{children}</div>
        {footer ? <div style={{ marginTop: 22 }}>{footer}</div> : null}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: "uppercase", letterSpacing: .7 }}>
        {label}
      </span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inputStyle} />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: "uppercase", letterSpacing: .7 }}>
        {label}
      </span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        <option value="">Select company</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function CredentialsDialog({ data, onClose }) {
  const copy = async () => {
    const text = `Company: ${data.companyName}\nUser ID: ${data.userId}\nPassword: ${data.password}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <ModalShell
      title="Company Admin Credentials"
      onClose={onClose}
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={copy} style={primaryButton("#0f172a")}>
            <Copy size={14} /> Copy
          </button>
          <button onClick={onClose} style={primaryButton(COLORS.accent)}>
            Done
          </button>
        </div>
      }
    >
      <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 16, padding: 16, color: "#1e3a8a", fontSize: 13, lineHeight: 1.6 }}>
        Save these credentials now. The plain password is shown only once.
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        <CredentialRow label="Company" value={data.companyName} />
        <CredentialRow label="Admin Name" value={data.name} />
        <CredentialRow label="User ID" value={data.userId} mono />
        <CredentialRow label="Password" value={data.password} mono />
      </div>
    </ModalShell>
  );
}

function CredentialRow({ label, value, mono = false }) {
  return (
    <div style={{ background: COLORS.surface, borderRadius: 14, padding: 14, border: `1px solid ${COLORS.border}` }}>
      <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 800, textTransform: "uppercase", letterSpacing: .7 }}>{label}</div>
      <div style={{ marginTop: 4, fontSize: 15, fontWeight: 700, color: COLORS.text, fontFamily: mono ? "Consolas, monospace" : "inherit" }}>{value || "—"}</div>
    </div>
  );
}

function primaryButton(background, extra = {}) {
  return {
    background,
    color: "white",
    border: "none",
    borderRadius: 12,
    padding: "11px 16px",
    fontSize: 13,
    fontWeight: 800,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    ...extra,
  };
}

function DashboardTab() {
  const [stats, setStats] = useState(null);
  const [tripCount, setTripCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/admin/dashboard")
      .then((data) => setStats(data.stats))
      .catch((err) => setError(err.message));

    api("/api/admin/trip-monitor")
      .then((data) => setTripCount((data.trips || []).length))
      .catch(() => {});
  }, []);

  const cards = [
    { label: "Companies", value: stats?.companies ?? "-", sub: "Registered tenants", tone: "#eef2ff" },
    { label: "Company Admins", value: stats?.companyAdmins ?? "-", sub: "Active admin accounts", tone: "#ecfeff" },
    { label: "Drivers", value: stats?.drivers ?? "-", sub: "Company-scoped drivers", tone: "#f0fdf4" },
    { label: "Live Trips", value: stats?.activeTrips ?? tripCount, sub: "Trip monitor overview", tone: "#fff7ed" },
  ];

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{
        ...cardStyle,
        padding: 24,
        background: "linear-gradient(135deg, rgba(79,70,229,.92), rgba(15,23,42,.92))",
        color: "white",
      }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: -.6 }}>Main Admin Dashboard</div>
        <div style={{ marginTop: 8, fontSize: 15, lineHeight: 1.7, maxWidth: 620, color: "rgba(255,255,255,.82)" }}>
          Create companies, generate company admin credentials, and monitor every tenant from one place.
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
          {["Dashboard", "Companies", "Company Admins", "Trip Monitor"].map((item) => (
            <span key={item} style={{ background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.18)", padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
              {item}
            </span>
          ))}
        </div>
      </div>

      {error ? (
        <div style={{ ...cardStyle, padding: 18, color: "#991b1b", background: "#fef2f2", borderColor: "#fecaca" }}>
          {error}
        </div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {cards.map((card) => (
          <div key={card.label} style={{ ...cardStyle, padding: 20, background: card.tone }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, textTransform: "uppercase", letterSpacing: .7 }}>{card.label}</div>
            <div style={{ marginTop: 10, fontSize: 34, fontWeight: 900, color: COLORS.text }}>{card.value}</div>
            <div style={{ marginTop: 8, fontSize: 13, color: COLORS.muted }}>{card.sub}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CompaniesTab() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    company_name: "",
    email: "",
    phone: "",
    address: "",
  });

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const data = await api("/api/admin/companies");
      setCompanies(data.companies || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const filtered = useMemo(() => {
    return companies.filter((company) =>
      [company.company_code, company.company_name, company.email, company.phone, company.address]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search.toLowerCase()))
    );
  }, [companies, search]);

  const createCompany = async () => {
    if (!form.company_name.trim() || !form.phone.trim()) {
      setError("Company name and phone are required.");
      return;
    }
    setSaving(true);
    try {
      await api("/api/admin/companies", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setShowCreate(false);
      setForm({ company_name: "", email: "", phone: "", address: "" });
      await loadCompanies();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const toggleStatus = async (companyId) => {
    try {
      await api(`/api/admin/companies/${companyId}/status`, { method: "PATCH" });
      await loadCompanies();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <SectionHeader
        title="Companies"
        subtitle="Create and manage tenant companies stored in MySQL."
        search={search}
        setSearch={setSearch}
        buttonLabel="Create Company"
        onButtonClick={() => setShowCreate(true)}
      />

      {error ? <ErrorBanner message={error} /> : null}

      <div style={{ ...cardStyle, overflow: "hidden" }}>
        <DataTable
          headers={["Company Code", "Company Name", "Email", "Phone", "Address", "Admins", "Drivers", "Status", "Action"]}
          loading={loading}
          emptyMessage="No companies created yet."
          rowCount={filtered.length}
        >
          {filtered.map((company) => (
            <tr key={company.company_id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
              <td style={cellStyle()}>
                <code style={pillCode()}>{company.company_code}</code>
              </td>
              <td style={cellStyle(true)}>{company.company_name}</td>
              <td style={cellStyle()}>{company.email || "—"}</td>
              <td style={cellStyle()}>{company.phone}</td>
              <td style={cellStyle()}>{company.address || "—"}</td>
              <td style={cellStyle()}>{company.company_admin_count || 0}</td>
              <td style={cellStyle()}>{company.driver_count || 0}</td>
              <td style={cellStyle()}>
                <StatusBadge active={!!company.status} />
              </td>
              <td style={cellStyle()}>
                <button
                  onClick={() => toggleStatus(company.company_id)}
                  style={primaryButton(company.status ? COLORS.warning : COLORS.success, { padding: "9px 12px" })}
                >
                  {company.status ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                  {company.status ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      {showCreate ? (
        <ModalShell
          title="Create New Company"
          onClose={() => setShowCreate(false)}
          footer={
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button onClick={() => setShowCreate(false)} style={primaryButton("#94a3b8")}>Cancel</button>
              <button onClick={createCompany} style={primaryButton(COLORS.accent)}>
                {saving ? "Saving..." : "Save Company"}
              </button>
            </div>
          }
        >
          <Field label="Company Name" value={form.company_name} onChange={(value) => setForm((p) => ({ ...p, company_name: value }))} placeholder="Sri Lakshmi Travels" />
          <Field label="Email" value={form.email} onChange={(value) => setForm((p) => ({ ...p, email: value }))} placeholder="company@example.com" />
          <Field label="Phone" value={form.phone} onChange={(value) => setForm((p) => ({ ...p, phone: value }))} placeholder="9876543210" />
          <Field label="Address" value={form.address} onChange={(value) => setForm((p) => ({ ...p, address: value }))} placeholder="Chennai, Tamil Nadu" />
        </ModalShell>
      ) : null}
    </div>
  );
}

function CompanyAdminsTab() {
  const [admins, setAdmins] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [credentials, setCredentials] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    companyId: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [adminData, companyData] = await Promise.all([
        api("/api/admin/company-admins"),
        api("/api/admin/companies"),
      ]);
      setAdmins(adminData.companyAdmins || []);
      setCompanies(companyData.companies || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return admins.filter((admin) =>
      [admin.user_id, admin.name, admin.email, admin.company_name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search.toLowerCase()))
    );
  }, [admins, search]);

  const createAdmin = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.companyId) {
      setError("Name, email and company are required.");
      return;
    }
    setSaving(true);
    try {
      const data = await api("/api/admin/company-admins", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          companyId: Number(form.companyId),
        }),
      });
      setCredentials({
        companyName: data.companyAdmin?.company_name,
        name: data.companyAdmin?.name,
        userId: data.credentials?.userId,
        password: data.credentials?.password,
      });
      setShowCreate(false);
      setForm({ name: "", email: "", companyId: "" });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  };

  const resetPassword = async (admin) => {
    try {
      const data = await api(`/api/admin/company-admins/${admin.company_admin_id}/reset-password`, {
        method: "POST",
      });
      setCredentials({
        companyName: admin.company_name,
        name: admin.name,
        userId: data.credentials?.userId,
        password: data.credentials?.password,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <SectionHeader
        title="Company Admins"
        subtitle="Generate login credentials and manage tenant-specific admin access."
        search={search}
        setSearch={setSearch}
        buttonLabel="Create Company Admin"
        onButtonClick={() => {
          setForm((prev) => ({ ...prev, companyId: companies[0]?.company_id ? String(companies[0].company_id) : "" }));
          setShowCreate(true);
        }}
      />

      {error ? <ErrorBanner message={error} /> : null}

      <div style={{ ...cardStyle, overflow: "hidden" }}>
        <DataTable
          headers={["User ID", "Name", "Email", "Company", "Role", "Password Status", "Last Login", "Action"]}
          loading={loading}
          emptyMessage="No company admins created yet."
          rowCount={filtered.length}
        >
          {filtered.map((admin) => (
            <tr key={admin.company_admin_id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
              <td style={cellStyle()}>
                <code style={{ ...pillCode(), background: "#f0fdf4", color: COLORS.success }}>{admin.user_id}</code>
              </td>
              <td style={cellStyle(true)}>{admin.name}</td>
              <td style={cellStyle()}>{admin.email}</td>
              <td style={cellStyle()}>{admin.company_name}</td>
              <td style={cellStyle()}>{admin.role}</td>
              <td style={cellStyle()}>
                <StatusBadge
                  active={!admin.must_change_password}
                  activeText="changed"
                  inactiveText="reset required"
                />
              </td>
              <td style={cellStyle()}>{formatDateTime(admin.last_login_at)}</td>
              <td style={cellStyle()}>
                <button onClick={() => resetPassword(admin)} style={primaryButton(COLORS.warning, { padding: "9px 12px" })}>
                  <RefreshCw size={14} /> Reset Password
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      {showCreate ? (
        <ModalShell
          title="Create Company Admin"
          onClose={() => setShowCreate(false)}
          footer={
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button onClick={() => setShowCreate(false)} style={primaryButton("#94a3b8")}>Cancel</button>
              <button onClick={createAdmin} style={primaryButton(COLORS.accent)}>
                {saving ? "Generating..." : "Generate Credentials"}
              </button>
            </div>
          }
        >
          <Field label="Full Name" value={form.name} onChange={(value) => setForm((p) => ({ ...p, name: value }))} placeholder="Arun Kumar" />
          <Field label="Email" value={form.email} onChange={(value) => setForm((p) => ({ ...p, email: value }))} placeholder="admin@company.in" />
          <SelectField
            label="Company"
            value={form.companyId}
            onChange={(value) => setForm((p) => ({ ...p, companyId: value }))}
            options={companies.map((company) => ({
              value: String(company.company_id),
              label: `${company.company_name} (${company.company_code})`,
            }))}
          />
        </ModalShell>
      ) : null}

      {credentials ? <CredentialsDialog data={credentials} onClose={() => setCredentials(null)} /> : null}
    </div>
  );
}

function TripMonitorTab() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTrips = async () => {
    setLoading(true);
    try {
      const data = await api("/api/admin/trip-monitor");
      setTrips(data.trips || []);
      setError("");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTrips();
  }, []);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <SectionHeader
        title="Trip Monitor"
        subtitle="Main admin can view all trips across all companies."
        search=""
        setSearch={() => {}}
        hideSearch
        buttonLabel="Refresh"
        onButtonClick={loadTrips}
        buttonIcon={<RefreshCw size={15} />}
      />

      {error ? <ErrorBanner message={error} /> : null}

      <div style={{ ...cardStyle, overflow: "hidden" }}>
        <DataTable
          headers={["Trip Code", "Company", "Driver", "Bus", "Route", "Status", "Created At"]}
          loading={loading}
          emptyMessage="No trips found."
          rowCount={trips.length}
        >
          {trips.map((trip) => (
            <tr key={trip.id} style={{ borderTop: `1px solid ${COLORS.border}` }}>
              <td style={cellStyle()}><code style={pillCode()}>{trip.trip_code}</code></td>
              <td style={cellStyle(true)}>{trip.company_name}</td>
              <td style={cellStyle()}>{trip.driver_name || "—"}</td>
              <td style={cellStyle()}>{trip.bus_number || "—"}</td>
              <td style={cellStyle()}>{trip.from_location} → {trip.to_location}</td>
              <td style={cellStyle()}>
                <StatusBadge active={trip.status === "active"} activeText={trip.status} inactiveText={trip.status} />
              </td>
              <td style={cellStyle()}>{formatDateTime(trip.created_at)}</td>
            </tr>
          ))}
        </DataTable>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  search,
  setSearch,
  buttonLabel,
  onButtonClick,
  buttonIcon,
  hideSearch = false,
}) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
      <div>
        <div style={{ fontSize: 28, fontWeight: 900, color: COLORS.text }}>{title}</div>
        <div style={{ marginTop: 6, fontSize: 14, color: COLORS.muted }}>{subtitle}</div>
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        {!hideSearch ? (
          <div style={{ ...cardStyle, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, minWidth: 240 }}>
            <Search size={15} color={COLORS.muted} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              style={{ border: "none", outline: "none", background: "transparent", width: "100%", color: COLORS.text }}
            />
          </div>
        ) : null}
        <button onClick={onButtonClick} style={primaryButton(COLORS.accent)}>
          {buttonIcon || <Plus size={15} />}
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}

function DataTable({ headers, children, loading, emptyMessage, rowCount }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ background: COLORS.surface }}>
          {headers.map((header) => (
            <th
              key={header}
              style={{
                textAlign: "left",
                padding: "14px 16px",
                fontSize: 11,
                fontWeight: 900,
                color: COLORS.muted,
                textTransform: "uppercase",
                letterSpacing: .8,
              }}
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <tr>
            <td colSpan={headers.length} style={{ padding: 24, textAlign: "center", color: COLORS.muted, fontWeight: 700 }}>
              Loading...
            </td>
          </tr>
        ) : rowCount === 0 ? (
          <tr>
            <td colSpan={headers.length} style={{ padding: 24, textAlign: "center", color: COLORS.muted, fontWeight: 700 }}>
              {emptyMessage}
            </td>
          </tr>
        ) : children}
      </tbody>
    </table>
  );
}

function cellStyle(emphasis = false) {
  return {
    padding: "14px 16px",
    fontSize: 13,
    color: emphasis ? COLORS.text : COLORS.muted,
    fontWeight: emphasis ? 800 : 500,
    verticalAlign: "top",
  };
}

function pillCode() {
  return {
    background: "#eef2ff",
    color: COLORS.accent,
    padding: "4px 9px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 800,
  };
}

function ErrorBanner({ message }) {
  return (
    <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", borderRadius: 14, padding: "12px 14px", fontSize: 13, fontWeight: 700 }}>
      {message}
    </div>
  );
}

export default function MainAdminPanel({ user, onLogout }) {
  const [tab, setTab] = useState("dashboard");

  const content = (() => {
    switch (tab) {
      case "companies":
        return <CompaniesTab />;
      case "admins":
        return <CompanyAdminsTab />;
      case "trips":
        return <TripMonitorTab />;
      default:
        return <DashboardTab />;
    }
  })();

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "260px 1fr", background: COLORS.bg, fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <aside style={{
        background: "linear-gradient(180deg, rgba(79,70,229,.95), rgba(30,41,59,.96))",
        color: "white",
        padding: "28px 18px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}>
        <div style={{ padding: "0 12px 12px", borderBottom: "1px solid rgba(255,255,255,.12)" }}>
          <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: -.5 }}>GoBus Admin</div>
          <div style={{ marginTop: 6, fontSize: 12, color: "rgba(255,255,255,.72)" }}>
            Main Admin • {user?.username || "admin"}
          </div>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          {TABS.map(({ key, label, Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                onClick={() => setTab(key)}
                style={{
                  border: "none",
                  cursor: "pointer",
                  borderRadius: 14,
                  padding: "13px 14px",
                  background: active ? "rgba(255,255,255,.18)" : "transparent",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  fontSize: 14,
                  fontWeight: active ? 800 : 600,
                  textAlign: "left",
                }}
              >
                <Icon size={18} />
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: "auto", padding: "16px 12px 0", borderTop: "1px solid rgba(255,255,255,.12)" }}>
          <button onClick={onLogout} style={{ ...primaryButton("rgba(255,255,255,.14)", { width: "100%", justifyContent: "center", border: "1px solid rgba(255,255,255,.18)" }) }}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <main style={{ padding: 28 }}>
        {content}
      </main>
    </div>
  );
}
