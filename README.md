# ITalent

ITalent is a Kazakh, Russian, and English career platform for IT candidates and employers. It combines IT career guidance and assessments with a moderated vacancy board and candidate applications.

## Technology

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4
- Supabase Auth and PostgreSQL, accessed through Supabase JS

PostgreSQL is the shared source of truth for accounts, company profiles, vacancies, applications, and resumes. A few learning progress and preference features still use browser storage; those values are local to that browser and do not automatically sync between devices.

## Requirements and setup

Use Node.js 20 or newer and npm. Install dependencies and create a local environment file:

    npm ci
    cp .env.example .env.local

Set these public Supabase project values in .env.local:

    NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY

Use the project URL and publishable/anon key from Supabase Project Settings → API Keys. Never put a service-role key in the browser, NEXT_PUBLIC variables, or a committed file. Restart the dev server after changing environment variables.

    npm run dev

The local app opens at http://localhost:3000.

## Useful commands

    npm run dev
    npm run lint
    npx tsc --noEmit
    npm run build
    npm start

There is no automated end-to-end test suite configured at this time. Lint, TypeScript, and production build results are not substitutes for exercising authenticated workflows against Supabase.

## Main routes

| Route | Purpose |
| --- | --- |
| / | Public landing page |
| /jobs and /jobs/[id] | Vacancy search, details, and candidate application |
| /resume | Candidate resume management |
| /profile | Candidate profile and learning progress |
| /test and /survey | Assessments and career-interest survey |
| /opportunities | IT learning opportunities |
| /employer/profile | Employer/company profile and verification request |
| /employer/vacancies | Employer vacancy management |
| /employer/vacancies/new | Create a vacancy |
| /employer/applications | Review received applications and update their status |
| /admin | Admin dashboard |
| /admin/employers | Employer verification review |
| /admin/vacancies | Vacancy moderation |
| /admin/applications | Application overview |
| /admin/reports | Admin reporting |

Access is role-dependent. Candidate applications require an active candidate account and an active resume. Employers need a verified company to publish vacancies; vacancies are separately reviewed before becoming public. Admin actions are checked in Supabase functions and policies as well as in the interface.

## Supabase database

The SQL files in supabase/migrations are incremental migrations for the existing ITalent database. They assume the base application tables already exist, including profiles, vacancies, applications, and the legacy resume table. They are not a complete empty-database bootstrap.

Before changing a database with real users, make a backup. Review and apply every migration in filename order in the Supabase SQL Editor, or use the Supabase CLI after linking the intended project and reviewing the pending migration plan. Do not paste migrations into an unrelated project.

The migrations cover admin permissions and audit logs, employer verification, vacancy moderation, resume/application integrity, application access policies, auth/profile synchronization, and IT opportunities. The December 11 migrations add employer application details and restrict company identity/BIN changes to the owning employer account. Apply migrations in filename order, then verify the project schema and policies in Supabase. Existing projects may contain hand-created triggers or tables not represented in this repository.

### Authentication URLs

In Supabase Authentication → URL Configuration, configure the deployed site URL and allow these callback paths:

- http://localhost:3000/auth/callback
- https://YOUR_DOMAIN/auth/callback

Replace the production example with the real domain. Password reset uses the callback and then /reset-password.

### Application and verification flow

1. A candidate signs in, creates a resume, and applies to an approved, active vacancy.
2. Supabase validates the candidate, vacancy, and resume, then stores the application and snapshots the vacancy/employer identifiers.
3. The employer reviews applications for vacancies belonging to that employer and can update application status through a checked database function.
4. Admins review employer verification and vacancy moderation separately.

Employer notification records and triggers may already have been configured directly in a Supabase project. They are not currently defined by the migrations in this repository; verify the notifications table, its owner-only RLS policies, Realtime publication, and application notification trigger in the target project. Application notifications should link to /employer/applications or the vacancy-specific application filter.

## Current verification notes

The repository contains no checked-in baseline schema or automated browser tests. A successful build confirms compilation and static route generation only; it does not prove that the connected Supabase project has every migration, correct RLS policies, Realtime enabled, or production credentials configured. Validate candidate, employer, and admin flows with separate test accounts in a non-production project before release.
