# Crystal People Lite

Monthly performance check-ins for Crystal Group. Managers can submit reviews, track team progress and read past feedback. Employees can read their monthly reviews and compare scores over time.

## Run locally

1. Use Node.js 22.20 or newer. Run `npm ci` in this folder.
2. If the project has no `.env.local`, follow the [database setup](supabase/README.md).
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

## Try both roles

Use **Manager** for Meera Khanna or **Employee** for Aarav Sharma on the login page. Sign out before switching roles. These shortcuts appear when both demo passwords are configured. Anyone who can reach the demo can use those accounts. Enable them only on an isolated project with fictional data.

To test a manual login, use `manager@example.com` or `employee01@example.com` through `employee20@example.com` with the matching private password from account setup. Employee 20 starts without any reviews.

## Submit a monthly review

1. Sign in as **Manager**. Choose the current month or a past month. The calendar uses India Standard Time.
2. Select **Pending** and find a team member. Search and department filters narrow the list. The totals still cover the whole team.
3. Select **Write review**. Rate Output Quality, Attendance and Teamwork from 1 to 5. Add written feedback of up to 2,000 characters.
4. Select **Preview review** to check the month, employee and feedback. You can still edit the draft at this point.
5. Select **Submit review** to publish it. Submissions are final. Use **View review** to read the selected month or the history icon to see all months.

The [manager page](src/app/manager/page.tsx) loads the team and their reviews. The [dashboard](src/app/manager/dashboard.tsx) filters that list. The [submit action](src/app/manager/actions.ts) checks the manager's role and validates the review. Supabase enforces one review per employee per month, including when two tabs submit at once.

## Use the Gemini feedback coach

Create a free-tier Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey). Add `GEMINI_API_KEY=your_key` to the project's private `.env.local` file. Restart the dev server after adding it. For a hosted build, set the same server-only environment variable in the hosting dashboard.

In **Write review**, choose the three ratings and enter a fictional work observation. Select **Suggest wording** to send those four fields to Google Gemini. The server replaces known team names and asks for edits when it recognizes contact details. Use fictional examples throughout the demo. Google's free tier may use submitted content to improve products. See the [Gemini API terms](https://ai.google.dev/gemini-api/terms).

Gemini Flash-Lite proposes wording and one next step, or asks a question when it needs more evidence. **Use suggestion** copies the proposal into the editable draft. The manager still previews and submits the final review. Manual reviews work while Gemini is unavailable.

## View your reviews

Choose **Employee** on the login screen. **My reviews** opens the newest month first. Select any month to read its three scores and the manager's feedback. When there are at least two reviews, **Score history** lets you compare the monthly average or a single category. Select a bar to open that review. The chart shows up to six reviews and the timeline includes the full history.

## Follow the login flow

1. [Login form](src/app/login-form.tsx) submits the email and password or the selected demo button.
2. [Server actions](src/app/actions.ts) handle sign-in and sign-out. [The proxy](src/proxy.ts) refreshes the session cookies.
3. [Access checks](src/lib/auth.ts) verify the user and read their role from the database on each protected page.
4. [Manager](src/app/manager/page.tsx) and [Employee](src/app/employee/page.tsx) load data with the signed-in user's permissions.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source code with Biome |
| `npm run format` | Format source code with Biome |
| `npm run typecheck` | Generate Next.js route types and check TypeScript |
| `npm run db:check` | Check the configured Supabase connection and signed-out access |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
