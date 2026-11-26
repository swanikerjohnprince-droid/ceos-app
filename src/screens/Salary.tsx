import { useState } from "react";
import { LockKey, ShieldCheck, Warning, ArrowUpRight } from "@phosphor-icons/react";
import { useSession } from "../state/SessionContext";
import { useWorkspace } from "../state/WorkspaceContext";
import { auditLog } from "../data/workflow";
import {
  Avatar,
  Badge,
  DetailItem,
  RestrictedPanel,
  SectionHead,
} from "../components/ui";
import { toast } from "sonner";

export function Salary() {
  const { account, salaryAccess, toggleSalaryAccess } = useSession();
  const { employees } = useWorkspace();
  const [requested, setRequested] = useState(false);

  const records = employees.filter((employee) => employee.salary);

  if (account?.role !== "ceo") {
    return (
      <div className="page">
        <h1 className="page-title">Salary intelligence</h1>
        <div style={{ marginTop: "var(--space-300)" }}>
          <RestrictedPanel
            title="Restricted to executive access"
            detail="Salary intelligence is limited to the Chief Executive Officer and the Head of People Operations."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Salary intelligence</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Remuneration distribution, band review and the approval trail
      </p>

      {!salaryAccess ? (
        <section className="section">
          <RestrictedPanel
            title="Access is restricted"
            detail="Salary records are withheld by default. Requesting access is recorded in the audit trail with your name, the date and the records you open."
            action={
              <button
                type="button"
                className="btn btn-primary btn-block"
                style={{ marginTop: "var(--space-100)" }}
                onClick={() => {
                  setRequested(true);
                  toast.success("Access request logged", {
                    description:
                      "The Head of People Operations has been notified to approve.",
                  });
                }}
              >
                <LockKey size={17} aria-hidden="true" />
                {requested ? "Request sent" : "Request access"}
              </button>
            }
          />
          {requested ? (
            <div className="notice" style={{ marginTop: "var(--space-200)" }}>
              <ShieldCheck size={18} aria-hidden="true" />
              <span className="grow">
                Your request was logged on 25 Nov 2026 at 09:14. You will be
                notified when it is approved.
              </span>
            </div>
          ) : null}
        </section>
      ) : (
        <>
          <section className="section">
            <div className="card">
              <div className="row-between">
                <div>
                  <p className="eyebrow">Total monthly payroll</p>
                  <p className="metric" style={{ marginTop: 8 }}>
                    GH₵ 1.84m
                  </p>
                </div>
                <Badge tone="good">
                  <ArrowUpRight size={12} />
                  4.2% year on year
                </Badge>
              </div>
              <hr className="rule" style={{ margin: "var(--space-200) 0" }} />
              <div
                className="detail-grid"
                style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
              >
                <DetailItem label="Median" value="GH₵ 7,400" />
                <DetailItem label="Highest band" value="GH₵ 21,400" />
                <DetailItem label="Pay gap" value="GH₵ 1,180" />
              </div>
            </div>
          </section>

          <section className="section">
            <SectionHead title="Radio recommendations overdue" />
            <div className="notice notice-warning">
              <Warning size={18} weight="fill" aria-hidden="true" />
              <span className="grow">
                Four employees passed their review date without a
                recommendation. The budget lock is on 12 December.
              </span>
            </div>
          </section>

          <section className="section">
            <SectionHead title="Records you can open" />
            <div className="card-list">
              {records.map((employee) => (
                <div className="row-item" key={employee.id}>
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
                      {employee.title}
                    </span>
                  </span>
                  <span
                    className="body-sm"
                    style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
                  >
                    GH₵ {employee.salary?.base.toLocaleString("en-GB")}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <SectionHead title="Audit trail" />
            <div className="card">
              <div className="timeline">
                {auditLog.map((event) => (
                  <div className="timeline-item" key={event.id}>
                    <span
                      className={`timeline-dot${event.outcome === "Denied" ? " muted" : ""}`}
                    >
                      <ShieldCheck size={13} aria-hidden="true" />
                    </span>
                    <div className="timeline-body">
                      <p className="row-title">{event.action}</p>
                      <p className="row-sub">
                        {event.actor} · {event.target}
                      </p>
                      <p className="caption" style={{ marginTop: 2 }}>
                        {event.when} · {event.outcome}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="section">
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={toggleSalaryAccess}
            >
              <LockKey size={17} aria-hidden="true" />
              Close salary access
            </button>
          </section>
        </>
      )}
    </div>
  );
}
