# Supabase database setup

This folder contains incremental SQL migrations for the existing ITalent Supabase database.

## Important

These migrations are not a complete schema bootstrap for a brand-new Supabase project. Earlier project setup already needs the base tables used by the app, especially public.profiles, public.vacancies, public.applications, and public.resumes. The repository currently does not include a clean-install baseline for those tables.

Before applying schema changes to a database with real accounts, make a backup. Check that the Supabase project is the intended one, then apply every file under migrations in lexicographic filename order using the SQL Editor or a linked Supabase CLI project. Inspect the SQL and resulting RLS policies before using the app.

## Covered by repository migrations

- Admin directory access, profile management, audit log, and moderation
- Employer verification request and approval workflow
- Vacancy creation guards and moderation
- Resume ownership, archive, primary selection, and application integrity
- Candidate and employer application policies and status changes
- Auth-to-profile synchronization
- IT opportunities and employer application detail access
- Employer-only company profile and BIN updates; administrators can review verification without editing company identity fields
- Read-only administrator access to vacancy and application status data

The latest employer application migration adds a SECURITY DEFINER RPC that returns only applications belonging to the signed-in employer, plus the related candidate profile and attached resume fields. It avoids giving employers general read access to public.profiles.

The December 11 employer profile migration also replaces the old admin profile-edit RPC, blocks authenticated non-owners from changing employer company fields, and allows optional company profile fields to be left blank. Employers still need a valid 12-digit BIN when they request company verification.

The December 11 admin read-only migration removes administrator access to vacancy moderation and application status/deletion RPCs, revokes direct application update/delete privileges, and protects applications from administrator writes. Administrators can still view vacancy and application details. Employers continue to manage their own vacancies and application statuses through the existing employer policies and RPCs. Apply `20261211000003_admin_vacancies_applications_read_only.sql` to the Supabase project before relying on these database-level restrictions.

## Not currently defined here

Some live Supabase projects may have manually created notification tables and triggers. This repository does not currently include a migration defining the notifications table or its application notification trigger. Confirm the table columns, user-scoped SELECT/UPDATE RLS, Realtime publication, and application INSERT trigger in the actual Supabase project. Links for new-application notifications should open /employer/applications (optionally with a vacancyId filter).

## Auth redirects

In Supabase Authentication → URL Configuration, allow:

- http://localhost:3000/auth/callback
- https://YOUR_DOMAIN/auth/callback

Set the production Site URL to the deployed site. Use the real domain in place of the example.

Never expose a service-role key in browser code, a NEXT_PUBLIC variable, or a committed file. The app only needs the project URL and public publishable/anon key in its local environment.
