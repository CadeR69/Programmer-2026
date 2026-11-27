// @ts-ignore React is provided by the Figma Make runtime
import { useEffect, useMemo, useState, type ReactNode } from "react";

type IconName =
  | "activity"
  | "arrow"
  | "bolt"
  | "bot"
  | "calendar"
  | "check"
  | "chevron"
  | "clock"
  | "command"
  | "grid"
  | "help"
  | "layers"
  | "more"
  | "plus"
  | "search"
  | "settings"
  | "sparkles"
  | "users"
  | "workflow";

const paths: Record<IconName, ReactNode> = {
  activity: (
    <>
      <path d="M3 12h4l2.5-7 5 14 2.5-7h4" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  ),
  bolt: (
    <>
      <path d="M13 2 4.5 13H11l-1 9L19.5 10H13l0-8Z" />
    </>
  ),
  bot: (
    <>
      <rect x="4" y="7" width="16" height="12" rx="3" />
      <path d="M9 12h.01M15 12h.01M9 16h6M12 7V4M10 4h4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  check: (
    <>
      <path d="m5 12 4 4L19 6" />
    </>
  ),
  chevron: (
    <>
      <path d="m9 18 6-6-6-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  command: (
    <>
      <path d="M9 6V5a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v14a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V5" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 9a2.4 2.4 0 0 1 4.6 1c0 2-2.3 2-2.3 4M12 17.5h.01" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3-9 5 9 5 9-5-9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.4 3.6L17 8l-3.6 1.4L12 13l-1.4-3.6L7 8l3.6-1.4L12 3ZM5 14l.8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8L5 14ZM19 13l.8 2.2L22 16l-2.2.8L19 19l-.8-2.2L16 16l2.2-.8L19 13Z" />
    </>
  ),
  users: (
    <>
      <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  workflow: (
    <>
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="15" width="6" height="6" rx="1" />
      <path d="M9 6h4a4 4 0 0 1 4 4v5M6 9v4a4 4 0 0 0 4 4h5" />
    </>
  ),
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

const workflows = [
  {
    name: "Customer support triage",
    description: "Classifies and routes incoming tickets",
    icon: "bot" as IconName,
    color: "violet",
    status: "Live",
    runs: "1,284",
    success: "98.7%",
    time: "42s",
    updated: "2 min ago",
  },
  {
    name: "Lead enrichment pipeline",
    description: "Researches and scores qualified leads",
    icon: "sparkles" as IconName,
    color: "cyan",
    status: "Live",
    runs: "842",
    success: "96.2%",
    time: "1m 12s",
    updated: "8 min ago",
  },
  {
    name: "Weekly insights report",
    description: "Synthesizes product and revenue signals",
    icon: "activity" as IconName,
    color: "orange",
    status: "Scheduled",
    runs: "52",
    success: "100%",
    time: "3m 08s",
    updated: "Yesterday",
  },
  {
    name: "Contract risk review",
    description: "Flags non-standard legal clauses",
    icon: "layers" as IconName,
    color: "blue",
    status: "Draft",
    runs: "18",
    success: "94.4%",
    time: "2m 34s",
    updated: "Mar 18",
  },
];

const activities = [
  {
    color: "violet",
    title: "Customer support triage",
    detail: "Run #1284 completed",
    meta: "32 tickets routed · 41s",
    time: "2m",
    dateTime: "2026-03-24T09:28:00",
  },
  {
    color: "cyan",
    title: "Lead enrichment pipeline",
    detail: "Run #842 completed",
    meta: "18 leads enriched · 1m 08s",
    time: "8m",
    dateTime: "2026-03-24T09:22:00",
  },
  {
    color: "red",
    title: "Invoice data extraction",
    detail: "Run #306 needs attention",
    meta: "2 fields unresolved",
    time: "21m",
    dateTime: "2026-03-24T09:09:00",
  },
  {
    color: "orange",
    title: "Weekly insights report",
    detail: "Schedule updated by Maya",
    meta: "Runs every Monday at 9:00",
    time: "2h",
    dateTime: "2026-03-24T07:30:00",
  },
];

export default function App() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All workflows");
  const [toast, setToast] = useState("");
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    document.title = "Arcflow — Workspace overview";
  }, []);

  const filtered = useMemo(
    () =>
      workflows.filter((workflow) => {
        const matchesQuery = workflow.name
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesFilter =
          filter === "All workflows" || workflow.status === filter;
        return matchesQuery && matchesFilter;
      }),
    [query, filter],
  );

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
          window.history.replaceState(null, "", "#main-content");
        }}
      >
        Skip to content
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-mark">
              <Icon name="sparkles" size={17} />
            </span>
            <span>
              Arc<span>flow</span>
            </span>
          </div>
          <nav className="main-nav" aria-label="Main navigation">
            <p className="nav-label">Workspace</p>
            {[
              ["Overview", "grid"],
              ["Workflows", "workflow"],
              ["AI agents", "bot"],
              ["Activity", "activity"],
            ].map(([label, icon]) => (
              <button
                key={label}
                className={activeNav === label ? "nav-item active" : "nav-item"}
                onClick={() => setActiveNav(label)}
              >
                <Icon name={icon as IconName} />
                <span>{label}</span>
                {label === "Activity" && <b>3</b>}
              </button>
            ))}
            <p className="nav-label second">Manage</p>
            {[
              ["Integrations", "layers"],
              ["Team members", "users"],
              ["Settings", "settings"],
            ].map(([label, icon]) => (
              <button
                key={label}
                className={activeNav === label ? "nav-item active" : "nav-item"}
                onClick={() => setActiveNav(label)}
              >
                <Icon name={icon as IconName} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="usage">
              <div className="usage-top">
                <span>Monthly usage</span>
                <strong>68%</strong>
              </div>
              <div className="usage-track">
                <i />
              </div>
              <p>6,821 of 10,000 credits</p>
              <button onClick={() => notify("Upgrade options opened")}>
                Manage plan <Icon name="arrow" size={14} />
              </button>
            </div>
            <div className="profile">
              <span className="avatar">MT</span>
              <span>
                <strong>Maya Thompson</strong>
                <small>Acme Labs</small>
              </span>
              <button aria-label="Profile options">
                <Icon name="more" />
              </button>
            </div>
          </div>
        </aside>

        <main id="main-content" tabIndex={-1}>
          <header className="topbar">
            <button
              className="mobile-brand"
              onClick={() => setActiveNav("Overview")}
            >
              <span className="brand-mark">
                <Icon name="sparkles" size={16} />
              </span>
              Arcflow
            </button>
            <button
              className="command-search"
              onClick={() => setCommandOpen(true)}
            >
              <Icon name="search" size={17} />
              <span>Search workflows, agents, or runs...</span>
              <kbd>⌘ K</kbd>
            </button>
            <div className="top-actions">
              <button className="icon-button" aria-label="Help">
                <Icon name="help" />
              </button>
              <button className="status-button">
                <i /> All systems operational
              </button>
              <button
                className="primary-button"
                onClick={() => notify("New workflow draft created")}
              >
                <Icon name="plus" size={16} />
                New workflow
              </button>
            </div>
          </header>

          <section className="welcome-row" aria-labelledby="welcome-title">
            <div>
              <p className="eyebrow">
                <span>Control center</span> · Monday, March 24
              </p>
              <h1 id="welcome-title" tabIndex={-1}>
                Good morning, Maya.
              </h1>
              <p className="subtitle">
                Your AI workforce is running smoothly. Here’s what’s happening
                today.
              </p>
            </div>
            <button
              className="secondary-button"
              onClick={() => notify("Report downloaded")}
            >
              <Icon name="calendar" size={16} /> Last 7 days{" "}
              <Icon name="chevron" size={14} />
            </button>
          </section>

          <section className="stats-grid" aria-label="Workspace statistics">
            <Stat
              label="Total runs"
              value="2,196"
              delta="+12.5%"
              note="vs. previous period"
              icon="bolt"
              color="violet"
            />
            <Stat
              label="Success rate"
              value="97.8%"
              delta="+1.2%"
              note="vs. previous period"
              icon="check"
              color="green"
            />
            <Stat
              label="Time saved"
              value="184h"
              delta="+22.4%"
              note="this month"
              icon="clock"
              color="cyan"
            />
            <Stat
              label="Active workflows"
              value="12"
              delta="3 live now"
              note="of 16 total"
              icon="workflow"
              color="orange"
            />
          </section>

          <section className="workspace-grid">
            <div className="panel workflow-panel">
              <div className="panel-head">
                <div>
                  <h2>Workflows</h2>
                  <p>Monitor and manage your automations</p>
                </div>
                <button onClick={() => setActiveNav("Workflows")}>
                  View all <Icon name="arrow" size={14} />
                </button>
              </div>
              <div className="table-tools">
                <label>
                  <Icon name="search" size={15} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search workflows"
                  />
                </label>
                <select
                  aria-label="Filter workflows"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>All workflows</option>
                  <option>Live</option>
                  <option>Scheduled</option>
                  <option>Draft</option>
                </select>
              </div>
              <div className="workflow-table">
                <div className="table-header">
                  <span>Workflow</span>
                  <span>Status</span>
                  <span>Runs</span>
                  <span>Success</span>
                  <span>Avg. time</span>
                  <span />
                </div>
                {filtered.map((workflow) => (
                  <div className="table-row" key={workflow.name}>
                    <div className="workflow-name">
                      <span className={`workflow-icon ${workflow.color}`}>
                        <Icon name={workflow.icon} size={17} />
                      </span>
                      <span>
                        <strong>{workflow.name}</strong>
                        <small>{workflow.description}</small>
                      </span>
                    </div>
                    <span>
                      <b
                        className={`status-pill ${workflow.status.toLowerCase()}`}
                      >
                        <i />
                        {workflow.status}
                      </b>
                    </span>
                    <span className="metric-cell">{workflow.runs}</span>
                    <span className="metric-cell">{workflow.success}</span>
                    <span className="metric-cell">{workflow.time}</span>
                    <button
                      className="row-menu"
                      aria-label={`Options for ${workflow.name}`}
                      onClick={() => notify(`${workflow.name} options opened`)}
                    >
                      <Icon name="more" />
                    </button>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="empty-state">
                    No workflows match your search.
                  </div>
                )}
              </div>
            </div>

            <div className="panel activity-panel">
              <div className="panel-head">
                <div>
                  <h2>Live activity</h2>
                  <p>Latest events across your workspace</p>
                </div>
                <span className="live-indicator">
                  <i />
                  Live
                </span>
              </div>
              <div className="activity-list">
                {activities.map((item) => (
                  <div className="activity-item" key={item.title}>
                    <span className={`activity-dot ${item.color}`} />
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.detail}</p>
                      <small>{item.meta}</small>
                    </div>
                    <time dateTime={item.dateTime}>{item.time}</time>
                  </div>
                ))}
              </div>
              <button
                className="activity-link"
                onClick={() => setActiveNav("Activity")}
              >
                View activity log <Icon name="arrow" size={14} />
              </button>
            </div>
          </section>

          <section className="bottom-grid">
            <div className="panel quick-panel">
              <div className="panel-head">
                <div>
                  <h2>Quick start</h2>
                  <p>Launch a new AI-powered workflow</p>
                </div>
              </div>
              <div className="quick-cards">
                <Quick
                  icon="bot"
                  color="violet"
                  title="Support agent"
                  text="Triage and answer customer requests"
                  onClick={() => notify("Support agent template selected")}
                />
                <Quick
                  icon="sparkles"
                  color="cyan"
                  title="Research agent"
                  text="Collect and summarize information"
                  onClick={() => notify("Research agent template selected")}
                />
                <Quick
                  icon="layers"
                  color="orange"
                  title="Data processor"
                  text="Extract, transform, and route data"
                  onClick={() => notify("Data processor template selected")}
                />
              </div>
            </div>
            <div className="panel health-panel">
              <div className="panel-head">
                <div>
                  <h2>System health</h2>
                  <p>Performance over the last 24 hours</p>
                </div>
                <span className="health-score">Excellent</span>
              </div>
              <div className="health-content">
                <div className="ring">
                  <span>
                    <strong>99.9%</strong>
                    <small>Uptime</small>
                  </span>
                </div>
                <div className="health-metrics">
                  <div>
                    <span>
                      <i className="green-dot" />
                      API latency
                    </span>
                    <strong>124ms</strong>
                  </div>
                  <div>
                    <span>
                      <i className="green-dot" />
                      Queue time
                    </span>
                    <strong>0.8s</strong>
                  </div>
                  <div>
                    <span>
                      <i className="green-dot" />
                      Error rate
                    </span>
                    <strong>0.12%</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {toast && (
          <div className="toast">
            <Icon name="check" size={16} />
            {toast}
          </div>
        )}
        {commandOpen && (
          <div
            className="modal-backdrop"
            onMouseDown={() => setCommandOpen(false)}
          >
            <div
              className="command-modal"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="modal-search">
                <Icon name="search" />
                <input autoFocus placeholder="Search anything..." />
                <kbd>ESC</kbd>
              </div>
              <p>Quick actions</p>
              <button
                onClick={() => {
                  setCommandOpen(false);
                  notify("New workflow draft created");
                }}
              >
                <span>
                  <Icon name="plus" />
                  Create a new workflow
                </span>
                <Icon name="chevron" />
              </button>
              <button
                onClick={() => {
                  setCommandOpen(false);
                  setActiveNav("AI agents");
                }}
              >
                <span>
                  <Icon name="bot" />
                  Browse AI agents
                </span>
                <Icon name="chevron" />
              </button>
              <button
                onClick={() => {
                  setCommandOpen(false);
                  setActiveNav("Activity");
                }}
              >
                <span>
                  <Icon name="activity" />
                  Open activity log
                </span>
                <Icon name="chevron" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  delta,
  note,
  icon,
  color,
}: {
  label: string;
  value: string;
  delta: string;
  note: string;
  icon: IconName;
  color: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <i className={`stat-icon ${color}`}>
          <Icon name={icon} size={17} />
        </i>
      </div>
      <strong>{value}</strong>
      <p>
        <b>{delta}</b> {note}
      </p>
    </div>
  );
}

function Quick({
  icon,
  color,
  title,
  text,
  onClick,
}: {
  icon: IconName;
  color: string;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button className="quick-card" onClick={onClick}>
      <span className={`workflow-icon ${color}`}>
        <Icon name={icon} />
      </span>
      <span>
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
      <Icon name="chevron" size={16} />
    </button>
  );
}
