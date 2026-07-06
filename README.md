# Ielts Pro

IELTS preparation platform — two strictly separated trees on one Next.js app:
a **Student Portal** (`/student/**`) and an **Admin/Teacher Panel** (`/admin/**`).

Stack: Next.js 14 (App Router) · TypeScript · Tailwind · Prisma + PostgreSQL ·
recharts · lucide-react. Auth is a signed-JWT httpOnly-cookie session.

---

## First run

```bash
npm install
cp .env.example .env          # then edit DATABASE_URL + AUTH_SECRET
npx prisma generate           # generates the typed client
npx prisma db push            # creates the tables
npm run db:seed               # loads a teacher, a group, students, sample tests
npm run dev                   # http://localhost:3000
```

> Before `prisma generate` runs, your editor will show type errors like
> *"'@prisma/client' has no exported member 'Skill'"*. That's expected —
> the enums and model types are code-generated from `schema.prisma`.
> They resolve after `prisma generate` (which `npm run build` also runs).

**Seeded logins**

- Teacher — `teacher@ielts.pro` / `password123`
- Student — full name `Anvar Karimov`, personal ID `IELTS-A1B2C3`

---

## Structure

```
prisma/
  schema.prisma          Users, Groups, PracticeTest, TestAssignment, Submission, Message
  seed.ts                demo data
src/
  middleware.ts          edge role-guard: /student -> STUDENT, /admin -> TEACHER|ADMIN
  app/
    layout.tsx           root (fonts, globals)
    page.tsx             redirect by role
    login/               split Student/Admin login + server actions
    student/
      layout.tsx         sidebar + topbar + target-band modal
      dashboard/         welcome + inbox + listening + completion + motivation
      practice/          4 skill cards -> [skill] list -> [skill]/[testId] runner
      analytics/         per-skill trends + teacher-feedback detail
      lessons|mock|vocabulary/   extensibility stubs
      actions.ts         setTargetBand, logout
    admin/
      layout.tsx         admin sidebar shell
      dashboard/         at-a-glance counts
      students/          create student (auto personal ID) + roster
      groups/            create + list
      content/           upload HTML asset + skill + answer key + group targeting
      grading/           writing/speaking queue -> award band -> notify
      analytics/         teacher analytics stub
      actions.ts         createStudent, createGroup, uploadTest, gradeSubmission
    api/practice/[testId]/route.ts   grade answers vs key; record submission
  components/
    student/             Sidebar, TopBar, WelcomeCard, Inbox, ListeningChart,
                         CompletionPie, TargetScoreModal, SandboxedTest, WritingSubmission
    admin/               AdminSidebar
    ui/                  Placeholder
  lib/
    prisma.ts            client singleton
    auth.ts              session (jose JWT cookie), getCurrentUser, requireUser
    scoring.ts           raw->band, overall-band gating, trend series
    dashboard.ts         student dashboard queries
    nav.ts               sidebar config
    utils.ts             cn, formatBand
  types/index.ts
```

---

## How the requirements map to the code

- **Teacher-issued accounts, no self-registration** — students are created in
  `admin/students` (`createStudent` mints a `personalId`). Login is name + ID
  (`login/actions.ts` → `studentLogin`).
- **First-login target-band modal (blocking, persists)** — `TargetScoreModal`
  renders whenever `user.targetBand === null`; the student layout always mounts
  it, so it reappears every session until set. No close control.
- **No overall band until 1 Reading + 1 Listening** — `computeOverallBand`
  in `scoring.ts` gates on both; `WelcomeCard` shows a hint until then.
- **Completion pie** — `getCompletion` counts completed vs. group-assigned tests.
- **Inbox** — `getInbox` merges direct/system messages + group announcements.
- **Group-scoped content** — every practice query filters by
  `assignments: { some: { groupId } }`; the runner hard-blocks unassigned tests.
- **HTML upload + skill dropdown + answer key** — `admin/content` → `uploadTest`.
- **Sandboxed execution** — `SandboxedTest` renders uploaded HTML in an
  `iframe sandbox="allow-scripts"` (opaque origin: no access to parent DOM,
  cookies, or session). A `postMessage` bridge is the only channel; answers
  post to `/api/practice/[testId]`, which scores and records the submission.
- **Writing/Speaking grading + notification loop** — `admin/grading` →
  `gradeSubmission` awards a band + feedback and creates a `SYSTEM` message in
  the student's inbox. The student reads it in `analytics/feedback/[id]`.
- **Analytics parity** — student and teacher views read the same `Submission`
  data (`lib/dashboard.ts`). Reading/Listening plot raw correct; Writing/Speaking
  plot awarded band + link to comments.

## Extensibility (stubbed on purpose)

- **Lessons** (`student/lessons`) — add a `Lesson` + `LessonAssignment` mirroring
  `PracticeTest`/`TestAssignment` for group-scoped video/text.
- **Mock** (`student/mock`) — a `MockTest` bundling four `PracticeTest`s with a
  shared timer and combined result.
- **Teacher analytics** (`admin/analytics`) — reuse `getSkillTrend` + charts with
  a group/student selector.

## Notes

- Swap the `rawToBand` table in `scoring.ts` for the official conversion of
  whichever test set you upload — it's isolated in one function.
- The session is intentionally small (`lib/auth.ts`); it can be replaced with
  Auth.js without touching callers as long as `getCurrentUser`/`requireUser`
  keep their shape.
