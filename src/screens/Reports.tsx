import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ClipboardText,
  FileText,
  TrendUp,
  TrendDown,
} from "@phosphor-icons/react";
import { useWorkspace } from "../state/WorkspaceContext";
import { Badge, EmptyState, SectionHead } from "../components/ui";
import type { DepartmentReportStatus } from "../data/workflow";
import { toast } from "sonner";

function statusToneForReport(status: DepartmentReportStatus) {
  switch (status) {
    case "Submitted":
      return "warning" as const;
    case "Reviewed":
      return "good" as const;
    case "Returned":
      return "critical" as const;
    default:
      return "neutral" as const;
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* A labelled list of report lines. Each section of a departmental summary is
   a list, not a paragraph, so the structure stays scannable on a phone. */
function ReportSection({
  title,
  items,
  empty,
}: {
  title: string;
  items: string[];
  empty: string;
}) {
  return (
    <section className="section">
      <SectionHead title={title} />
      {items.length === 0 ? (
        <p className="body-sm ink-3">{empty}</p>
      ) : (
        <div className="card">
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.1em",
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-75)",
            }}
          >
            {items.map((item) => (
              <li key={item} className="body-sm ink-2" style={{ lineHeight: 1.5 }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Reports() {
  const { departmentReports } = useWorkspace();
  const navigate = useNavigate();
  const [period, setPeriod] = useState("November 2026");

  const periods = Array.from(
    new Set(departmentReports.map((report) => report.period)),
  );

  const shown = departmentReports.filter(
    (report) => report.period === period,
  );

  const awaiting = departmentReports.filter(
    (report) => report.status === "Submitted",
  ).length;

  return (
    <div className="page">
      <h1 className="page-title">Department reports</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Monthly summaries submitted by each division
      </p>

      <section className="section">
        <div className="kpi-grid">
          <div className="kpi">
            <span className="kpi-label">Departions reporting</span>
            <span className="kpi-value">{shown.length}</span>
            <span className="kpi-delta">of four divisions</span>
          </div>
          <div className="kpi">
            <span className="kpi-label">Awaiting review</span>
            <span className="kpi-value">{awaiting}</span>
            <span className="kpi-delta">submitted this cycle</span>
          </div>
        </div>
      </section>

      <section className="section">
        <SectionHead title="Reporting period" />
        <div className="filter-row" role="group" aria-label="Reporting period">
          {periods.map((item) => (
            <button
              key={item}
              type="button"
              className="chip"
              aria-pressed={period === item}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHead title="Summaries" />
        {shown.length === 0 ? (
          <EmptyState
            title="No summaries for this period"
            detail="Monthly summaries appear here once a division submits one."
          />
        ) : (
          <div className="card-list">
            {shown.map((report) => (
              <button
                key={report.id}
                type="button"
                className="row-item"
                onClick={() => navigate(`/reports/${report.id}`)}
              >
                <span
                  style={{
                    color: "var(--blue)",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <FileText size={20} aria-hidden="true" />
                </span>
                <span className="grow">
                  <span className="row-title truncate" style={{ display: "block" }}>
                    {report.department}
                  </span>
                  <span className="row-sub truncate" style={{ display: "block" }}>
                    {report.period} · {report.lead} · {report.headcount} staff
                  </span>
                </span>
                <Badge tone={statusToneForReport(report.status)} dot>
                  {report.status}
                </Badge>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="card card-quiet">
          <div className="row" style={{ gap: "var(--space-100)" }}>
            <ClipboardText size={20} className="ink-3" aria-hidden="true" />
            <p className="body-sm ink-3 grow">
              Summaries cover departmental objectives and work completed.
              Individual performance is never recorded here, and salary figures
              are excluded from every report.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function DepartmentReportDetail() {
  const { id } = useParams();
  const {
    departmentReports,
    submitDepartmentReport,
    reviewDepartmentReport,
  } = useWorkspace();
  const navigate = useNavigate();

  const report = departmentReports.find((item) => item.id === id);

  if (!report) {
    return (
      <div className="page">
        <div className="empty">
          <p className="card-title">Report not found</p>
          <p className="caption">It may have been withdrawn.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate("/reports")}
          >
            Back to reports
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate("/reports")}
        style={{ marginBottom: "var(--space-200)" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        All reports
      </button>

      <Badge tone={statusToneForReport(report.status)} dot>
        {report.status}
      </Badge>
      <h1 className="page-title-lg" style={{ marginTop: "var(--space-100)" }}>
        {report.department}
      </h1>
      <p className="body-sm ink-3" style={{ marginTop: 6 }}>
        {report.period} · submitted by {report.lead}
      </p>

      <section className="section">
        <div className="kpi-grid">
          <div className="kpi">
            <span className="kpi-label">Headcount</span>
            <span className="kpi-value">{report.headcount}</span>
            <span className={`kpi-delta ${report.movement >= 0 ? "up" : ""}`}>
              {report.movement >= 0 ? (
                <TrendUp size={12} aria-hidden="true" />
              ) : (
                <TrendDown size={12} aria-hidden="true" />
              )}
              {report.movement >= 0 ? "+" : ""}
              {report.movement} this month
            </span>
          </div>
          <div className="kpi">
            <span className="kpi-label">Outstanding projects</span>
            <span className="kpi-value">{report.outstanding.length}</span>
            <span className="kpi-delta">
              {report.challenges.length} challenge
              {report.challenges.length === 1 ? "" : "s"} raised
            </span>
          </div>
        </div>
      </section>

      {report.status === "Returned" ? (
        <div className="notice notice-warning" style={{ marginBottom: "var(--space-300)" }}>
          <span className="grow">
            Returned by {report.reviewedBy} on {formatDate(report.reviewedOn ?? "")}.
            Address the support required below and submit again.
          </span>
        </div>
      ) : null}

      <ReportSection
        title="Objectives"
        items={report.objectives}
        empty="No objectives were set for this period."
      />
      <ReportSection
        title="Activities"
        items={report.activities}
        empty="No activities were carried out this period."
      />
      <ReportSection
        title="Work completed"
        items={report.completed}
        empty="Nothing was completed in this period."
      />
      <ReportSection
        title="Outstanding projects"
        items={report.outstanding}
        empty="No projects are outstanding."
      />
      <ReportSection
        title="Challenges"
        items={report.challenges}
        empty="No challenges were raised this period."
      />
      <ReportSection
        title="Support required"
        items={report.supportRequired}
        empty="No support was requested this period."
      />

      <section className="section">
        <SectionHead title="Approval record" />
        <div className="card">
          <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            <div className="detail-item">
              <span className="detail-key">Submitted</span>
              <span className="detail-val">
                {report.submittedOn ? formatDate(report.submittedOn) : "Not submitted"}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-key">Reviewed</span>
              <span className="detail-val">
                {report.reviewedOn ? formatDate(report.reviewedOn) : "Not reviewed"}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-key">Reviewed by</span>
              <span className="detail-val">{report.reviewedBy ?? "—"}</span>
            </div>
            <div className="detail-item">
              <span className="detail-key">Status</span>
              <span className="detail-val">{report.status}</span>
            </div>
          </div>
        </div>
      </section>

      {report.status === "Draft" || report.status === "Returned" ? (
        <section className="section">
          <div className="row" style={{ gap: "var(--space-75)" }}>
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                submitDepartmentReport(report.id);
                toast.success("Summary submitted", {
                  description: "The CEO has been notified and can review it now.",
                });
              }}
            >
              <Check size={17} aria-hidden="true" />
              Submit for review
            </button>
          </div>
        </section>
      ) : null}

      {report.status === "Submitted" ? (
        <section className="section">
          <div className="row" style={{ gap: "var(--space-75)" }}>
            <button
              type="button"
              className="btn btn-secondary grow"
              onClick={() => {
                reviewDepartmentReport(report.id, "Returned");
                toast.success("Returned for revision", {
                  description: "The division lead has been asked to amend the summary.",
                });
              }}
            >
              Return for revision
            </button>
            <button
              type="button"
              className="btn btn-primary grow"
              onClick={() => {
                reviewDepartmentReport(report.id, "Reviewed");
                toast.success("Summary reviewed", {
                  description: "The division has been notified that the summary is complete.",
                });
              }}
            >
              <Check size={17} aria-hidden="true" />
              Mark reviewed
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
