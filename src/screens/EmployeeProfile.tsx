import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Buildings,
  Envelope,
  Phone,
  MapPin,
  CalendarBlank,
  GraduationCap,
  FileText,
  Clock,
  PencilSimple,
  LockKey,
} from "@phosphor-icons/react";
import { useWorkspace } from "../state/WorkspaceContext";
import { useSession } from "../state/SessionContext";
import { Avatar, Badge, DetailItem, statusTone } from "../components/ui";
import { Sheet } from "../components/ui";

export function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, updateEmployee } = useWorkspace();
  const { account, salaryAccess } = useSession();
  const [editOpen, setEditOpen] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");

  const employee = employees.find((item) => item.id === id);

  if (!employee) {
    return (
      <div className="page">
        <div className="empty">
          <span className="empty-mark" aria-hidden="true">
            <FileText size={24} />
          </span>
          <div>
            <p className="card-title">Record not found</p>
            <p className="caption">This employee record does not exist.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate("/people")}
          >
            Back to directory
          </button>
        </div>
      </div>
    );
  }

  const canSeeSalary =
    account?.role === "hr" && (salaryAccess || employee.salaryVisible);

  return (
    <div className="page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate(-1)}
        style={{ marginBottom: "var(--space-200)" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back
      </button>

      <div className="row" style={{ gap: "var(--space-200)", alignItems: "flex-start" }}>
        <Avatar initials={employee.initials} name={employee.name} size="xl" />
        <div className="grow">
          <h1 className="page-title">{employee.name}</h1>
          <p className="body-sm ink-3" style={{ marginTop: 4 }}>
            {employee.title}
          </p>
          <div className="row" style={{ gap: "var(--space-75)", marginTop: "var(--space-100)" }}>
            <Badge tone={statusTone(employee.status)} dot>
              {employee.status}
            </Badge>
            <span className="caption">{employee.id}</span>
          </div>
        </div>
      </div>

      <div className="row" style={{ gap: "var(--space-75)", marginTop: "var(--space-200)" }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setPhoneDraft(employee.phone);
            setEditOpen(true);
          }}
        >
          <PencilSimple size={15} aria-hidden="true" />
          Edit record
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => navigate(`/people/${employee.id}/history`)}
        >
          <Clock size={15} aria-hidden="true" />
          Employment history
        </button>
      </div>

      <section className="section">
        <div className="card">
          <h2 className="card-title">Contact</h2>
          <div
            className="detail-grid"
            style={{ gridTemplateColumns: "repeat(2, 1fr)", marginTop: "var(--space-200)" }}
          >
            <DetailItem
              label="Work email"
              value={
                <span className="row" style={{ gap: 6 }}>
                  <Envelope size={14} className="ink-4" aria-hidden="true" />
                  {employee.email}
                </span>
              }
            />
            <DetailItem
              label="Phone"
              value={
                <span className="row" style={{ gap: 6 }}>
                  <Phone size={14} className="ink-4" aria-hidden="true" />
                  {employee.phone}
                </span>
              }
            />
            <DetailItem
              label="Location"
              value={
                <span className="row" style={{ gap: 6 }}>
                  <MapPin size={14} className="ink-4" aria-hidden="true" />
                  {employee.location}
                </span>
              }
            />
            <DetailItem
              label="Department"
              value={
                <span className="row" style={{ gap: 6 }}>
                  <Buildings size={14} className="ink-4" aria-hidden="true" />
                  {employee.department}
                </span>
              }
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <h2 className="card-title">Employment</h2>
          <div
            className="detail-grid"
            style={{ gridTemplateColumns: "repeat(2, 1fr)", marginTop: "var(--space-200)" }}
          >
            <DetailItem
              label="Date joined"
              value={
                <span className="row" style={{ gap: 6 }}>
                  <CalendarBlank size={14} className="ink-4" aria-hidden="true" />
                  {new Date(employee.joined).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              }
            />
            <DetailItem label="Service length" value={employee.serviceLength} />
            <DetailItem label="Manager" value={employee.manager} />
            <DetailItem label="Record owner" value={employee.recordOwner} />
          </div>

          <hr className="rule" style={{ margin: "var(--space-200) 0" }} />

          <div className="detail-grid">
            <DetailItem
              label="Education"
              value={
                <span className="row" style={{ gap: 6 }}>
                  <GraduationCap size={14} className="ink-4" aria-hidden="true" />
                  {employee.education}
                </span>
              }
            />
            <DetailItem label="Qualification" value={employee.qualification} />
            <DetailItem label="Job description" value={employee.jobDescription} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <div className="row-between">
            <h2 className="card-title">Salary record</h2>
            <Badge tone={canSeeSalary ? "good" : "restricted"}>
              {canSeeSalary ? "Visible" : "Restricted"}
            </Badge>
          </div>

          {canSeeSalary && employee.salary ? (
            <div style={{ marginTop: "var(--space-200)" }}>
              <DetailItem
                label="Base salary"
                value={`GH₵ ${employee.salary.base.toLocaleString("en-GB")} per month`}
              />
              <div
                className="detail-grid"
                style={{
                  gridTemplateColumns: "repeat(2, 1fr)",
                  marginTop: "var(--space-200)",
                }}
              >
                {employee.salary.allowances.map((allowance) => (
                  <DetailItem
                    key={allowance.label}
                    label={allowance.label}
                    value={`GH₵ ${allowance.amount.toLocaleString("en-GB")}`}
                  />
                ))}
              </div>
              <hr className="rule" style={{ margin: "var(--space-200) 0" }} />
              <p className="eyebrow">Approval trail</p>
              <div className="timeline" style={{ marginTop: "var(--space-100)" }}>
                {employee.salary.approvals.map((approval) => (
                  <div className="timeline-item" key={approval.on}>
                    <span className="timeline-dot muted">
                      <Clock size={13} aria-hidden="true" />
                    </span>
                    <div className="timeline-body">
                      <p className="row-title">{approval.by}</p>
                      <p className="row-sub">{approval.note}</p>
                      <p className="caption" style={{ marginTop: 2 }}>
                        {approval.on}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="muted-panel" style={{ marginTop: "var(--space-200)" }}>
              <div className="row" style={{ gap: "var(--space-100)", alignItems: "flex-start" }}>
                <LockKey size={18} style={{ color: "var(--restricted)" }} aria-hidden="true" />
                <p className="body-sm ink-2 grow">
                  Salary details are restricted. Every view is written to the
                  audit trail.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="card">
          <h2 className="card-title">Documents</h2>
          <div className="card-list" style={{ marginTop: "var(--space-200)", borderRadius: "var(--radius-md)" }}>
            {employee.documents.map((document) => (
              <div className="row-item" key={document}>
                <FileText size={18} className="ink-3" aria-hidden="true" />
                <span className="grow body-sm">{document}</span>
              </div>
            ))}
          </div>
          <p className="caption" style={{ marginTop: "var(--space-100)" }}>
            Last updated {employee.lastUpdated}
          </p>
        </div>
      </section>

      <Sheet open={editOpen} title="Edit record" onClose={() => setEditOpen(false)}>
        <div className="stack stack-200">
          <div className="field">
            <label className="field-label" htmlFor="edit-phone">
              Phone
            </label>
            <input
              id="edit-phone"
              className="input"
              value={phoneDraft}
              onChange={(event) => setPhoneDraft(event.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="edit-title">
              Job title
            </label>
            <input
              id="edit-title"
              className="input"
              defaultValue={employee.title}
              onChange={(event) =>
                updateEmployee(employee.id, { title: event.target.value })
              }
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="edit-manager">
              Manager
            </label>
            <input
              id="edit-manager"
              className="input"
              defaultValue={employee.manager}
              onChange={(event) =>
                updateEmployee(employee.id, { manager: event.target.value })
              }
            />
          </div>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              updateEmployee(employee.id, { phone: phoneDraft });
              setEditOpen(false);
            }}
          >
            Save changes
          </button>
        </div>
      </Sheet>
    </div>
  );
}

export function EmploymentHistory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees } = useWorkspace();
  const employee = employees.find((item) => item.id === id);

  if (!employee) {
    return (
      <div className="page">
        <div className="empty">
          <p className="card-title">Record not found</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate("/people")}
          >
            Back to directory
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
        onClick={() => navigate(`/people/${employee.id}`)}
        style={{ marginBottom: "var(--space-200)" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to record
      </button>

      <h1 className="page-title">Employment history</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        {employee.name} · {employee.title}
      </p>

      <section className="section">
        <div className="card">
          <div className="timeline">
            {employee.history.map((event, index) => (
              <div className="timeline-item" key={`${event.date}-${index}`}>
                <span className="timeline-dot">
                  <Clock size={13} aria-hidden="true" />
                </span>
                <div className="timeline-body">
                  <div className="row-between">
                    <span className="row-title">{event.title}</span>
                    <Badge tone={event.type === "Exit" ? "critical" : "neutral"}>
                      {event.type}
                    </Badge>
                  </div>
                  <p className="body-sm ink-3" style={{ marginTop: 4 }}>
                    {event.detail}
                  </p>
                  <p className="caption" style={{ marginTop: 4 }}>
                    {new Date(event.date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    {event.by ? ` · ${event.by}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
