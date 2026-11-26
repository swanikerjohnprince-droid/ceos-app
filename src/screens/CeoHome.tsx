import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  UserPlus,
  Clock,
  Warning,
  Info,
  CheckCircle,
} from "@phosphor-icons/react";
import { useSession } from "../state/SessionContext";
import { useWorkspace } from "../state/WorkspaceContext";
import {
  departmentDistribution,
  headcountTrend,
  totals,
  departmentColor,
  type Department,
} from "../data/company";
import { alerts, leaveBalances } from "../data/workflow";
import { DepartmentBars, TrendChart } from "../components/charts";
import { Avatar, Badge, SearchField, SectionHead, statusTone } from "../components/ui";
import { useNavigate } from "react-router-dom";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function longDate() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CeoHome() {
  const { account } = useSession();
  const { leave, employees } = useWorkspace();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const visibleAlerts = useMemo(
    () => alerts.filter((alert) => alert.audience.includes(account?.role ?? "ceo")).slice(0, 4),
    [account],
  );

  const recentChanges = useMemo(
    () =>
      employees
        .flatMap((employee) =>
          employee.history.map((event) => ({
            ...event,
            name: employee.name,
            initials: employee.initials,
            id: employee.id,
          })),
        )
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .slice(0, 5),
    [employees],
  );

  const pendingLeave = leave.filter((request) => request.status === "Pending");

  /* Global employee search. Matching on name, ID, title or department lets the
     CEO reach any record from the first screen. */
  const searchResults = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (needle.length < 2) return [];
    return employees
      .filter((employee) =>
        [
          employee.name,
          employee.id,
          employee.title,
          employee.department,
        ].some((value) => value.toLowerCase().includes(needle)),
      )
      .slice(0, 5);
  }, [employees, search]);

  const kpis = [
    { label: "Total employees", value: totals.total, delta: "+3 this month", up: true, to: "/people" },
    { label: "Active", value: totals.active, delta: "87% of workforce", up: true, to: "/people?status=Active" },
    { label: "On leave", value: totals.onLeave, delta: `${pendingLeave.length} awaiting approval`, up: false, to: "/leave" },
    { label: "Open roles", value: 14, delta: "6 at offer stage", up: true, to: "/people?status=Open" },
  ];

  const alertIcon = {
    info: <Info size={18} aria-hidden="true" />,
    warning: <Warning size={18} aria-hidden="true" />,
    critical: <Warning size={18} weight="fill" aria-hidden="true" />,
    success: <CheckCircle size={18} aria-hidden="true" />,
  };

  return (
    <div className="page">
      <div className="row-between" style={{ alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title-lg">
            {greeting()}, {account?.name.split(" ")[0]}
          </h1>
          <p className="body-sm ink-3" style={{ marginTop: 6 }}>
            {longDate()}
          </p>
        </div>
        <Link to="/people" className="btn btn-primary btn-sm" aria-label="Add employee">
          <UserPlus size={16} aria-hidden="true" />
          <span className="hide-xs">Add employee</span>
        </Link>
      </div>

      {/* Global employee search */}
      <section className="section">
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search any employee by name, ID or role"
          label="Search employees across the group"
        />
        {search.trim().length >= 2 ? (
          searchResults.length === 0 ? (
            <p className="caption" style={{ marginTop: "var(--space-100)" }}>
              No employee matches “{search.trim()}”.
            </p>
          ) : (
            <div className="card-list" style={{ marginTop: "var(--space-200)" }}>
              {searchResults.map((employee) => (
                <button
                  key={employee.id}
                  type="button"
                  className="row-item"
                  onClick={() => navigate(`/people/${employee.id}`)}
                >
                  <Avatar
                    initials={employee.initials}
                    name={employee.name}
                    size="sm"
                  />
                  <span className="grow">
                    <span className="row-title truncate" style={{ display: "block" }}>
                      {employee.name}
                    </span>
                    <span className="row-sub truncate" style={{ display: "block" }}>
                      {employee.title} · {employee.department}
                    </span>
                  </span>
                  <Badge tone={statusTone(employee.status)} dot>
                    {employee.status}
                  </Badge>
                </button>
              ))}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigate(`/people?q=${encodeURIComponent(search.trim())}`)}
                style={{ alignSelf: "flex-start" }}
              >
                See everyone matching “{search.trim()}”
              </button>
            </div>
          )
        ) : null}
      </section>

      {/* Hero signal block */}
      <section className="section">
        <div className="hero-metric">
          <div className="row-between">
            <span className="kpi-label">Total workforce</span>
            <span className="badge badge-restricted">
              <span className="badge-dot" />
              Live
            </span>
          </div>
          <div className="hero-metric-value">{totals.total}</div>
          <div className="signal-rail" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, index) => (
              <span key={index} className={index < 23 ? "on" : undefined} />
            ))}
          </div>
          <div className="row-between">
            <span className="kpi-label">
              {totals.active} active across four divisions
            </span>
            <span className="kpi-label">+17 since December</span>
          </div>
        </div>
      </section>

      {/* KPI row */}
      <section className="section">
        <div className="kpi-grid">
          {kpis.map((kpi) => (
            <button
              key={kpi.label}
              type="button"
              className="kpi"
              onClick={() => navigate(kpi.to)}
            >
              <span className="kpi-label">{kpi.label}</span>
              <span className="kpi-value">{kpi.value}</span>
              <span className={`kpi-delta ${kpi.up ? "up" : ""}`}>
                {kpi.up ? <ArrowUpRight size={12} /> : null}
                {kpi.delta}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Management alerts */}
      <section className="section">
        <SectionHead
          title="Management alerts"
          action={
            <Link to="/alerts" className="link">
              All alerts
            </Link>
          }
        />
        <div className="card-list">
          {visibleAlerts.map((alert) => (
            <button
              key={alert.id}
              type="button"
              className="row-item"
              onClick={() => alert.action && navigate(alert.action.to)}
              style={{ alignItems: "flex-start" }}
            >
              <span
                style={{
                  color:
                    alert.tone === "critical"
                      ? "var(--critical)"
                      : alert.tone === "warning"
                        ? "var(--warning)"
                        : alert.tone === "success"
                          ? "var(--good)"
                          : "var(--blue)",
                  marginTop: 2,
                }}
              >
                {alertIcon[alert.tone]}
              </span>
              <span className="grow">
                <span className="row-title">{alert.title}</span>
                <span className="row-sub" style={{ display: "block", marginTop: 2 }}>
                  {alert.detail}
                </span>
                <span className="caption" style={{ display: "block", marginTop: 4 }}>
                  {alert.time}
                </span>
              </span>
              {alert.action ? (
                <span className="caption" style={{ whiteSpace: "nowrap" }}>
                  Open
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </section>

      {/* Department distribution */}
      <section className="section">
        <SectionHead
          title="Department distribution"
          action={
            <Link to="/people" className="link">
              Directory
            </Link>
          }
        />
        <div className="card">
          <DepartmentBars
            data={departmentDistribution}
            onSelect={(name: Department) =>
              navigate(`/people?department=${encodeURIComponent(name)}`)
            }
          />
        </div>
      </section>

      {/* Headcount trend */}
      <section className="section">
        <SectionHead title="Headcount over twelve months" />
        <div className="card">
          <TrendChart data={headcountTrend} />
        </div>
      </section>

      {/* Recent workforce changes */}
      <section className="section">
        <SectionHead
          title="Recent workforce changes"
          action={
            <Link to="/people" className="link">
              All people
            </Link>
          }
        />
        <div className="card">
          <div className="timeline">
            {recentChanges.map((change, index) => (
              <div className="timeline-item" key={`${change.name}-${change.date}-${index}`}>
                <span className="timeline-dot">
                  <Clock size={13} aria-hidden="true" />
                </span>
                <div className="timeline-body">
                  <div className="row-between">
                    <span className="row-title">{change.title}</span>
                    <span className="caption" style={{ whiteSpace: "nowrap" }}>
                      {new Date(change.date).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="body-sm ink-3" style={{ marginTop: 2 }}>
                    {change.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leave snapshot */}
      <section className="section">
        <SectionHead
          title="Leave at a glance"
          action={
            <Link to="/leave" className="link">
              Open leave
            </Link>
          }
        />
        <div className="card">
          <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            <div className="detail-item">
              <span className="detail-key">Pending your decision</span>
              <span className="metric-sm">{leaveBalances.pending}</span>
            </div>
            <div className="detail-item">
              <span className="detail-key">On leave now</span>
              <span className="metric-sm">{leaveBalances.onLeaveNow}</span>
            </div>
          </div>
          <hr className="rule" style={{ margin: "var(--space-200) 0" }} />
          <div className="row" style={{ gap: "var(--space-75)", flexWrap: "wrap" }}>
            {departmentDistribution.map((item) => (
              <span
                key={item.name}
                className="chart-legend-item"
              >
                <span
                  className="chart-swatch"
                  style={{ background: departmentColor[item.name] }}
                  aria-hidden="true"
                />
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
