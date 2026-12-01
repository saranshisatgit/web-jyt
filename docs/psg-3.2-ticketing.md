# PSG 3.2 — Grievance ticketing (backend spec)

**Status:** spec — to be implemented in the Medusa backend (jyt monorepo).
**Purpose:** turn every grievance form submission into a tracked ticket, so the
public record at `/stakeholders/grievance/accountability` matches operating
practice (B Corp PSG 3.2.1). **Until this ships, the system of record is the
forms-API store plus the officer ledger** — the public record already describes
exactly that.

## Principle

Do not touch the form. Intake already works: the six persona forms post to the
forms API under the `grievance` handle, and the response ID is shown to the
complainant as their reference (`app/actions.ts` → `handleGrievanceSubmission`).
The ticket is created *behind* intake, keyed by that reference.

## 1. Model — `grievance_ticket`

| Field | Type | Notes |
|---|---|---|
| `reference` | string, unique | = forms-API response ID, shown to complainant |
| `received_at` | timestamp | set on creation |
| `channel` | enum | `form:<persona>` \| `mail` \| `post` |
| `stakeholder_group` | string | persona slug (a–f) |
| `subject` | string | the 8 published categories |
| `status` | enum | `received` → `acknowledged` → `accepted` \| `declined` → `in_resolution` → `closed` |
| `acknowledged_at` | timestamp | |
| `decision_reason` | text, nullable | written reasons, required on `declined` |
| `resolution_summary` | text, nullable | required before `closed` |
| `closed_at` | timestamp, nullable | |
| `officer` | enum | `saransh` (decisions/resolution) \| `anurag` (tracking/reporting) |
| `escalated_to_board` | boolean | conflicts of interest, appeals, purpose-touching |

## 2. Creation — subscriber on form response

Subscribe to the forms-API form-response-created event for handle `grievance`
(or, if the forms module emits no event: a scheduled job pulls new responses
once per minute/hour and upserts). On a new response:

1. Create `grievance_ticket` with `reference = response.id`, `status = received`.
2. Map `data.persona` → `stakeholder_group`, `data.category` → `subject`,
   `channel = form:<persona>`.
3. Notify both officers (email/Slack) with the reference — the 5-business-day
   acknowledgment clock is now running.

## 3. Lifecycle

- Status transitions are stamped (`acknowledged_at`, `closed_at`); no field is
  ever overwritten — append a `grievance_ticket_event` row per transition if a
  full audit trail is wanted cheaply.
- `declined` requires `decision_reason`; `closed` requires `resolution_summary`.
- Mail and post submissions: anurag creates the ticket manually with a minted
  reference (`GRV-<date>-<seq>`), same fields.

## 4. Reporting

- **Quarterly (Board pack):** count by status, count by subject, overdue vs the
  published deadlines (5 / 10 / 30 business days).
- **Annual summary (published):** for each grievance in the period — subject,
  status, closed date, anonymised outcome — plus the totals. This query feeds
  the summary table on `/stakeholders/grievance/accountability`.

## 5. Non-goals

No public status portal, no complainant login. Updates to the complainant go
out by the officers per the published response commitment (3.1.4); the public
artefact is the annual summary only.
