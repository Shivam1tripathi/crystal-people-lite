# Crystal People database

The app connects to hosted Supabase through [the client](../src/lib/supabase.ts). It uses the publishable key. Row Level Security controls what each signed-in person can see.

## Run the connection check

From the project root, run `npm run db:check`. It makes a signed-out request for each table. Both checks should report “connected, signed-out access denied”. This is expected for private review data.

## Tables

- `profiles` stores each person's name, email, department, designation and role. The `auth_user_id` links each profile to a Supabase Auth account. The app reads the role from this table.
- `reviews` links an employee to a manager. It stores three whole-number ratings from 1 to 5, a written comment, the month being reviewed and the timestamp of submission.

A December review submitted in January keeps December 1 as its review month. Each employee can have one review per month. The database checks the current month in India time and rejects future reviews.

## Access

| User | Read | Write |
| --- | --- | --- |
| Signed out or unlinked | No employee data | None |
| Employee | Own profile and reviews | None |
| Manager | All profiles and reviews for this single team | Submit a review as themselves |

## Set up a separate demo project

1. In a new, empty Supabase project, use the SQL Editor to run [the migration](./migrations/20261217121640_create_profiles_and_reviews.sql) once, then [the demo seed](./seed.sql). The seed adds one manager, 20 fictional employees and four months of sample history. Repeating it in the same month preserves existing reviews.
2. Run [demo-accounts.sql](./demo-accounts.sql) only in this fictional demo project. It creates confirmed email identities for unlinked sample profiles and returns each randomly generated password once. Save the results privately. It skips linked profiles on repeat runs. This demo seed uses the Supabase Auth tables directly. For real accounts, use the Auth dashboard or Admin API.
3. Copy [the environment template](../.env.example) to `.env.local` in the project root. Fill in the new project's URL and publishable key from its Supabase Connect dialog. Keep the local file out of Git.
4. For optional one-click demo access, put the password for `manager@example.com` in `DEMO_MANAGER_PASSWORD` and the one for `employee01@example.com` in `DEMO_EMPLOYEE01_PASSWORD`. Keep both server-only. These buttons grant access to the demo roles without a password prompt. Leave both variables empty for private use.
5. Run `npm run db:check` and restart the frontend. Sign in with each demo role, refresh the page and try the other role’s URL. Each role should return to its own workspace. Sign out and verify both protected URLs return to the sign-in form.

The [database types](../src/lib/database.types.ts) come from Supabase. Regenerate them after schema changes.
