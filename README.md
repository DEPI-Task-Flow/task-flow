# TaskFlow — Project & Task Management System

> **DEPI Graduation Project** · Digital Egypt Pioneers Initiative (Full Stack .NET Track) · October – December 2026

**Stack:** `.NET 10.0` · `ASP.NET Core MVC` · `Entity Framework Core 10` · `Microsoft SQL Server` · `Bootstrap 5` · `Vanilla JS & SVG`

**TaskFlow** is a self-contained, multi-workspace project and task management web application built with **ASP.NET Core MVC (.NET 10)**, **Entity Framework Core**, and **Microsoft SQL Server**. It brings together isolated multi-workspace organization, four-tier server-enforced Role-Based Access Control (RBAC), an interactive HTML5 drag-and-drop Kanban board, a custom interactive Gantt timeline, a pure SVG analytics dashboard, and an in-app notification center — all with **zero paid third-party charting or drag-and-drop libraries**.

---

## Table of Contents

- [Overview & Problem Statement](#overview--problem-statement)
- [Key Features](#key-features)
- [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
- [System Architecture & Design Patterns](#system-architecture--design-patterns)
- [Database Design & ERD](#database-design--erd)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [Project Documentation Suite](#project-documentation-suite)
- [Delivery Milestones & Quality Assurance](#delivery-milestones--quality-assurance)
- [Post-MVP Roadmap](#post-mvp-roadmap)
- [Project Team](#project-team)

---

## Overview & Problem Statement

Small engineering teams, student cohorts, and growing organizations often face an awkward trade-off when coordinating deliverables:
- **Spreadsheets & simple lists** break down quickly with version conflicts, poor visibility, and no access governance.
- **Enterprise suites (Jira, Asana)** impose recurring per-seat licensing costs, complex setup overhead, and paywalled timeline or reporting features.
- **Lightweight Kanban apps** typically lack built-in Gantt scheduling, workload analytics, and structured workspace-level role governance without paid add-ons.

**TaskFlow** bridges this gap with a unified, self-hostable .NET MVC platform backed by a normalized **21-entity SQL Server relational schema** (+ 6 ASP.NET Core Identity security tables), giving teams Kanban tracking, Gantt scheduling, and SVG analytics over a single source of truth.

---

## Key Features

### Authentication & Multi-Workspace Isolation
- Secure registration, sign-in, and sign-out via **ASP.NET Core Identity** with salted password hashing and HTTP-only authentication cookies (`FallbackPolicy` enforces authentication globally).
- Multi-workspace creation, editing, deletion, and seamless switching to isolate projects, teams, and permissions by organization or department.

### Team Directory & 4-Role Workspace RBAC
- Server-side role enforcement across all controllers for **Owner**, **Admin**, **Member**, and **Viewer**.
- Email-based workspace invitations with pending approval and inline Accept / Decline workflows (approve, resend, or revoke pending invites).
- Functional sub-team creation, member-to-team assignment, workspace member KPIs (total, active, pending, role distribution), and search/filter controls.

### Project Directory & Auto-Provisioned Kanban Boards
- Create, edit, archive, and delete projects with unique `KeyPrefix` identifiers, descriptions, statuses, and optional start/end dates.
- Automatic initialization of a default **Kanban Board** with four ordered workflow columns (`To Do`, `In Progress`, `In Review`, `Done`) for every new project.
- Search, status filtering, and sorting across the Workspace Directory with direct links to Board, Gantt, and Analytics views.

### Interactive Kanban Board & Rich Task Details
- **Native HTML5 drag-and-drop** (`kanban.js`) moving cards across workflow columns with immediate SQL Server persistence (`BoardColumnId`, `Status`, `PositionOrder`).
- Board-level search, priority filtering, assignee filtering, column sorting, and an **"Only My Tasks"** toggle.
- Comprehensive **Task Details** workspace (`task-details.js`) featuring inline description editing, priority levels (`Low`, `Medium`, `High`, `Critical`), start/due dates, estimated hours, multiple assignees, project-scoped colored labels, checklist subtasks with live completion percentage, and threaded task comments with `@mention` support.

### Custom Interactive Gantt Timeline
- Zero-dependency custom JavaScript Gantt engine (`gantt.js`) with a collapsible Work Breakdown Structure (WBS) panel and fullscreen mode.
- Switchable **Day / Week / Month / Quarter** zoom scales, date-range navigation, and assignee filtering.
- Interactive **drag and resize rescheduling** persisted directly to SQL Server, automatic phase milestone recalculation, and **Critical Path** highlighting.

### Pure SVG Project Analytics Dashboard
- Live SQL Server aggregations rendered with custom vanilla JavaScript and pure SVG (`analytics.js`) — no external charting libraries.
- KPI summary cards (total tasks, completion rate, overdue tasks, allocated hours), an interactive **SVG status distribution donut chart**, stacked per-member **workload balance bars**, and a switchable **Daily / Weekly / Cumulative** delivery velocity bar chart.

### In-App Notification Center
- Topbar bell with live unread badge counter and dedicated Notification Center (`notifications.js`).
- Grouped notification feed with **All / Unread** tabs, type filtering, compact density mode, single/group/bulk mark-as-read toggles, and inline **Accept / Decline** actions for pending workspace invitations.

---

## Role-Based Access Control (RBAC)

Every write and read operation is validated server-side against the authenticated user's `WorkspaceMember` record in the active workspace rather than relying on UI hiding alone.

| Capability | Owner | Admin | Member | Viewer |
| :--- | :---: | :---: | :---: | :---: |
| Delete workspace & change task priority | ✅ | ❌ | ❌ | ❌ |
| Edit workspace, manage teams, roles & non-owner members | ✅ | ✅ | ❌ | ❌ |
| Create, edit, archive & delete projects | ✅ | ✅ | ❌ | ❌ |
| Move Kanban cards (status), edit descriptions, assignees, labels & Gantt rescheduling* | ✅ | ✅ | ❌ | ❌ |
| Create/edit/delete tasks, manage subtasks, update due dates & estimated hours | ✅ | ✅ | ✅ | ❌ |
| Post task comments with `@mentions` (moderate/delete others' comments: Owner/Admin) | ✅ | ✅ | ✅ | ✅ |
| View workspace directory, Kanban board, task details, Gantt chart & Analytics | ✅ | ✅ | ✅ | ✅ |

*\*Project creators may also drag/resize tasks on the Gantt chart; all authenticated users can create their own new workspaces as `Owner`.*

---

## System Architecture & Design Patterns

TaskFlow uses a clean **3-Project Layered ASP.NET Core MVC Architecture** with strict Separation of Concerns. Controllers interact exclusively with `IUnitOfWork` and strongly typed ViewModels — never executing raw SQL or manipulating `ApplicationDbContext` directly.

```mermaid
flowchart LR
    UI["Browser UI\nRazor Views · Bootstrap 5\nCustom Vanilla JS & SVG"]
    WEB["Taskflow_Web\n10 MVC Controllers\nIdentity Cookie Auth & RBAC"]
    DAL["Taskflow_DataAccess\nIUnitOfWork · IRepository<T>\nApplicationDbContext · 20 FluentConfigs"]
    DB[("Microsoft SQL Server\n21 Domain Tables\n+ 6 ASP.NET Identity Tables")]
    MOD["Taskflow_Model\n21 EF Core POCO Entities\n& Strongly Typed ViewModels"]

    UI <-->|HTTP / JSON & Anti-Forgery| WEB
    WEB -->|Dependency Injection| DAL
    DAL <-->|EF Core Migrations & LINQ| DB
    WEB -.->|ViewModels & Entities| MOD
    DAL -.->|Entity Mappings| MOD
```

### Task Workflow Lifecycle

```mermaid
stateDiagram-v2
    [*] --> ToDo : Create Task
    ToDo --> InProgress : Start Work
    InProgress --> InReview : Submit for QA
    InReview --> Done : Approve
    InReview --> InProgress : Request Changes
    Done --> ToDo : Reopen Task
    Done --> InProgress : Reopen Task
```

### Solution Layers

| Solution Project | Architectural Layer | Key Responsibilities |
| :--- | :--- | :--- |
| **`Taskflow_Web`** | Presentation & Application Coordination | 10 ASP.NET Core MVC Controllers, Razor Views & partial modals, ASP.NET Core Identity cookie auth, server-side RBAC guards, Bootstrap 5, modular BEM CSS, and custom vanilla JS/SVG modules. |
| **`Taskflow_Model`** | Domain Models & ViewModels | 21 EF Core POCO entities grouped under `Workspaces`, `Projects`, `Tasks`, and `Collaboration`, plus dedicated ViewModels and JSON request DTOs for every view. |
| **`Taskflow_DataAccess`** | Data Access Layer (DAL) | `ApplicationDbContext` (`IdentityDbContext<ApplicationUser>`), 20 Fluent API entity configuration classes (`FluentConfig`), EF Core migrations, Generic Repository (`IRepository<T>`), and Unit of Work (`IUnitOfWork`). |

### Applied Design Patterns
- **Model-View-Controller (MVC):** Separates HTTP routing/workflow coordination (`Controllers`), strongly typed UI contracts (`ViewModels`), and Razor templates (`Views`).
- **Generic Repository (`IRepository<T>` / `Repository<T>`):** Encapsulates reusable CRUD, LINQ predicate filtering, and eager-loading queries.
- **Unit of Work (`IUnitOfWork` / `UnitOfWork`):** Coordinates all 21 entity repositories over a single scoped `ApplicationDbContext` and commits multi-entity transactions atomically via `SaveAsync()`.
- **Dependency Injection (DI):** Registers `ApplicationDbContext`, `ASP.NET Core Identity`, and `IUnitOfWork` via ASP.NET Core's built-in IoC container in `Program.cs`.

### MVC Controllers Overview

| Controller | Responsibility |
| :--- | :--- |
| `AccountController` | Registration, cookie-based login/logout, and access-denied handling |
| `WorkspaceController` | Multi-workspace directory, workspace switching, and workspace CRUD |
| `ProjectController` | Project creation (with auto-provisioned Board + 4 Columns), editing, archiving, and deletion |
| `BoardController` | Kanban board rendering, filtering, task creation, and JSON drag-and-drop move persistence |
| `TaskController` | Task details view, inline field updates, subtasks, labels, assignees, comments, and deletion |
| `GanttController` | Gantt timeline serialization, scheduled task creation, and JSON drag/resize rescheduling |
| `AnalyticsController` | Live SQL Server KPIs, status distribution, member workload, and delivery velocity metrics |
| `TeamController` | Workspace member directory, email invitations, role management, team creation, and team assignment |
| `NotificationController` | Notification feed, filtering, read/unread management, and workspace invitation Accept/Decline actions |
| `HomeController` | Default fallback views and error handling |

---

## Database Design & ERD

TaskFlow's SQL Server database consists of **21 domain tables** alongside **6 standard ASP.NET Core Identity tables** (`AspNetRoles`, `AspNetRoleClaims`, `AspNetUserClaims`, `AspNetUserLogins`, `AspNetUserRoles`, `AspNetUserTokens`).

![TaskFlow Relational Schema ERD](./Taskflow%20project%20documentation/ERD/taskflow_relational_schema_tables_draw_io.drawio.png)

> Editable diagram sources: [Conceptual ERD (.drawio)](./Taskflow%20project%20documentation/ERD/taskflow_conceptual_erd_draw_io.drawio) · [Relational Schema (.drawio)](./Taskflow%20project%20documentation/ERD/taskflow_relational_schema_tables_draw_io.drawio)

### Domain Entity Breakdown (21 Entities)

| Domain Folder | Active MVP Entities (15) | Pre-Provisioned Extensible Entities (6)* |
| :--- | :--- | :--- |
| `Models/Workspaces` | `ApplicationUser` (`AspNetUsers`), `Workspace`, `WorkspaceMember`, `Team`, `TeamMember` | — |
| `Models/Projects` | `Project`, `Board`, `BoardColumn`, `Label` | `Swimlane`, `AutomationRule` |
| `Models/Tasks` | `TaskItem`, `TaskAssignment`, `Subtask`, `TaskLabel` | `TaskDependency`, `TimeLog` |
| `Models/Collaboration` | `TaskComment`, `Notification` | `TaskAttachment`, `ActivityLog` |

*\*Six tables are intentionally configured via Fluent API and provisioned in SQL Server migrations so post-MVP capabilities (file attachments, time logging, audit trails, task dependencies, custom swimlanes, and automation rules) can be activated without destructive schema migrations.*

### Key Relational Design Decisions
- **ASP.NET Core Identity Compatibility:** All user foreign keys match `IdentityUser.Id` (`nvarchar(450)`).
- **Namespace Collision Prevention:** The core work entity is named `TaskItem` (`TaskItems`) to avoid ambiguity with `System.Threading.Tasks.Task`.
- **Optimistic Concurrency Control:** `TaskItem.ConcurrencyToken` uses a SQL Server `rowversion` column to detect concurrent edit conflicts.
- **SQL Server Cascade Safety:** Strict parent-child hierarchies (`Workspace → Projects`, `Board → BoardColumns`, `TaskItem → Subtasks`) use `DeleteBehavior.Cascade`, while cross-cutting user and entity references use `DeleteBehavior.Restrict` to eliminate multiple cascade path errors.

---

## Technology Stack

| Category | Technologies |
| :--- | :--- |
| **Backend & Framework** | C#, .NET 10 (`net10.0`), ASP.NET Core MVC |
| **ORM & Database** | Entity Framework Core `10.0.16` (Code-First Fluent API & Migrations), Microsoft SQL Server / LocalDB |
| **Authentication & Security** | ASP.NET Core Identity, HTTP-only Cookie Authentication, Server-side RBAC, Anti-Forgery Tokens, Razor XSS Encoding |
| **Frontend & UI** | Razor Views, Bootstrap 5, Modular BEM CSS, Custom Vanilla JavaScript & Pure SVG |
| **Architecture & Patterns** | 3-Project Layered MVC, Generic Repository (`IRepository<T>`), Unit of Work (`IUnitOfWork`), Built-in DI |
| **Version Control & Docs** | Git & GitHub, Draw.io ERD Diagrams, DEPI Graduation Documentation Suite |

---

## Repository Structure

```text
task-flow/
├── Taskflow/                               # .NET 10 Solution
│   ├── Taskflow.slnx                       # Visual Studio / .NET XML Solution file
│   ├── Taskflow_Model/                     # Domain Entities & ViewModels
│   │   ├── Models/
│   │   │   ├── Workspaces/                 # ApplicationUser, Workspace, WorkspaceMember, Team, TeamMember
│   │   │   ├── Projects/                   # Project, Board, BoardColumn, Swimlane, Label, AutomationRule
│   │   │   ├── Tasks/                      # TaskItem, TaskAssignment, Subtask, TaskLabel, TaskDependency, TimeLog
│   │   │   └── Collaboration/              # TaskComment, TaskAttachment, Notification, ActivityLog
│   │   └── ViewModels/                     # Strongly typed ViewModels & JSON DTOs per feature
│   ├── Taskflow_DataAccess/                # EF Core Data Access Layer
│   │   ├── Data/ApplicationDbContext.cs    # IdentityDbContext with all 21 DbSets
│   │   ├── FluentConfig/                   # 20 IEntityTypeConfiguration<T> classes
│   │   ├── Migrations/                     # EF Core SQL Server migrations & model snapshot
│   │   └── Repository/                     # IRepository<T>, Repository<T>, IUnitOfWork, UnitOfWork
│   └── Taskflow_Web/                       # ASP.NET Core MVC Web Application
│       ├── Controllers/                    # 10 MVC Controllers
│       ├── Views/                          # Razor Views & partial modals
│       ├── wwwroot/                        # Modular BEM CSS & vanilla JS/SVG modules
│       ├── appsettings.json                # Connection strings & logging config
│       └── Program.cs                      # DI, Identity, Cookie Auth & routing pipeline
├── frontend/                               # Static HTML/CSS/JS UI prototype aligned with Razor Views
├── Taskflow project documentation/         # Official DEPI Graduation Documentation Suite
│   ├── ERD/                                # Conceptual & Relational Draw.io diagrams + PNG export
│   ├── TaskFlow Literature Review.pdf
│   ├── TaskFlow Requirements Gathering.pdf
│   ├── TaskFlow Database Design & ERD Documentation.pdf
│   ├── TaskFlow System Diagrams.pdf
│   ├── TaskFlow Project Planning & Management.pdf
│   └── TaskFlow — DEPI Full Stack .NET Roadmap Infographic.pdf
└── README.md
```

---

## Getting Started

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- **Microsoft SQL Server** or **SQL Server Express LocalDB** (`(LocalDb)\MSSQLLocalDB`)
- **EF Core CLI tools** (if running migrations via terminal):
  ```bash
  dotnet tool install --global dotnet-ef
  ```
- *(Optional)* Visual Studio 2022/2026 or VS Code with C# Dev Kit

### 1. Clone the Repository

```bash
git clone https://github.com/DEPI-Task-Flow/task-flow.git
cd task-flow
```

### 2. Configure the Database Connection

By default, [`Taskflow/Taskflow_Web/appsettings.json`](./Taskflow/Taskflow_Web/appsettings.json) targets SQL Server LocalDB:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(LocalDb)\\MSSQLLocalDB;Database=Taskflow;TrustServerCertificate=True;Trusted_Connection=True;"
  }
}
```

Update `DefaultConnection` if you are using SQL Server Express, a named SQL Server instance, or SQL authentication.

### 3. Apply EF Core Migrations

From the repository root, create the `Taskflow` database and apply all migrations (21 domain tables + 6 Identity tables):

```bash
dotnet ef database update --project Taskflow/Taskflow_DataAccess --startup-project Taskflow/Taskflow_Web
```

*(Alternatively, in Visual Studio's **Package Manager Console**, set `Taskflow_Web` as the Startup Project, select `Taskflow_DataAccess` as the Default Project, and run `Update-Database`.)*

### 4. Build and Run the Application

```bash
dotnet run --project Taskflow/Taskflow_Web
```

Open your browser and navigate to:
- **HTTPS:** `https://localhost:7001`
- **HTTP:** `http://localhost:5184`

Because TaskFlow enforces global authentication via `FallbackPolicy`, unauthenticated visitors are redirected to `/Account/Login`. Click **Register** to create your first account, create a workspace, add a project, and start exploring the Kanban Board, Gantt Chart, Analytics, Team Management, and Notification Center.

### Static Frontend Prototype *(Optional)*
The [`frontend/`](./frontend) directory contains standalone static HTML/CSS/JS prototype pages (`login.html`, `workspace.html`, `board.html`, `task-details.html`, `gantt.html`, `analytics.html`, `team.html`, `notifications.html`) aligned with the MVC Razor Views for quick UI inspection without starting SQL Server.

---

## Project Documentation Suite

All official DEPI graduation project deliverables are maintained in [`Taskflow project documentation/`](./Taskflow%20project%20documentation) and audited against the codebase:

| Document | Description |
| :--- | :--- |
| [TaskFlow — DEPI Full Stack .NET Roadmap Infographic](./Taskflow%20project%20documentation/TaskFlow%20%E2%80%94%20DEPI%20Full%20Stack%20.NET%20Roadmap%20Infographic.pdf) | One-page visual overview of the problem, solution, 3-tier architecture, tech stack, M1–M8 timeline, outcomes, and future roadmap. |
| [TaskFlow Literature Review](./Taskflow%20project%20documentation/TaskFlow%20Literature%20Review.pdf) | Domain analysis, Jira/Trello/Asana comparative study, 3-project MVC architectural evaluation, design patterns, and grading rubric. |
| [TaskFlow Requirements Gathering](./Taskflow%20project%20documentation/TaskFlow%20Requirements%20Gathering.pdf) | Stakeholder RBAC analysis, 14 user stories (`US-01`–`US-14`), 6 detailed use cases, 20 functional requirements (`FR-01`–`FR-20`), and 6 NFRs (`NFR-01`–`NFR-06`). |
| [TaskFlow Database Design & ERD Documentation](./Taskflow%20project%20documentation/TaskFlow%20Database%20Design%20&%20ERD%20Documentation.pdf) | Complete 21-entity conceptual analysis, cardinality/delete-behavior rules, SQL Server physical schema mirroring `ApplicationDbContextModelSnapshot.cs`, and design justifications. |
| [TaskFlow System Diagrams](./Taskflow%20project%20documentation/TaskFlow%20System%20Diagrams.pdf) | Level 0 & Level 1 DFDs, 4 implemented MVC sequence diagrams, activity workflows, TaskItem state diagram, and domain class model. |
| [TaskFlow Project Planning & Management](./Taskflow%20project%20documentation/TaskFlow%20Project%20Planning%20&%20Management.pdf) | Executive scope, delivery strategy, M1–M8 schedule, team RACI matrix, risk register, QA KPIs, and 8 core acceptance test scenarios (`AT-01`–`AT-08`). |
| [ERD Source Files (`ERD/`)](./Taskflow%20project%20documentation/ERD) | Editable Draw.io conceptual ERD, relational schema tables diagram, and high-resolution PNG export. |

---

## Delivery Milestones & Quality Assurance

Executed over an incremental vertical-slice schedule (**4 October 2026 – 4 December 2026**):

| Milestone | Window | Key Deliverables | Status |
| :---: | :--- | :--- | :---: |
| **M1** | 4 – 18 Oct | Scope baseline, 21-entity ERD, 3-project solution skeleton, GitHub workflow, UI wireframes | ✅ Completed |
| **M2** | 19 – 25 Oct | EF Core `FluentConfig`, SQL Server migrations, Identity cookie auth, Workspace & Project CRUD | ✅ Completed |
| **M3** | 26 Oct – 1 Nov | Team & Permissions RBAC, email invitations, Kanban board UI, HTML5 drag-and-drop persistence | ✅ Completed |
| **M4** | 2 – 8 Nov | Task Details view (inline description, subtasks, labels, assignees, hours, comments & `@mentions`) | ✅ Completed |
| **M5** | 9 – 15 Nov | Custom Gantt chart (Day/Week/Month/Quarter scales, milestones, critical path, drag/resize) | ✅ Completed |
| **M6** | 16 – 22 Nov | Custom SVG Analytics dashboard (KPIs, donut, workload bars, velocity chart) & Notification Center | ✅ Completed |
| **M7** | 23 – 29 Nov | Responsive UI polish (Auth & Kanban redesign), NuGet dependency cleanup, integration testing | ✅ Completed |
| **M8** | 30 Nov – 4 Dec | Full documentation audit aligned with codebase, UAT walkthrough (`AT-01`–`AT-08`), DEPI presentation | 🔍 Final Review |

**Quality Verification:** Verified end-to-end across all 10 MVC controllers through structured functional testing, role-boundary security checks (`Owner`, `Admin`, `Member`, `Viewer`, and cross-workspace isolation), responsive viewport audits, and clean builds across all three solution projects.

---

## Post-MVP Roadmap

- **Real-Time Board Synchronization:** Add **ASP.NET Core SignalR** hubs for live multi-user Kanban updates, comments, and presence indicators.
- **Activate 6 Pre-Built Schema Extensions:** Build MVC controllers and UI views for the six already-migrated SQL Server tables:
  - `TaskAttachment` (file uploads)
  - `TimeLog` (active work timers & timesheet exports)
  - `ActivityLog` (workspace/project audit trail viewer)
  - `TaskDependency` (explicit Gantt predecessor/successor arrows)
  - `Swimlane` (horizontal Kanban swimlanes)
  - `AutomationRule` (Event-Condition-Action workflow rules & webhooks)
- **Automated Testing & CI/CD:** Introduce an **xUnit** automated test suite (controller RBAC + repository tests) integrated with GitHub Actions.
- **Cloud Deployment & UX Polish:** Deploy to **Microsoft Azure App Service** & **Azure SQL Database** with Application Insights, plus WIP limits, project templates, email digests, and dark mode toggle support.

---

## Project Team

Developed for the **Digital Egypt Pioneers Initiative (DEPI)** — Full Stack .NET Graduation Project.

| Team Member | Role & Primary Workstream Ownership |
| :--- | :--- |
| **Abdalla Mohamed Shaker** | **Team Leader** — Scope, Schedule & DEPI Coordination · Frontend UI, Razor Views & Custom JS/CSS · QA & Documentation Lead |
| **Haysam Mahmoud Bekhit** | GitHub Branching, PRs & Merge Coordination · Functional Testing, QA & Documentation |
| **Ahmed Mohamed Foad** | Backend MVC Controllers & ViewModels · Frontend & Database Collaboration · QA & Documentation |
| **Hadeel Nady Ayad** | Database Schema, EF Core & Repository/Unit of Work · Backend Collaboration · QA & Documentation |

---

<p align="center">
  Built with ❤️ using <strong>ASP.NET Core MVC (.NET 10)</strong>, <strong>Entity Framework Core</strong>, and <strong>SQL Server</strong> for <strong>DEPI</strong>.
</p>
