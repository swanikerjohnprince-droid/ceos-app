import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  Clock,
  Info,
  UserPlus,
  Warning,
  CheckCircle,
} from "@phosphor-icons/react";
import { useSession } from "../state/SessionContext";
import { useWorkspace } from "../state/WorkspaceContext";
import { totals } from "../data/company";
import { alerts, leaveBalances } from "../data/workflow";
import { Avatar, Badge, SectionHead } from "../components/ui";
import { toast } from "sonner";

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

export function HrHome() {
  const { account } = useSession();
  const { leave, candidates, employees, decideLeave } = useWorkspace();
  const navigate = useNavigate();

  const visibleAlerts = useMemo(
    () => alerts.filter((alert) => alert.audience.includes("hr")).slice(0, 4),
    [],
  );

  const pendingLeave = leave.filter((request) => request.status === "Pending");
  const onProbation = employees.filter((employee) => employee.status === "On probation");
  const atOffer = candidates.filter((candidate) => candidate.stage === "Offer");

  const alertIcon = {
    info: <Info size={18} aria-hidden="true" />,
    warning: <Warning size={18} aria-hidden="true" />,
    critical: <Warning size={18} weight="fill" aria-hidden="true" />,
    success: <CheckCircle size={18} aria-hidden="true" />,
  };

  const alertColor = {
    info: "var(--blue)",
    warning: "var(--warning)",
    critical: "var(--critical)",
    success: "var(--good)",
  };

  const quickDecide = (id: string, name: string, status: "Approved" | "Declined") => {
    decideLeave(id, status);
    toast.success(status === "Approved" ? "Leave approved" : "Leave declined", {
      description: `${name} has been notified.`,
    });
  };

  const kpis = [
    { label: "Total employees", value: totals.total, delta: "+3 this month", up: true, to: "/people" },
    { label: "Pending leave", value: leaveBalances.pending, delta: "Needs your decision", up: false, to: "/leave" },
    { label: "At offer stage", value: atOffer.length, delta: "Offers expiring soon", up: false, to: "/recruitment" },
    { label: "On probation", value: onProbation.length, delta: "Reviews due in December", up: false, to: "/records" },
  ];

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
        <Link to="/people/new" className="btn btn-primary btn-sm" aria-label="Add employee">
          <UserPlus size={16} aria-hidden="true" />
          <span className="hide-xs">Add employee</span>
        </Link>
      </div>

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

      <section className="section">
        <SectionHead
          title="Pending leave"
          action={
            <Link to="/leave" className="link">
              All requests
            </Link>
          }
        />
        <div className="card-list">
          {pendingLeave.length === 0 ? (
            <div className="row-item">
              <Check size={18} style={{ color: "var(--good)" }} aria-hidden="true" />
              <span className="grow body-sm">Every request has been decided.</span>
            </div>
          ) : (
            pendingLeave.map((request) => (
              <div
                key={request.id}
                className="row-item"
                style={{ alignItems: "flex-start" }}
              >
                <Avatar
                  initials={request.initials}
                  name={request.employee}
                  size="sm"
                />
                <span className="grow">
                  <span className="row-title truncate" style={{ display: "block" }}>
                    {request.employee}
                  </span>
                  <span className="row-sub" style={{ display: "block", marginTop: 2 }}>
                    {request.type} · {request.days} days
                  </span>
                  <span
                    className="row"
                    style={{ gap: "var(--space-75)", marginTop: "var(--space-100)" }}
                  >
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => quickDecide(request.id, request.employee, "Approved")}
                    >
                      <Check size={14} aria-hidden="true" />
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => quickDecide(request.id, request.employee, "Declined")}
                    >
                      Decline
                    </button>
                  </span>
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="section">
        <SectionHead title="Your alerts" />
        <div className="card-list">
          {visibleAlerts.map((alert) => (
            <button
              key={alert.id}
              type="button"
              className="row-item"
              onClick={() => alert.action && navigate(alert.action.to)}
              style={{ alignItems: "flex-start" }}
            >
              <span style={{ color: alertColor[alert.tone], marginTop: 2 }}>
                {alertIcon[alert.tone]}
              </span>
              <span className="grow">
                <span className="row-title" style={{ display: "block" }}>
                  {alert.title}
                </span>
                <span className="row-sub" style={{ display: "block", marginTop: 2 }}>
                  {alert.detail}
                </span>
                <span className="caption" style={{ display: "block", marginTop: 4 }}>
                  {alert.time}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHead
          title="Probation reviews"
          action={
            <Link to="/records" className="link">
              Open records
            </Link>
          }
        />
        <div className="card-list">
          {onProbation.length === 0 ? (
            <div className="row-item">
              <Clock size={18} className="ink-3" aria-hidden="true" />
              <span className="grow body-sm">No probation reviews are outstanding.</span>
            </div>
          ) : (
            onProbation.map((employee) => (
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
                    {employee.title} · joined {employee.joined}
                  </span>
                </span>
                <Badge tone="blue">Probation</Badge>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="section">
        <SectionHead
          title="Offers out"
          action={
            <Link to="/recruitment" className="link">
              Open recruitment
            </Link>
          }
        />
        <div className="card-list">
          {atOffer.map((candidate) => (
            <div className="row-item" key={candidate.id}>
              <Avatar
                initials={candidate.initials}
                name={candidate.name}
                size="sm"
              />
              <span className="grow">
                <span className="row-title truncate" style={{ display: "block" }}>
                  {candidate.name}
                </span>
                <span className="row-sub truncate" style={{ display: "block" }}>
                  {candidate.role} · {candidate.note}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
