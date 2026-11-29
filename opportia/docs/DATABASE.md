# OPPORTIA — Database Documentation

**Supabase Project:** `https://pomdfeatnealyezmneez.supabase.co` (`pomdfeatnealyezmneez`, Singapore)

---

## 1. Migrations Overview

| Migration | Status | Purpose |
| :--- | :--- | :--- |
| `001_initial_schema.sql` | Executed | Core relational tables, FKs, indexes, `set_updated_at()` triggers |
| `002_rls_and_triggers.sql` | Executed | RLS policies, `is_admin()`, `handle_new_user()` signup trigger |
| `003_storage_bucket.sql` | Executed | Private `student-documents` bucket (5 MB, PDF/JPG/PNG/WEBP) + folder RLS |
| `004_seed_verified_opportunities.sql` | Executed | Categories, official opportunities, 2 pending-review entries, 4 mentors |
| `005_ai_conversations_and_audit.sql` | Executed | `ai_conversations` and `admin_audit_log` with RLS |
| `006_module2_student_profiles.sql` | Executed | `student_profiles`, `profiles.role`, `prevent_role_escalation()` trigger |
| `007_module3_missing_tables.sql` | **Run Next** | `eligibility_requirements`, `opportunity_skills`, `opportunity_documents`, `reminders` + backfill |

---

## 2. Complete Table Inventory & RLS Policies

| Table | Primary Key | Key Foreign Keys | RLS Rule |
| :--- | :--- | :--- | :--- |
| `profiles` | `id` | `auth.users(id)` | Owner read/update; Admin read all; role escalation blocked by trigger |
| `user_roles` | `user_id` | `auth.users(id)` | Owner read; Admin manage |
| `student_profiles` | `id` | `user_id -> profiles(id)` | Owner CRUD (`auth.uid() = user_id`); Admin read |
| `student_skills` | `id` | `user_id -> auth.users(id)` | Owner CRUD |
| `student_interests` | `id` | `user_id -> auth.users(id)` | Owner CRUD |
| `opportunity_categories` | `id` | — | Public read; Admin manage |
| `opportunities` | `id` | `category_slug -> opportunity_categories(slug)` | Public read where `is_published = true` & `verification_status = 'verified'`; Admin CRUD |
| `eligibility_requirements` | `id` | `opportunity_id -> opportunities(id)` | Public read for verified opps; Admin CRUD |
| `opportunity_skills` | `id` | `opportunity_id -> opportunities(id)` | Public read for verified opps; Admin CRUD |
| `opportunity_documents` | `id` | `opportunity_id -> opportunities(id)` | Public read for verified opps; Admin CRUD |
| `saved_opportunities` | `id` | `user_id`, `opportunity_id` | Owner CRUD |
| `applications` | `id` | `user_id`, `opportunity_id` | Owner CRUD; Admin read counts |
| `student_documents` | `id` | `user_id -> auth.users(id)` | Strictly owner-only CRUD |
| `application_documents` | `id` | `application_id`, `document_id` | Owner CRUD via `applications.user_id` |
| `reminders` | `id` | `student_id -> profiles(id)`, `opportunity_id` | Owner CRUD (`auth.uid() = student_id`) |
| `roadmap_tasks` | `id` | `user_id`, `target_opportunity_id` | Owner CRUD |
| `mentors` | `id` | `user_id -> auth.users(id)` | Public read active; Admin CRUD |
| `mentor_requests` | `id` | `student_id`, `mentor_id` | Student create/read own; Mentor/Admin read & update |
| `notifications` | `id` | `user_id -> auth.users(id)` | Owner CRUD |
| `ai_conversations` | `id` | `user_id`, `opportunity_id` | Owner CRUD |
| `admin_audit_log` | `id` | `admin_id -> auth.users(id)` | Admin read/insert |
| `opportunity_reports` | `id` | `opportunity_id`, `reporter_id` | Auth insert; Reporter/Admin read; Admin update |

---

## 3. Private Storage (`student-documents`)
- **Bucket:** `student-documents` (`public = false`, max `5242880` bytes, MIME types: `application/pdf`, `image/jpeg`, `image/png`, `image/webp`).
- **Policies:** Students can insert/select/update/delete only when `(storage.foldername(name))[1] = auth.uid()::text`.
