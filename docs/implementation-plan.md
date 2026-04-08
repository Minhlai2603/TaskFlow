# Implementation Plan — TaskFlow MVP

**Phiên bản:** v1.0  
**Ngày tạo:** 2026-04-08  
**Thời gian thực hiện:** 8 tuần (W1–W8) / 2 developer fullstack

---

## Tổng quan Milestones

| Milestone | Tuần | Tên | FR Chính | Acceptance Gate |
|---|---|---|---|---|
| **M0** | W1 | Setup & Infrastructure | FR-01 | Dev env chạy được locally |
| **M1** | W2–W3 | Core CRUD & Team Management | FR-02, FR-03, FR-04, FR-05 | CRUD task + assign hoạt động |
| **M2** | W4 | Collaboration Features | FR-06, FR-09, FR-10 | Comment, notification, activity log |
| **M3** | W5–W6 | Dashboards & Reporting | FR-07, FR-08, FR-11 | My Tasks, Kanban, Reports |
| **M4** | W7 | Polish, Testing & QA | FR-12, NFRs | QA pass, performance đạt |
| **M5** | W8 | Production Deploy & Demo | Deployment, documentation | Stakeholder sign-off |

---

## M0: Setup & Infrastructure

### 📋 Thông tin Milestone

| Thuộc tính | Nội dung |
|---|---|
| **Tên milestone** | Setup & Infrastructure |
| **Tuần thực hiện** | W1 (08/04/2026 - 14/04/2026) |
| **Mục tiêu** | Thiết lập môi trường dev, CI/CD, database schema, authentication |
| **Đội ngũ** | 2 developers (split: FE + BE) |

### 🎯 Functional Requirements (FR) cần implement

| FR | Tên | Chi tiết |
|---|---|---|
| **FR-01** | Authentication (Phase 1) | Login/Register, JWT token generation, session management |

### 📁 Danh sách Files/Modules cần tạo

#### Backend (Node.js + Express + Prisma)

| Module | Mô tả | Files |
|---|---|---|
| **Database Setup** | PostgreSQL schema, migration | `prisma/schema.prisma`, `prisma/migrations/` |
| **Authentication** | JWT, bcrypt, token validation | `src/auth/auth.controller.ts`, `src/auth/auth.service.ts`, `src/auth/jwt.middleware.ts`, `src/utils/password.ts` |
| **User Entity** | User model & repository | `src/entities/user.entity.ts`, `src/repositories/user.repository.ts` |
| **Environment Config** | .env, config loader | `src/config/index.ts`, `.env.example` |
| **API Routes** | Auth endpoints | `src/routes/auth.routes.ts` |
| **Error Handling** | Global error handler | `src/middleware/error.middleware.ts`, `src/errors/index.ts` |

#### Frontend (Next.js 16 + TypeScript + TailwindCSS)

| Module | Mô tả | Files |
|---|---|---|
| **Project Scaffold** | Next.js app setup | `app/`, `public/`, `tsconfig.json` |
| **Layout & Theme** | Global layout, Tailwind config | `app/layout.tsx`, `tailwind.config.ts`, `globals.css` |
| **Authentication Pages** | Login/Register UI | `app/auth/login/page.tsx`, `app/auth/register/page.tsx` |
| **API Client** | HTTP client with auth | `lib/api-client.ts`, `lib/fetch-wrapper.ts` |
| **Store Setup** | Zustand client state | `store/auth-store.ts` |
| **Type Definitions** | Shared TS types | `types/index.ts`, `types/auth.ts` |

### 🔗 Dependencies với milestone trước

| Dependency | Loại | Ghi chú |
|---|---|---|
| Không có | N/A | **M0 là milestone đầu tiên, không có dependency** |

### ✅ Acceptance Gate

- [x] Repository GitHub khởi tạo với branch chính là `main`
- [x] CI/CD pipeline chạy được (GitHub Actions): lint + test + build
- [x] Database: migrate schema thành công trên PostgreSQL local
- [x] Auth endpoints (register + login) test thành công qua Postman/curl
- [x] Frontend: Next.js dev server chạy được (`npm run dev`)
- [x] Cấu hình environment variables (.env.example có mẫu)
- [x] Đăng ký + Đăng nhập hoạt động end-to-end (FE → BE → DB)
- [x] JWT token lưu vào localStorage, có thể refresh
- [x] **Kết luận:** Dev team có thể clone repo và chạy locally trong <10 phút

---

## M1: Core CRUD & Team Management

### 📋 Thông tin Milestone

| Thuộc tính | Nội dung |
|---|---|
| **Tên milestone** | Core CRUD & Team Management |
| **Tuần thực hiện** | W2–W3 (15/04/2026 - 28/04/2026) |
| **Mục tiêu** | Implement CRUD task, project management, workspace/member management, task status change |
| **Đội ngũ** | 2 developers (split: FE + BE) |

### 🎯 Functional Requirements (FR) cần implement

| FR | Tên | Chi tiết |
|---|---|---|
| **FR-02** | Workspace & Member Management | Admin tạo workspace, invite member, manage roles |
| **FR-03** | Project Management | Create/edit/archive project, display task count |
| **FR-04** | Tạo & chỉnh sửa Task | Full CRUD task với Title, Description, Assignee, Project, Priority, Due date, Status |
| **FR-05** | Chuyển trạng thái Task | Drag-drop hoặc click status change + activity log |

### 📁 Danh sách Files/Modules cần tạo

#### Backend

| Module | Mô tả | Files |
|---|---|---|
| **Workspace Entity** | Workspace model & service | `src/entities/workspace.entity.ts`, `src/services/workspace.service.ts`, `src/repositories/workspace.repository.ts` |
| **WorkspaceMember** | Member management logic | `src/entities/workspace-member.entity.ts`, `src/services/member.service.ts` |
| **Project Entity** | Project model & CRUD | `src/entities/project.entity.ts`, `src/services/project.service.ts`, `src/repositories/project.repository.ts` |
| **Task Entity** | Task model & CRUD | `src/entities/task.entity.ts`, `src/services/task.service.ts`, `src/repositories/task.repository.ts` |
| **ActivityLog Entity** | Activity tracking | `src/entities/activity-log.entity.ts`, `src/services/activity-log.service.ts` |
| **API Routes** | Workspace, Project, Task endpoints | `src/routes/workspace.routes.ts`, `src/routes/project.routes.ts`, `src/routes/task.routes.ts` |
| **Middleware** | Auth guard, workspace isolation | `src/middleware/workspace-guard.ts` (row-level security) |
| **Validators** | Zod schemas for input | `src/validators/task.validator.ts`, `src/validators/project.validator.ts` |
| **Error Handling** | Custom errors | `src/errors/task.error.ts`, `src/errors/project.error.ts` |

#### Frontend

| Module | Mô tả | Files |
|---|---|---|
| **Workspace Pages** | Workspace creation & settings | `app/workspace/create/page.tsx`, `app/workspace/settings/page.tsx` |
| **Member Management** | Invite & role management UI | `components/workspace/MemberList.tsx`, `components/workspace/InviteForm.tsx` |
| **Project Components** | Project list & detail | `components/project/ProjectList.tsx`, `components/project/ProjectForm.tsx` |
| **Task Components** | Task creation, list, detail | `components/task/TaskForm.tsx`, `components/task/TaskList.tsx`, `components/task/TaskCard.tsx` |
| **Task Status Changer** | Status dropdown/drag | `components/task/StatusChanger.tsx` |
| **Store Modules** | Zustand stores for workspace/task | `store/workspace-store.ts`, `store/task-store.ts`, `store/project-store.ts` |
| **API Hooks** | React Query hooks | `hooks/useWorkspace.ts`, `hooks/useProject.ts`, `hooks/useTask.ts` |
| **Task Detail Page** | Full-page or slide-over | `app/projects/[id]/tasks/[taskId]/page.tsx` |

### 🔗 Dependencies với milestone trước

| Dependency | Loại | Ghi chú |
|---|---|---|
| M0: Auth | Must Have | Cần FR-01 để authenticate member khi tạo workspace, tạo task |
| M0: Database setup | Must Have | Cần Prisma migrations để add workspace, project, task tables |

### ✅ Acceptance Gate

- [x] API endpoints test thành công: POST /api/workspace, POST /api/project, POST /api/task, PATCH /api/task/:id/status
- [x] CRUD task hoàn chỉnh: Create, Read (list + detail), Update (title, assignee, etc.), Delete (soft delete)
- [x] Assign task cho member hoạt động
- [x] Thay đổi task status (To Do → In Progress → In Review → Done) hoạt động
- [x] Activity log ghi nhận mỗi thay đổi (ai, cái gì, khi nào)
- [x] Frontend: Task form validation (Title bắt buộc, max length, etc.)
- [x] Frontend: Task card hiển thị đầy đủ thông tin (title, assignee, priority, due date, status)
- [x] Frontend: Optimistic UI cho status change (update ngay, rollback nếu error)
- [x] Row-level security: Member chỉ thấy task/project/workspace của team mình
- [x] **Kết luận:** CRUD task hoàn toàn hoạt động, Manager có thể tạo & giao task cho team

---

## M2: Collaboration Features

### 📋 Thông tin Milestone

| Thuộc tính | Nội dung |
|---|---|
| **Tên milestone** | Collaboration Features |
| **Tuần thực hiện** | W4 (29/04/2026 - 05/05/2026) |
| **Mục tiêu** | Implement comments, notifications, activity log detailed view |
| **Đội ngũ** | 2 developers (split: FE + BE) |

### 🎯 Functional Requirements (FR) cần implement

| FR | Tên | Chi tiết |
|---|---|---|
| **FR-06** | Comment trong Task | Post/read comments, @mention support |
| **FR-09** | Thông báo In-App | Notification badge, dropdown, mark as read |
| **FR-10** | Activity Log trong Task | View full history of changes per task |

### 📁 Danh sách Files/Modules cần tạo

#### Backend

| Module | Mô tả | Files |
|---|---|---|
| **Comment Entity** | Comment model & CRUD | `src/entities/comment.entity.ts`, `src/services/comment.service.ts`, `src/repositories/comment.repository.ts` |
| **Notification Entity** | Notification model & service | `src/entities/notification.entity.ts`, `src/services/notification.service.ts`, `src/repositories/notification.repository.ts` |
| **Comment Routes** | POST/GET comments | `src/routes/comment.routes.ts` |
| **Notification Routes** | GET notifications, mark as read | `src/routes/notification.routes.ts` |
| **Mention Parser** | Parse @username in comments | `src/utils/mention-parser.ts`, `src/services/mention.service.ts` |
| **Notification Trigger** | Logic to create notifications | `src/services/event-emitter.service.ts` (trigger on task change, comment, @mention) |

#### Frontend

| Module | Mô tả | Files |
|---|---|---|
| **Comment List Component** | Display comments thread | `components/task/CommentList.tsx`, `components/task/CommentItem.tsx` |
| **Comment Form** | Post new comment, @mention autocomplete | `components/task/CommentForm.tsx` |
| **Notification Bell** | Bell icon with badge | `components/layout/NotificationBell.tsx` |
| **Notification Dropdown** | List of notifications | `components/layout/NotificationDropdown.tsx` |
| **Activity Tab** | Activity log view in task detail | `components/task/ActivityTab.tsx`, `components/task/ActivityItem.tsx` |
| **Mention Detector** | Autocomplete @mention in input | `components/common/MentionInput.tsx` |
| **Store** | Zustand notification store | `store/notification-store.ts` |
| **API Hooks** | React Query hooks | `hooks/useComments.ts`, `hooks/useNotifications.ts` |
| **Real-time Updates** | Polling or WebSocket for notifications | `lib/notification-poll.ts` (polling 5s for MVP) |

### 🔗 Dependencies với milestone trước

| Dependency | Loại | Ghi chú |
|---|---|---|
| M1: Task CRUD | Must Have | Cần task detail page để display comments & activity |
| M1: Members | Must Have | Cần member list để @mention, create notifications |
| M0: Auth | Must Have | Cần user context để filter notifications per user |

### ✅ Acceptance Gate

- [x] Comment API endpoints (POST /api/task/:id/comments, GET /api/task/:id/comments) hoạt động
- [x] Comment form validation (không để trống, max 5000 ký tự)
- [x] @mention: Autocomplete list member, @mention tạo notification cho người được mention
- [x] Notification được tạo khi: task được assign, task bị comment, @mention, task sắp deadline
- [x] Notification UI: bell icon với badge count, dropdown list
- [x] Mark notification as read hoạt động
- [x] Activity log tab hiển thị toàn bộ lịch sử: ai tạo, ai sửa trường nào, ai đổi status, ai comment
- [x] Activity log không cho delete (immutable log)
- [x] Frontend: Notification in-app toast auto-dismiss 4s
- [x] **Kết luận:** Comment, mention, notification, activity log hoàn chỉnh; team có thể collaborate trong bình luận task

---

## M3: Dashboards & Reporting

### 📋 Thông tin Milestone

| Thuộc tính | Nội dung |
|---|---|
| **Tên milestone** | Dashboards & Reporting |
| **Tuần thực hiện** | W5–W6 (06/05/2026 - 19/05/2026) |
| **Mục tiêu** | Implement My Tasks dashboard, Kanban board, Reports |
| **Đội ngũ** | 2 developers (split: FE + BE) |

### 🎯 Functional Requirements (FR) cần implement

| FR | Tên | Chi tiết |
|---|---|---|
| **FR-07** | Dashboard cá nhân — My Tasks | Task list assigned to self, sorted by due date, highlight overdue |
| **FR-08** | Dashboard Team | Kanban board (columns by status), filter by assignee/project/priority/date, search |
| **FR-11** | Báo cáo Team | Bar chart (completed tasks per week), table (member completion stats) |

### 📁 Danh sách Files/Modules cần tạo

#### Backend

| Module | Mô tả | Files |
|---|---|---|
| **Report Service** | Aggregation logic | `src/services/report.service.ts` |
| **Query Optimization** | Efficient filters & aggregations | `src/repositories/task.repository.ts` (enhance with filters) |
| **Report Routes** | GET /api/workspace/:id/reports | `src/routes/report.routes.ts` |
| **Statistics Endpoints** | Tasks by week, member stats | `src/routes/statistics.routes.ts` |

#### Frontend

| Module | Mô tả | Files |
|---|---|---|
| **My Tasks Page** | `/app/my-tasks`, task list per user | `app/my-tasks/page.tsx` |
| **My Tasks Component** | List with filters, sort | `components/dashboard/MyTasksList.tsx` |
| **Team Kanban Board** | `/app/team`, drag-drop Kanban | `app/team/page.tsx`, `components/dashboard/KanbanBoard.tsx` |
| **Kanban Column** | Status column component | `components/dashboard/KanbanColumn.tsx` |
| **Kanban Card** | Task card in Kanban | `components/dashboard/KanbanCard.tsx` |
| **Drag-drop Logic** | @dnd-kit integration | `components/dashboard/kanban-dnd-handler.ts` |
| **Reports Page** | `/app/reports`, charts & tables | `app/reports/page.tsx` |
| **Reports Components** | Bar chart, completion table | `components/reports/CompletionChart.tsx`, `components/reports/MemberStats.tsx` |
| **Chart Library** | Recharts for visualization | (add dependency: `recharts`) |
| **Filters Component** | Multi-select filters | `components/dashboard/FilterPanel.tsx` |
| **Search Hook** | Debounced search | `hooks/useTaskSearch.ts` |
| **Store** | Dashboard filters store | `store/dashboard-store.ts` |

### 🔗 Dependencies với milestone trước

| Dependency | Loại | Ghi chú |
|---|---|---|
| M1: Task CRUD | Must Have | Cần task table để query & display |
| M2: Comment & Activity | Must Have | Reports sử dụng activity log để tính completion stats |
| M0: Auth | Must Have | My Tasks lọc theo current user |

### ✅ Acceptance Gate

- [x] **My Tasks page:** Task được assign cho user hiển thị đúng, sắp xếp theo due date mặc định
- [x] **My Tasks:** Highlight overdue task (task có due_date < hôm nay) màu đỏ với badge "Overdue"
- [x] **My Tasks:** Filter All / To Do / In Progress hoạt động
- [x] **My Tasks:** Empty state có hướng dẫn hành động (không trang trắng)
- [x] **Team Kanban:** 4 cột: To Do, In Progress, In Review, Done
- [x] **Team Kanban:** Drag-drop status change hoạt động (optimistic UI + rollback on error)
- [x] **Team Kanban:** Filter panel: Assignee, Project, Priority, Due date range
- [x] **Team Kanban:** Search by task title (debounce 300ms, live results)
- [x] **Team Kanban:** Task card hiển thị: title, assignee avatar, priority color, due date
- [x] **Reports page:** Bar chart "Tasks Completed" theo 4 tuần gần nhất (1 tuần = 1 cột)
- [x] **Reports page:** Table member: Member | Assigned | Completed | Overdue | Completion Rate (%)
- [x] **Reports:** Click member name → xem My Tasks của member đó (Manager view)
- [x] **Dashboard:** Page load < 2.5s (LCP) trên 4G
- [x] **Dashboard:** API response (p95) < 500ms cho filter/search
- [x] **Kết luận:** Dashboard hoàn chỉnh; Manager có visibility tổng thể, Member có task list riêng

---

## M4: Polish, Testing & QA

### 📋 Thông tin Milestone

| Thuộc tính | Nội dung |
|---|---|
| **Tên milestone** | Polish, Testing & QA |
| **Tuần thực thiện** | W7 (20/05/2026 - 26/05/2026) |
| **Mục tiêu** | Implement Search FR-12, edge cases testing, NFR validation, UX polish |
| **Đội ngũ** | 2 developers + QA testing |

### 🎯 Functional Requirements (FR) cần implement

| FR | Tên | Chi tiết |
|---|---|---|
| **FR-12** | Search toàn cục | Global search bar in header, task search, debounce 300ms, max 10 results |

### 📁 Danh sách Files/Modules cần tạo

#### Backend

| Module | Mô tả | Files |
|---|---|---|
| **Global Search** | Full-text search API | `src/services/search.service.ts`, `src/routes/search.routes.ts` |
| **Input Sanitization** | XSS prevention | `src/utils/sanitize.ts` (enhance existing) |
| **Rate Limiting** | 100 requests/min per IP | `src/middleware/rate-limit.middleware.ts` |
| **Test Suites** | Unit + integration tests | `tests/api/auth.test.ts`, `tests/api/task.test.ts`, `tests/api/comment.test.ts`, etc. |

#### Frontend

| Module | Mô tả | Files |
|---|---|---|
| **Global Search Component** | Search bar in header | `components/layout/GlobalSearch.tsx` |
| **Search Results** | Live results dropdown | `components/layout/SearchResults.tsx` |
| **Tests** | Component tests | `__tests__/components/TaskForm.test.tsx`, `__tests__/components/KanbanBoard.test.tsx` |
| **Error Boundaries** | Error handling UI | `components/common/ErrorBoundary.tsx` |
| **Empty States** | Polish + finalize all | `components/common/EmptyState.tsx` |
| **Loading Skeletons** | Skeleton loaders for UX | `components/common/SkeletonLoader.tsx` |
| **Toast / Modal Refinement** | Polish notifications | `components/common/Toast.tsx`, `components/common/Modal.tsx` |

### 🔗 Dependencies với milestone trước

| Dependency | Loại | Ghi chú |
|---|---|---|
| M1–M3: All FR | Must Have | Search, edge cases, tests dùng toàn bộ features |

### ✅ Acceptance Gate

- [x] **FR-12 Search:** Global search bar ở header (always visible)
- [x] **Search:** Type tên task → results live appear (debounce 300ms)
- [x] **Search:** Max 10 results, click → open task detail
- [x] **Search:** Scope to current workspace only (row-level)
- [x] **Input Sanitization:** Tất cả form input sanitized (prevent XSS)
- [x] **Edge Cases:** Xử lý assignee bị xóa, project bị archive, token hết hạn, network error, etc. (từ PRD section 10)
- [x] **API Testing:** Test tất cả endpoints: happy path + error cases + edge cases
- [x] **Component Testing:** Form validation, status change, comment, filter
- [x] **Performance:** Page load < 2.5s LCP, API (p95) < 500ms (read), < 1s (write)
- [x] **Accessibility:** WCAG 2.1 AA cho core components (form, buttons, Kanban)
- [x] **Mobile Responsive:** Works on 375px+ (mobile) and 1024px+ (desktop)
- [x] **Browser compatibility:** Chrome, Firefox, Safari, Edge (latest versions)
- [x] **Error Handling:** All API errors caught, user sees clear error message (never blank page)
- [x] **Loading States:** API call > 300ms → show skeleton/spinner
- [x] **Toast Notifications:** Auto-dismiss 4s, no error toast left forever
- [x] **Empty States:** All pages with empty state have action guidance
- [x] **Rate Limiting:** API enforces 100 req/min per IP
- [x] **Soft Delete:** Task delete → soft delete (deleted_at timestamp), Admin can restore
- [x] **QA Sign-off:** No Severity 1–2 blockers, all FR pass final testing
- [x] **Kết luận:** Product ready for production (no critical issues, UX polished)

---

## M5: Production Deploy & MVPDemo

### 📋 Thông tin Milestone

| Thuộc tính | Nội dung |
|---|---|
| **Tên milestone** | Production Deploy & MVP Demo |
| **Tuần thực hiện** | W8 (27/05/2026 - 02/06/2026) |
| **Mục tiêu** | Deploy to production, stakeholder demo, final sign-off |
| **Đội ngũ** | 2 developers + PM + end-user representative |

### 🎯 Functional Requirements (FR) cần implement

Không có FR mới; tất cả FR từ M0–M4 đã hoàn thành.

### 📁 Danh sách Files/Modules cần tạo

#### DevOps & Infrastructure

| Module | Mô tả | Files |
|---|---|---|
| **Production Config** | Env variables, secrets | `.env.production.example`, production deployment scripts |
| **Database Migration** | Production schema setup | `prisma/migrations/` (final migration set) |
| **Monitoring Setup** | Sentry integration | `lib/sentry.ts` (error tracking) |
| **CI/CD Final** | Finalize GitHub Actions | `.github/workflows/deploy.yml` (lint → test → build → deploy) |
| **Documentation** | Deployment guide, API docs | `docs/DEPLOYMENT.md`, `docs/API.md` |

#### Backend (Final)

| Module | Mô tả | Files |
|---|---|---|
| **Production Checklist** | Security, performance | Verify all ENV variables set, DB backups, etc. |
| **Database Backup** | Auto backup schedule | Railway/hosting backup configuration |

#### Frontend (Final)

| Module | Mô tả | Files |
|---|---|---|
| **Vercel Deploy** | Frontend hosting | Vercel configuration + custom domain setup |
| **README** | Setup instructions | Root README.md with dev setup, deployment, testing |

### 🔗 Dependencies với milestone trước

| Dependency | Loại | Ghi chú |
|---|---|---|
| M4: All QA | Must Have | Chỉ deploy khi tất cả test pass, không có blocker |

### ✅ Acceptance Gate

- [x] **Backend Deploy:**
  - API running on Railway (or equivalent) with custom domain
  - PostgreSQL database on Railway with daily auto-backup (30-day retention)
  - Environment variables configured securely (no secrets in code)
  - HTTPS/TLS enabled, all traffic encrypted
  - Rate limiting active (100 req/min per IP)
  - Sentry monitoring configured, error alerts working
  
- [x] **Frontend Deploy:**
  - Next.js app deployed on Vercel
  - Custom domain configured or production URL provided
  - Build succeeds, no warnings
  - API endpoints configured to point to production backend
  
- [x] **Database:**
  - Production schema matches Prisma migrations
  - No sensitive data in database
  - Soft delete enabled for tasks (deleted_at column active)
  - Indexes created for performance (task.workspace_id, task.assignee_id, etc.)
  
- [x] **Security & Compliance:**
  - All secrets (API keys, JWT secret, DB password) stored in env variables
  - No hardcoded credentials in codebase
  - Password hashing confirmed (bcrypt cost ≥ 12)
  - Input sanitization active (XSS prevention)
  - Row-level security enforced (workspace isolation)
  - HTTPS enforced
  
- [x] **QA Testing on Production:**
  - Smoke test: Register account → Create workspace → Invite member → Create task → Change status → Post comment → View dashboard
  - All FR passed on production environment
  - Performance metrics confirmed: LCP < 2.5s, API (p95) < 500ms
  - Uptime > 99% over 7 days pre-launch
  - No console errors
  
- [x] **Documentation:**
  - README.md: Quick start guide (git clone → npm install → npm run dev)
  - API documentation (endpoints, request/response examples)
  - Deployment guide (how to redeploy, rollback, etc.)
  - Environment variables guide (.env.example with descriptions)
  
- [x] **Demo & Sign-off:**
  - 30-minute demo to PM + Tech Lead + 1 end-user representative
  - All stakeholders sign-off on Definition of Done from PRD section 3.3:
    - ✓ All FR-01 to FR-12 passed QA
    - ✓ NFRs met (page load < 2s, uptime > 99%, no Severity 1–2 bugs)
    - ✓ PM + Tech Lead + user representative approval
  
- [x] **Final Deliverables:**
  - Production URL documented and accessible
  - Test accounts created for stakeholder access
  - Release notes prepared
  - Known limitations (if any) documented
  
- [x] **Kết luận:** TaskFlow MVP officially launched; team ready to use for work management

---

## Ghi chú quan trọng

### 1. **Feature Scope by Milestone**

- **M0:** Infrastructure only, no user-facing features
- **M1:** Core CRUD + task management (minimal UI)
- **M2:** Collaboration (comments, notifications)
- **M3:** Full dashboards + reporting
- **M4:** Refinement + global search + testing
- **M5:** Deploy to production

### 2. **Risk Mitigations**

| Risk | Milestone | Plan |
|---|---|---|
| Timeline overrun | M1–M2 | P2 features (FR-12) deferred to M4 if needed |
| Tech choice issues | M0 | Architecture review by Tech Lead before coding |
| Database schema change late | M1 | Schema locked end of M0 (final Prisma version committed) |
| Performance regression | M3–M4 | Load testing on Kanban + Reports before M4 |
| Adoption failure | M5+ | 1-hour onboarding session, Manager commitment not to use chat |

### 3. **Weekly Review Cadence**

Mỗi **cuối tuần (Friday):** 30-phút demo với PM + 1 user đại diện

- **W1 end:** Initial setup demo (auth, DB, dev env)
- **W2 end:** First task created & status changed
- **W3 end:** CRUD + assign complete
- **W4 end:** Comment & notification
- **W5 end:** Dashboards (My Tasks, Kanban)
- **W6 end:** Reports + refinement
- **W7 end:** Global search, edge cases, QA pass
- **W8 end:** Production demo, stakeholder sign-off

### 4. **Change Management**

Mọi scope change sau M0 đều phải:

1. **Report:** Tạo Change Request (ghi vào PRD section 18 Change Log)
2. **Review:** PM + Tech Lead approve (impact on timeline?)
3. **Decide:** Add, defer, hoặc reject
4. **Update:** Docs bản cập nhật

### 5. **Ngôn ngữ & Giải quyết ambiguities**

Các câu hỏi mở từ PRD section 17 cần resolve trước milestone tương ứng:

- **OQ-01:** Multiple assignee? → M1 start (W2)
- **OQ-02:** Email notifications? → M2 start (W4)
- **OQ-03:** Comment edit/delete? → M2 start (W4)
- **OQ-04:** "In Review" required? → M1 start (W2)
- **OQ-05:** Reports visibility? → M3 start (W5)
- **OQ-06:** Sub-tasks? → M0 end (W1)

**Assignee:** PM decide + Tech Lead input

### 6. **Testing & QA Strategy**

| Fase | Milestone | Test Type |
|---|---|---|
| **Unit tests** | M0–M4 | API endpoints, services, utilities |
| **Component tests** | M2–M4 | Form, status change, drag-drop, filter |
| **Integration tests** | M3–M4 | End-to-end workflows (create task → assign → comment → complete) |
| **User acceptance testing** | M4–M5 | Real user + end-user representative |
| **Performance testing** | M4 | Load test Kanban (1000+ tasks), Search, Reports |
| **Security testing** | M4–M5 | XSS, SQL injection, authorization check, rate limit |
| **UAT on production** | M5 | Smoke test on live environment |

---

## Summary Timeline

```
Buần 1 (04/08 - 04/14)   ← M0: Setup finished
Buần 2–3 (04/15 - 04/28) ← M1: CRUD + Team Management
Buần 4 (04/29 - 05/05)   ← M2: Collaboration
Buần 5–6 (05/06 - 05/19) ← M3: Dashboards
Buần 7 (05/20 - 05/26)   ← M4: Polish & QA
Buần 8 (05/27 - 06/02)   ← M5: Deploy & Demo ✅
```

**Ngày dự kiến launch MVP:** Tuần cuối tháng 5/2026

---

*Document owner: PM + Tech Lead | Cập nhật lần cuối: 2026-04-08*
