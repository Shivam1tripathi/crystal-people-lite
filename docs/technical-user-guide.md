# Crystal People Lite

## Technical Documentation and User Guide

### 1. Product overview

Crystal People Lite is a monthly performance check-in application for Crystal Group. Managers review employees, score three performance areas, write feedback, preview the submission, and publish it. Employees can read their own reviews and compare their scores over time.

The demo uses fictional data only. Gemini feedback suggestions are currently disabled and can be enabled later by adding `GEMINI_API_KEY` and restoring the coach component.

### 2. Technology stack

- Next.js 16 with the App Router and TypeScript
- React 19 and Tailwind CSS
- Supabase Auth and PostgreSQL with Row Level Security
- Vercel deployment
- Biome for formatting and linting

### 3. Application structure

```text
src/app/login/                  Sign-in screen and demo shortcuts
src/app/manager/                Manager dashboard and review form
src/app/employee/               Employee dashboard and score history
src/app/actions.ts              Server actions for sign-in/sign-out
src/lib/auth.ts                 Authenticated user and role checks
src/lib/reviews.ts              Review queries and validation
src/lib/supabase.ts              Supabase browser/server clients
src/proxy.ts                     Refreshes Supabase session cookies
supabase/migrations/             Database schema, constraints and RLS
supabase/seed.sql                Fictional employees and review history
```

### 4. Data model and security

`profiles` stores the person's name, email, department, designation and role. `reviews` stores the employee, manager, review month, three scores, written feedback and submission time.

Database safeguards include one review per employee per month, scores from 1 to 5, no self-review, valid India-time review months, and manager/employee foreign-key checks. RLS allows employees to read only their own profile and reviews; managers can read their team and submit their own reviews.

Never expose a Supabase service-role key in the browser. The project uses the publishable key and server-side session checks.

### 5. Local setup

1. Install Node.js 22 or newer.
2. Run `npm ci` in the project folder.
3. Create `.env.local` from `.env.example`.
4. Add the Supabase URL, publishable key, and optional demo passwords.
5. Apply the migration and seed SQL in Supabase SQL Editor.
6. Run `npm run dev` and open `http://localhost:3000`.

Useful checks: `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run db:check`.

### 6. Deployment

The repository is hosted at `https://github.com/Shivam1tripathi/crystal-people-lite` and deployed on Vercel. Configure the same Supabase and demo variables in the Vercel project for Production, Preview and Development. Redeploy after changing variables. Keep `GEMINI_API_KEY` unset while the suggestion feature is disabled.

### 7. Manager user guide

1. Sign in as a manager.
2. Choose the current month or a past month from the month picker.
3. Use search, department and status filters to find a team member.
4. Select **Write review** for a pending employee.
5. Rate Output Quality, Attendance and Teamwork from 1 to 5.
6. Enter feedback up to 2,000 characters. Empty or whitespace-only feedback is rejected.
7. Select **Preview review**, check the summary, then select **Submit review**.
8. Published reviews are final. Use **View review** or the history icon to read existing reviews.

The review dialog keeps its header and actions fixed while the form body scrolls on smaller screens.

### 8. Employee user guide

1. Sign in as an employee.
2. **My reviews** opens the newest review first.
3. Select a month in the timeline to read its feedback and scores.
4. When at least two reviews exist, use **Score history** to compare monthly averages or a single category.
5. Sign out before testing another role.

### 9. Edge cases covered

- Unauthenticated users are redirected to login.
- Employees cannot access manager routes, submit reviews, or view other employees' records.
- Managers cannot submit on behalf of another manager or review themselves.
- Future review months are rejected using Asia/Kolkata time.
- Duplicate submissions are blocked by both UI state and a database unique constraint.
- Ratings outside 1-5, overlong feedback, missing employees, and invalid months are rejected.
- Employee 20 starts with no review history and the empty state is shown.
- The month picker supports past months without allowing future submissions.
- Sign-out and expired sessions are handled by the Supabase cookie-refresh proxy.
- Gemini is not called when its key is absent or the coach is disabled.

### 10. Demo accounts

The login page includes optional demo shortcuts when the corresponding server-only passwords are configured. Use fictional demo accounts only; do not place real employee information in this project.

### 11. Troubleshooting

- **Database connection error:** confirm the two `NEXT_PUBLIC_SUPABASE_*` variables and restart the server.
- **No employees appear:** verify the migration and seed scripts ran successfully.
- **Login loops:** clear site cookies, check Supabase Auth is enabled, and verify the profile's `auth_user_id`.
- **Vercel build fails:** run `npm run build` locally, check Node 22, and inspect Vercel build logs.
- **Gemini button is missing:** this is intentional until the API key and privacy review are complete.

### 12. Acceptance checklist

- Manager can submit one valid monthly review.
- Employee can read only their own reviews.
- Database constraints reject invalid and duplicate records.
- Direct URL access respects role checks.
- Production build, lint and typecheck pass.
- Secrets are stored in environment variables and excluded from Git.
