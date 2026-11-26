import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  Info,
  Warning,
  CheckCircle,
  ShieldCheck,
  DeviceMobile,
  Key,
} from "@phosphor-icons/react";
import { useSession } from "../state/SessionContext";
import { alerts, auditLog } from "../data/workflow";
import { Avatar, Badge, EmptyState, SectionHead } from "../components/ui";
import { toast } from "sonner";

export function Alerts() {
  const { account } = useSession();
  const navigate = useNavigate();
  const [read, setRead] = useState<string[]>([]);

  const visible = alerts.filter((alert) => alert.audience.includes(account?.role ?? "ceo"));

  const icon = {
    info: <Info size={18} aria-hidden="true" />,
    warning: <Warning size={18} aria-hidden="true" />,
    critical: <Warning size={18} weight="fill" aria-hidden="true" />,
    success: <CheckCircle size={18} aria-hidden="true" />,
  };

  const color = {
    info: "var(--blue)",
    warning: "var(--warning)",
    critical: "var(--critical)",
    success: "var(--good)",
  };

  const markRead = (id: string) => {
    setRead((current) =>
      current.includes(id) ? current : [...current, id],
    );
  };

  return (
    <div className="page">
      <h1 className="page-title">Alerts</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        {visible.length} items for your role
      </p>

      <section className="section">
        {visible.length === 0 ? (
          <EmptyState
            title="You are all clear"
            detail="There are no alerts waiting for your role."
          />
        ) : (
          <div className="card-list">
            {visible.map((alert) => {
              const isRead = read.includes(alert.id);
              return (
                <div
                  key={alert.id}
                  className="row-item"
                  style={{
                    alignItems: "flex-start",
                    opacity: isRead ? 0.6 : 1,
                  }}
                >
                  <span style={{ color: color[alert.tone], marginTop: 2 }}>
                    {icon[alert.tone]}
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
                    {alert.action ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ marginTop: "var(--space-100)" }}
                        onClick={() => {
                          markRead(alert.id);
                          navigate(alert.action!.to);
                        }}
                      >
                        {alert.action.label}
                      </button>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{
                      background: "var(--cloud)",
                      color: "var(--ink-2)",
                      width: 32,
                      height: 32,
                    }}
                    onClick={() => {
                      markRead(alert.id);
                      toast.success("Marked as read");
                    }}
                    aria-label={`Mark ${alert.title} as read`}
                  >
                    <Check size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="section">
        <SectionHead title="How alerts work" />
        <div className="card">
          <div className="check-list">
            {[
              "Alerts are scoped to your role, so you only see what you can act on.",
              "Every alert links to the screen where the work can be done.",
              "Marking an alert as read clears the notification dot on your top bar.",
            ].map((item) => (
              <div className="check-item" key={item}>
                <Check size={15} style={{ color: "var(--good)" }} aria-hidden="true" />
                <span className="grow">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section">
        <div className="card card-quiet">
          <div className="row" style={{ gap: "var(--space-100)" }}>
            <Bell size={20} className="ink-3" aria-hidden="true" />
            <p className="body-sm ink-3 grow">
              You receive a notification for a new alert, a leave decision and a
              report publication.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Settings() {
  const { account, salaryAccess, toggleSalaryAccess, signOut } = useSession();
  const [notifications, setNotifications] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);

  return (
    <div className="page">
      <h1 className="page-title">Settings</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Account, permissions and notifications
      </p>

      <section className="section">
        <div className="card">
          <h2 className="card-title">Signed in as</h2>
          <div
            className="detail-grid"
            style={{ gridTemplateColumns: "repeat(2, 1fr)", marginTop: "var(--space-200)" }}
          >
            <div className="detail-item">
              <span className="detail-key">Name</span>
              <span className="detail-val">{account?.name}</span>
            </div>
            <div className="detail-item">
              <span className="detail-key">Role</span>
              <span className="detail-val">{account?.title}</span>
            </div>
            <div className="detail-item">
              <span className="detail-key">Email</span>
              <span className="detail-val">{account?.email}</span>
            </div>
            <div className="detail-item">
              <span className="detail-key">Workspace</span>
              <span className="detail-val">{account?.workspace}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Permissions</h2>
        <div className="card-list" style={{ marginTop: "var(--space-100)" }}>
          <div className="row-item">
            <span className="grow">
              <span className="row-title" style={{ display: "block" }}>
                Salary intelligence
              </span>
              <span className="row-sub" style={{ display: "block" }}>
                {salaryAccess
                  ? "Open for this session. Every view is logged."
                  : "Restricted. Request access when you need it."}
              </span>
            </span>
            <Badge tone={salaryAccess ? "good" : "restricted"}>
              {salaryAccess ? "Granted" : "Restricted"}
            </Badge>
          </div>
          <button
            type="button"
            className="row-item"
            onClick={toggleSalaryAccess}
            style={{ textAlign: "left" }}
          >
            <span className="grow">
              <span className="row-title" style={{ display: "block" }}>
                {salaryAccess ? "Close salary access" : "Request salary access"}
              </span>
              <span className="row-sub" style={{ display: "block" }}>
                {salaryAccess
                  ? "Removes the figures from your screen straight away."
                  : "Requests are logged and sent to People Operations."}
              </span>
            </span>
          </button>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Account security</h2>
        <div className="card-list" style={{ marginTop: "var(--space-100)" }}>
          <div className="row-item">
            <span style={{ color: "var(--good)", marginTop: 2 }}>
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <span className="grow">
              <span className="row-title" style={{ display: "block" }}>
                Multi-factor authentication
              </span>
              <span className="row-sub" style={{ display: "block" }}>
                Authenticator app. Last verified 25 Nov 2026 at 08:02.
              </span>
            </span>
            <Badge tone="good">Active</Badge>
          </div>
          <button
            type="button"
            className="row-item"
            style={{ textAlign: "left" }}
            onClick={() => toast.success("Passkey requested", {
              description: "A sign-in request was sent to your registered device.",
            })}
          >
            <span style={{ color: "var(--blue)", marginTop: 2 }}>
              <DeviceMobile size={20} aria-hidden="true" />
            </span>
            <span className="grow">
              <span className="row-title" style={{ display: "block" }}>
                Registered devices
              </span>
              <span className="row-sub" style={{ display: "block" }}>
                One device registered. Remove any device you no longer use.
              </span>
            </span>
          </button>
          <button
            type="button"
            className="row-item"
            style={{ textAlign: "left" }}
            onClick={() => toast.success("Password reset link sent", {
              description: "Check your work email for the reset link.",
            })}
          >
            <span style={{ color: "var(--blue)", marginTop: 2 }}>
              <Key size={20} aria-hidden="true" />
            </span>
            <span className="grow">
              <span className="row-title" style={{ display: "block" }}>
                Change password
              </span>
              <span className="row-sub" style={{ display: "block" }}>
                Last changed 4 months ago. Reset it if you think it is exposed.
              </span>
            </span>
          </button>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Notifications</h2>
        <div className="card-list" style={{ marginTop: "var(--space-100)" }}>
          {[
            {
              label: "Push notifications",
              detail: "A new alert, a leave decision or a published report.",
              value: notifications,
              set: setNotifications,
            },
            {
              label: "Weekly email digest",
              detail: "Every Monday morning with the workforce numbers.",
              value: emailDigest,
              set: setEmailDigest,
            },
          ].map((item) => (
            <div className="row-item" key={item.label}>
              <span className="grow">
                <span className="row-title" style={{ display: "block" }}>
                  {item.label}
                </span>
                <span className="row-sub" style={{ display: "block" }}>
                  {item.detail}
                </span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={item.value}
                aria-label={item.label}
                onClick={() => item.set(!item.value)}
                style={{
                  width: 48,
                  height: 28,
                  borderRadius: "var(--radius-pill)",
                  border: 0,
                  background: item.value ? "var(--blue)" : "var(--cloud)",
                  position: "relative",
                  cursor: "pointer",
                  transition: "background 180ms cubic-bezier(0.23, 1, 0.32, 1)",
                  flex: "none",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: 3,
                    left: item.value ? 23 : 3,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: "var(--white)",
                    transition: "transform 180ms cubic-bezier(0.23, 1, 0.32, 1)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHead
          title="Audit log and access history"
          action={
            <span className="caption">Last {auditLog.length} events</span>
          }
        />
        <div className="card-list">
          {auditLog.map((event) => (
            <div className="row-item" key={event.id}>
              <Avatar initials={event.initials} name={event.actor} size="sm" />
              <span className="grow">
                <span className="row-title" style={{ display: "block" }}>
                  {event.action}
                </span>
                <span className="row-sub" style={{ display: "block", marginTop: 2 }}>
                  {event.actor} · {event.target} · {event.when}
                </span>
              </span>
              <Badge
                tone={
                  event.outcome === "Denied"
                    ? "critical"
                    : event.outcome === "Granted"
                      ? "good"
                      : "neutral"
                }
              >
                {event.outcome}
              </Badge>
            </div>
          ))}
        </div>
        <p className="caption" style={{ marginTop: "var(--space-200)" }}>
          Every view of a restricted record and every export is written to the
          audit log. The log cannot be edited from the app.
        </p>
      </section>

      <section className="section">
        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={signOut}
        >
          Sign out
        </button>
      </section>
    </div>
  );
}
