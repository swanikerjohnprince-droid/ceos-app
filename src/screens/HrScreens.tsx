import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CaretRight,
  Check,
  Circle,
  Clock,
  LockKey,
  UserPlus,
  X,
} from "@phosphor-icons/react";
import { useWorkspace } from "../state/WorkspaceContext";
import { departments, type Department, type EmploymentStatus } from "../data/company";
import type { Employee } from "../data/company";
import type { Candidate } from "../data/workflow";
import {
  Avatar,
  Badge,
  DetailItem,
  EmptyState,
  SearchField,
  SectionHead,
  Sheet,
  statusTone,
} from "../components/ui";
import { toast } from "sonner";

export function AddEmployee() {
  const navigate = useNavigate();
  const { addEmployee } = useWorkspace();

  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState<Department>("Newsroom");
  const [location, setLocation] = useState("Head office, Accra");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [joined, setJoined] = useState("2026-11-25");
  const [education, setEducation] = useState("");
  const [qualification, setQualification] = useState("");
  const [description, setDescription] = useState("");
  const [manager, setManager] = useState("Kwesi Mensah");
  const [status, setStatus] = useState<EmploymentStatus>("On probation");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 3) nextErrors.fullName = "Enter the full name as it appears on official records.";
    if (title.trim().length < 2) nextErrors.title = "Enter the job title.";
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = "Enter a valid work email address.";
    if (phone.trim().length < 6) nextErrors.phone = "Enter a contact number.";
    if (joined > new Date().toISOString().slice(0, 10)) nextErrors.joined = "The start date cannot be in the future.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted fields");
      return;
    }

    const initials = fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

    const employee: Employee = {
      id: `MM-EMP-${1200 + Math.floor(Math.random() * 90)}`,
      name: fullName.trim(),
      initials,
      title: title.trim(),
      department,
      location,
      status,
      email: email.trim(),
      phone: phone.trim(),
      joined,
      serviceLength: "Starting today",
      education: education.trim() || "Not recorded",
      qualification: qualification.trim() || "Not recorded",
      jobDescription: description.trim() || "To be confirmed with the line manager.",
      manager,
      recordOwner: "Kwesi Mensah",
      lastUpdated: "25 Nov 2026",
      salaryVisible: false,
      history: [
        {
          date: joined,
          type: "Joined",
          title: `Joined as ${title.trim()}`,
          detail: `Added to the ${department} register by People Operations.`,
        },
      ],
      documents: ["Contract of employment"],
    };

    addEmployee(employee);
    toast.success("Employee record created", {
      description: `${employee.name} was added to the ${department} register.`,
    });
    navigate(`/people/${employee.id}`);
  };

  const field = (
    id: string,
    label: string,
    value: string,
    onChange: (value: string) => void,
    error?: string,
    type = "text",
    hint?: string,
  ) => (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        type={type}
        value={value}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <span className="field-error" id={`${id}-error`} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );

  return (
    <div className="page">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={() => navigate("/people")}
        style={{ marginBottom: "var(--space-200)" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to directory
      </button>

      <h1 className="page-title">Add an employee</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Create a record in the group register. The employee receives an email
        to complete their profile.
      </p>

      <form onSubmit={onSubmit} noValidate style={{ marginTop: "var(--space-300)" }}>
        <div className="card">
          <h2 className="card-title">Personal details</h2>
          <div className="stack stack-200" style={{ marginTop: "var(--space-200)" }}>
            {field("fullName", "Full name", fullName, setFullName, errors.fullName)}
            {field("email", "Work email", email, setEmail, errors.email, "email")}
            {field("phone", "Phone", phone, setPhone, errors.phone, "tel")}
          </div>
        </div>

        <div className="card" style={{ marginTop: "var(--space-200)" }}>
          <h2 className="card-title">Employment</h2>
          <div className="stack stack-200" style={{ marginTop: "var(--space-200)" }}>
            {field("title", "Job title", title, setTitle, errors.title)}

            <div className="field">
              <label className="field-label" htmlFor="department">
                Department
              </label>
              <select
                id="department"
                className="input select"
                value={department}
                onChange={(event) => setDepartment(event.target.value as Department)}
              >
                {departments.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="location">
                Location
              </label>
              <select
                id="location"
                className="input select"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              >
                {[
                  "Head office, Accra",
                  "Newsroom studio, Accra",
                  "Radio house, Accra",
                  "Television studios, Accra",
                  "Kumasi bureau",
                  "Takoradi bureau",
                  "Cape Coast bureau",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                className="input select"
                value={status}
                onChange={(event) => setStatus(event.target.value as EmploymentStatus)}
              >
                {(["Active", "On probation", "On leave"] as EmploymentStatus[]).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            {field("joined", "Start date", joined, setJoined, errors.joined, "date")}
            {field("manager", "Reports to", manager, setManager)}
          </div>
        </div>

        <div className="card" style={{ marginTop: "var(--space-200)" }}>
          <h2 className="card-title">Qualifications</h2>
          <div className="stack stack-200" style={{ marginTop: "var(--space-200)" }}>
            {field("education", "Education", education, setEducation)}
            {field("qualification", "Professional qualification", qualification, setQualification)}
            <div className="field">
              <label className="field-label" htmlFor="description">
                Job description
              </label>
              <textarea
                id="description"
                className="input"
                value={description}
                placeholder="Summarise the role and its main responsibilities."
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="row" style={{ gap: "var(--space-75)", marginTop: "var(--space-300)" }}>
          <button
            type="button"
            className="btn btn-secondary grow"
            onClick={() => navigate("/people")}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary grow">
            <UserPlus size={17} aria-hidden="true" />
            Create record
          </button>
        </div>
      </form>
    </div>
  );
}

export function Records() {
  const { employees } = useWorkspace();
  const navigate = useNavigate();

  const flagged = employees.filter(
    (employee) => employee.status === "On probation" || employee.lastUpdated.startsWith("2026"),
  );

  return (
    <div className="page">
      <div className="row-between" style={{ alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">Records</h1>
          <p className="body-sm ink-3" style={{ marginTop: 4 }}>
            Records that need attention from People Operations
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate("/people/new")}
        >
          <UserPlus size={16} aria-hidden="true" />
          Add
        </button>
      </div>

      <section className="section">
        <SectionHead title="Probation reviews due" />
        <div className="card-list">
          {flagged.length === 0 ? (
            <EmptyState
              title="No reviews due"
              detail="Every probation review has been completed."
            />
          ) : (
            flagged.map((employee) => (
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
                    {employee.title} · updated {employee.lastUpdated}
                  </span>
                </span>
                <Badge tone={statusTone(employee.status)} dot>
                  {employee.status}
                </Badge>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="section">
        <SectionHead title="Record checks" />
        <div className="card">
          <div className="check-list">
            {[
              "Qualification recorded incorrectly on one file",
              "Three probation reviews fall due in December",
              "Two salary recommendations remain outstanding",
              "One records correction is waiting on a manager",
            ].map((item) => (
              <div className="check-item" key={item}>
                <X size={15} style={{ color: "var(--warning)" }} aria-hidden="true" />
                <span className="grow">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function Recruitment() {
  const { candidates, advanceCandidate, toggleOnboardingTask } = useWorkspace();
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(null);

  const stages: Candidate["stage"][] = ["Applied", "Screening", "Interview", "Offer", "Hired"];

  const open = candidates.find((candidate) => candidate.id === openId);

  const advance = (id: string, name: string, from: Candidate["stage"]) => {
    advanceCandidate(id);
    toast.success(`${name} moved forward`, {
      description: `Moved from ${from.toLowerCase()} to the next stage.`,
    });
  };

  return (
    <div className="page">
      <h1 className="page-title">Recruitment</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        14 open roles across four divisions
      </p>

      <section className="section">
        <div className="pipeline">
          {stages.slice(0, 4).map((stage) => {
            const inStage = candidates.filter((candidate) => candidate.stage === stage);
            return (
              <div className="pipeline-stage" key={stage}>
                <div className="pipeline-stage-head">
                  <span>{stage}</span>
                  <span className="caption">{inStage.length}</span>
                </div>
                {inStage.length === 0 ? (
                  <p className="caption" style={{ padding: "var(--space-200)" }}>
                    No candidates at this stage.
                  </p>
                ) : (
                  inStage.map((candidate) => (
                    <button
                      key={candidate.id}
                      type="button"
                      className="pipeline-candidate"
                      onClick={() => setOpenId(candidate.id)}
                    >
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
                          {candidate.role} · {candidate.department}
                        </span>
                      </span>
                      <CaretRight size={16} className="ink-4" aria-hidden="true" />
                    </button>
                  ))
                )}
              </div>
            );
          })}
        </div>
        <p className="caption" style={{ marginTop: "var(--space-100)" }}>
          Tap a candidate to open their record.
        </p>
      </section>

      <section className="section">
        <SectionHead title="Open roles" />
        <div className="card-list">
          {[
            { role: "Audience Analyst", department: "Digital media", candidates: 3 },
            { role: "Sport Producer", department: "Television", candidates: 4 },
            { role: "Radio Presenter", department: "Radio", candidates: 2 },
            { role: "Correspondent", department: "Newsroom", candidates: 5 },
          ].map((item) => (
            <button
              key={item.role}
              type="button"
              className="row-item"
              onClick={() => navigate("/recruitment")}
            >
              <span className="grow">
                <span className="row-title" style={{ display: "block" }}>
                  {item.role}
                </span>
                <span className="row-sub" style={{ display: "block" }}>
                  {item.department}
                </span>
              </span>
              <Badge tone="blue">{item.candidates} candidates</Badge>
            </button>
          ))}
        </div>
      </section>

      <Sheet
        open={Boolean(open)}
        title={open ? open.name : "Candidate"}
        onClose={() => setOpenId(null)}
      >
        {open ? (
          <div className="stack stack-200">
            <div className="row-between">
              <Badge tone="blue">{open.stage}</Badge>
              <span className="caption">{open.id}</span>
            </div>

            <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              <DetailItem label="Role" value={open.role} />
              <DetailItem label="Department" value={open.department} />
              <DetailItem label="Applied" value={open.applied} />
              <DetailItem label="Source" value={open.source} />
            </div>

            <div className="muted-panel">
              <p className="detail-key" style={{ marginBottom: 4 }}>
                Candidate note
              </p>
              <p className="body-sm ink-2">{open.note}</p>
            </div>

            <div>
              <p className="detail-key" style={{ marginBottom: "var(--space-75)" }}>
                Interview
              </p>
              {open.interview ? (
                <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
                  <DetailItem label="Date" value={open.interview.date} />
                  <DetailItem label="Time" value={open.interview.time} />
                  <DetailItem
                    label="Panel"
                    value={open.interview.panel.join(", ")}
                  />
                  <DetailItem label="Outcome" value={open.interview.outcome ?? "Pending"} />
                </div>
              ) : (
                <p className="body-sm ink-3">No interview has been scheduled yet.</p>
              )}
            </div>

            <div>
              <p className="detail-key" style={{ marginBottom: "var(--space-75)" }}>
                Offer and appointment
              </p>
              {open.offer ? (
                <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
                  <DetailItem label="Offer status" value={open.offer.status} />
                  <DetailItem label="Issued" value={open.offer.issuedOn ?? "—"} />
                  <DetailItem label="Expires" value={open.offer.expiresOn ?? "—"} />
                  <DetailItem
                    label="Appointment"
                    value={open.offer.appointmentDate ?? "—"}
                  />
                  <DetailItem
                    label="Appointment status"
                    value={open.offer.appointmentStatus ?? "—"}
                  />
                  <DetailItem
                    label="Probation ends"
                    value={open.probationEnd ?? "Not set"}
                  />
                </div>
              ) : (
                <p className="body-sm ink-3">No offer has been raised yet.</p>
              )}
            </div>

            <div>
              <p className="detail-key" style={{ marginBottom: "var(--space-75)" }}>
                Onboarding checklist
              </p>
              <div className="check-list">
                {open.onboarding.map((item, index) => (
                  <button
                    key={item.task}
                    type="button"
                    className="check-item"
                    onClick={() => toggleOnboardingTask(open.id, index)}
                    style={{
                      background: "none",
                      border: 0,
                      padding: 0,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    {item.done ? (
                      <Check size={16} aria-hidden="true" />
                    ) : (
                      <Circle size={16} style={{ color: "var(--ink-4)" }} aria-hidden="true" />
                    )}
                    <span
                      className="grow"
                      style={{
                        color: item.done ? "var(--ink-3)" : "var(--ink)",
                        textDecoration: item.done ? "line-through" : "none",
                      }}
                    >
                      {item.task}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {open.employmentConfirmed ? (
              <div className="notice">
                <Check size={18} aria-hidden="true" />
                <span className="grow">
                  Employment confirmed. An employee record has been created in
                  the {open.department} register.
                </span>
              </div>
            ) : (
              <div className="notice notice-warning">
                <Clock size={18} aria-hidden="true" />
                <span className="grow">
                  Employment is not confirmed yet. A candidate only becomes an
                  employee record once the checks and approvals are complete.
                </span>
              </div>
            )}

            {open.stage !== "Hired" ? (
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  advance(open.id, open.name, open.stage);
                  setOpenId(null);
                }}
              >
                Move to {stages[Math.min(stages.indexOf(open.stage) + 1, stages.length - 1)]}
              </button>
            ) : null}
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}

export function Archive() {
  const { archive } = useWorkspace();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const needle = query.trim().toLowerCase();
  const shown = archive.filter(
    (record) =>
      needle === "" ||
      record.employee.toLowerCase().includes(needle) ||
      record.department.toLowerCase().includes(needle) ||
      record.lastRole.toLowerCase().includes(needle),
  );

  const open = archive.find((record) => record.id === openId);

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="page">
      <h1 className="page-title">Archive</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Records of former employees, retained under the data policy
      </p>

      <section className="section">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search former employees"
          label="Search the archive"
        />
      </section>

      <section className="section">
        <SectionHead title="Former employees" />
        {shown.length === 0 ? (
          <EmptyState
            title="No records found"
            detail="Try a different name, role or department."
          />
        ) : (
          <div className="card-list">
            {shown.map((record) => (
              <button
                key={record.id}
                type="button"
                className="row-item"
                onClick={() => setOpenId(record.id)}
              >
                <Avatar initials={record.initials} name={record.employee} size="sm" />
                <span className="grow">
                  <span className="row-title truncate" style={{ display: "block" }}>
                    {record.employee}
                  </span>
                  <span className="row-sub truncate" style={{ display: "block" }}>
                    {record.lastRole} · {record.department}
                  </span>
                  <span className="row-sub truncate" style={{ display: "block" }}>
                    Left {formatDate(record.left)}
                  </span>
                </span>
                <Badge tone="neutral">Former</Badge>
                <CaretRight size={16} className="ink-4" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <SectionHead title="Retention and deletion" />
        <div className="card">
          <p className="body-sm ink-2">
            {archive[0]?.retentionPolicy ??
              "Records are retained for seven years from the exit date, then reviewed by the legal officer."}
          </p>
          <div className="table-wrap" style={{ marginTop: "var(--space-200)" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Former employee</th>
                  <th scope="col">Exit date</th>
                  <th scope="col">Retained until</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {archive.map((record) => (
                  <tr key={record.id}>
                    <td>{record.employee}</td>
                    <td>{formatDate(record.left)}</td>
                    <td>{formatDate(record.retainedUntil)}</td>
                    <td>
                      <Badge tone={record.eligibleForDeletion ? "warning" : "neutral"}>
                        {record.eligibleForDeletion ? "Review due" : "Retained"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="notice" style={{ marginTop: "var(--space-200)" }}>
            <Avatar initials="EA" name="Esther Abla Adjaye" size="sm" />
            <span className="grow">
              Archive access is limited to People Operations and the legal
              officer. Every retrieval is logged.
            </span>
          </div>
        </div>
      </section>

      <Sheet
        open={Boolean(open)}
        title={open ? open.employee : "Former employee"}
        onClose={() => setOpenId(null)}
      >
        {open ? (
          <div className="stack stack-200">
            <div className="row-between">
              <Badge tone="neutral">Former employee</Badge>
              <span className="caption">{open.id}</span>
            </div>

            <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              <DetailItem label="Final role" value={open.lastRole} />
              <DetailItem label="Department" value={open.department} />
              <DetailItem label="Exit date" value={formatDate(open.left)} />
              <DetailItem
                label="Retained until"
                value={formatDate(open.retainedUntil)}
              />
            </div>

            <div className="notice notice-restricted">
              <LockKey size={18} aria-hidden="true" />
              <span className="grow">
                The reason for leaving and the exit interview are restricted.
                This access is recorded in the audit log.
              </span>
            </div>

            <div className="muted-panel">
              <p className="detail-key" style={{ marginBottom: 4 }}>
                Exit documents
              </p>
              <div className="check-list">
                {open.documents.map((document) => (
                  <div className="check-item" key={document}>
                    <Check size={16} aria-hidden="true" />
                    <span className="grow">{document}</span>
                  </div>
                ))}
              </div>
            </div>

            {open.exitInterview ? (
              <div className="muted-panel">
                <p className="detail-key" style={{ marginBottom: 4 }}>
                  Exit interview
                </p>
                <p className="caption">
                  Conducted by {open.exitInterview.conductedBy} on{" "}
                  {formatDate(open.exitInterview.date)}
                </p>
                <p className="body-sm ink-2" style={{ marginTop: "var(--space-75)" }}>
                  {open.exitInterview.summary}
                </p>
              </div>
            ) : null}

            <div className="muted-panel">
              <p className="detail-key" style={{ marginBottom: 4 }}>
                Retention schedule
              </p>
              <p className="body-sm ink-2">{open.retentionPolicy}</p>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
