# MedTrack | Industry Project

> **Status:** Static educational prototype implemented · Research checked 2 December 2026.
> **Demo only.** Not a medical device claim, diagnostic service, emergency service or live NHS integration. All patient-facing demonstration records are fictional.

## Run the current demo

The website is in [index.html](index.html) with its CSS and dashboard logic embedded. The separate [deepseek-api.js](deepseek-api.js) is the optional browser AI configuration. No npm, database or framework is required. Open the HTML directly for the local non-AI summary. Full PWA installation and offline service-worker caching are not implemented.

## Configure DeepSeek or an OpenAI-compatible API (local testing only)

1. Download or clone this repository and edit `deepseek-api.js` on your own computer.
2. Set `API_BASE_URL` to the trusted HTTPS API base (include `/v1` if your provider requires it), `MODEL` to your provider's exact model ID and `API_KEY` to your own test key in the local copy. Do not append `/chat/completions`; the script adds it.
3. In the project directory run:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

4. Open http://127.0.0.1:8000, go to Open demo → Recovery plan, complete the fictional questionnaire, confirm consent and select Generate AI summary.

**Do not commit or publish a real key.** Anyone who can load the JavaScript can read its contents, including on a private-repository website. Local-only checks prevent the app from making direct AI requests on a public host but cannot hide a published key. The direct mode also requires the provider to support browser CORS requests. Use a limited test key where available, and revoke it if exposed. The demo has not been tested against a live provider. Only fictional data may be sent.

### Optional safer server mode

Leave the JavaScript key blank, then run the existing standard-library local backend:

```bash
export AI_BASE_URL='https://api.deepseek.com'
export AI_MODEL='YOUR_PROVIDER_MODEL_ID'
read -rs -p 'API key: ' AI_API_KEY; echo; export AI_API_KEY
python3 api.py
```

Open http://127.0.0.1:8080. This keeps the key out of browser code and avoids browser CORS restrictions. The server is bound to loopback, not intended for public deployment. Public live AI requires an authenticated backend, HTTPS, abuse controls and spending limits. The local non-AI summary works without a key or backend.

The questionnaire is strictly for fictional adult cases. It collects procedure, elapsed days, optional fictional age group and weight, mobility, appetite, fatigue, wound observations, reported change and follow-up. Pain, sleep and mood come from existing fictional check-ins. Only the structured non-identifying observations are sent after explicit confirmation; weight and age group are not sent or used to estimate recovery. Published NHS reference periods are displayed from fixed sources and never converted into a personal countdown. AI writes a descriptive handover; it is not a clinical decision tool. Do not enter actual health information. No real patient records are used in the demo.

References: [NHS appendicitis](https://www.nhs.uk/conditions/appendicitis/), [NHS inguinal hernia repair](https://www.nhs.uk/tests-and-treatments/inguinal-hernia-repair/), [University Hospitals Plymouth keyhole gallbladder removal](https://www.plymouthhospitals.nhs.uk/display-pil/pil-laparoscopic-cholecystectomy-gallstones-8521/). The ranges refer to different procedures and contexts, not MedTrack predictions.

## 1. Purpose and problem

MedTrack is an installable progressive web application (PWA) designed to demonstrate how adults recovering from surgery could record their progress at home and share it with an assigned care team. The goal is to improve the visibility and organization of recovery information between appointments, not to replace professional assessment.

The primary audience is a simulated adult postoperative patient and a simulated clinician. A responsive, accessible interface should support phones, tablets and desktop browsers without requiring a native app.

## 2. Research and justification

### 2026 clinical evidence

- Elganga et al., *Anesthesiology*, online 10 November 2026: a meta-analysis of 38 studies (7,494 participants) found a relative risk of readmission of 0.85 (95% CI 0.73–0.99; 17 studies, 3,944 participants), corresponding to a 15% relative reduction. The pooled relative risks for emergency visits and major complications were 0.78 and 0.75 respectively. Readmission results were stronger in interventions with active clinician involvement (RR 0.76 versus 0.96 without it). Evidence certainty was low to very low and interventions varied considerably; these results are not evidence of MedTrack's effectiveness. [PubMed](https://pubmed.ncbi.nlm.nih.gov/43006820/) · [DOI](https://doi.org/10.1097/ALN.0000000000006477)
- Simmons et al., *British Journal of Surgery*, 31 October 2026: a scoping review covered 55 studies and 27,093 surgical patients. 44 studies used virtual wards after surgery; 36 used smartphones. Only seven studies were randomized trials. The review highlights inconsistency in monitoring and outcome measures and barriers to access. This supports prioritizing an accessible mobile workflow, explicit review status and clinician participation. [PubMed](https://pubmed.ncbi.nlm.nih.gov/43062044/) · [DOI](https://doi.org/10.1093/bjs/znag140)

### UK healthcare context

[NHS England Hospital Accident & Emergency Activity, 2025–26](https://digital.nhs.uk/data-and-information/publications/statistical/hospital-accident--emergency-activity/2025-26), published 24 September 2026, covers England from 1 April 2025 to 31 March 2026. It reports 28.0 million A&E attendances, up 2.2% compared with 2024–25. 74.9% of attendances lasted four hours or less (25.1% exceeded four hours). These are attendances, not unique patients, and cover all A&E types. They describe healthcare demand, not avoidable visits or potential MedTrack savings.

[NHS England virtual ward statistics](https://www.england.nhs.uk/statistics/statistical-work-areas/virtual-ward/) provide real aggregate capacity and occupancy data, including a 2026–27 time series. A virtual ward involves actual hospital-level care; this prototype is not a virtual ward.

## 3. Data sources and provenance

| Source | Nature of data | Proposed use |
| --- | --- | --- |
| [NHS A&E activity](https://digital.nhs.uk/data-and-information/publications/statistical/hospital-accident--emergency-activity/2025-26) | Real 2025–26 England aggregate statistics | Research/evidence page, with dates and citations |
| [NHS virtual ward statistics](https://www.england.nhs.uk/statistics/statistical-work-areas/virtual-ward/) | Real operational aggregate data | Healthcare context |
| [MIMIC-IV demo v2.2](https://physionet.org/content/mimic-iv-demo/2.2/) | Historical, de-identified US hospital data for 100 patients; not NHS data or 2026 records | Optional offline schema research subject to the dataset terms; no raw patient rows in this repository or deployed demo |
| [NHS England UK Synthea adaptation](https://nhsengland.github.io/swpc_synthea/) | Artificial UK-style patient records | Generate realistic fictional patient histories for demonstration |
| Project-authored fixtures | Fictional recovery observations and events | Repeatable tests and scripted demonstration |

Keep provenance, dates, units, and source links with every real statistic. Clearly label fictional data. Do not upload personal health information, NHS identifiers, clinical notes or credentials. Do not attempt re-identification. Real UK patient-level records require appropriate authorization, governance and lawful access; no such access is assumed.

## 4. Minimum viable product (MVP)

### Patient experience

- Demo onboarding with fictional profile, recovery plan and care team.
- Home dashboard: current recovery day, next scheduled check-in, recent entries and last synchronization.
- Daily check-in: patient-reported symptoms, pain, sleep and wellbeing; optional manually entered observations with units and timestamps.
- Medication list and recording of whether a scheduled medication was taken, skipped or not recorded; no dose calculations or treatment advice.
- History: time-series charts, accessible table alternatives and editable entries with revision history.
- Share a report of recorded information with the assigned demo clinician, or export a clearly marked demo summary.
- Offline check-in support, with an explicit queued/saved/synced status.
- A persistent notice that no actual clinician is monitoring the demonstration; no emergency communication through the app.

### Clinician experience

- Separate demo clinician sign-in and patient list restricted to assigned fictional cases.
- Patient timeline, submitted check-ins, trends and reported notes.
- Review queue with unread and reviewed states; manual acknowledgement and simulated follow-up.
- No automatic diagnosis, clinical risk scores, dosage decisions, or real alerts. A scripted fictional scenario may show a patient requesting contact, clearly identified as simulation.

### Research and demonstration

- In-app evidence page containing published findings and limitations.
- Seeded fictional cases, including steady recovery, missing check-ins and patient-requested follow-up.
- Reset demo to its initial state. Do not solicit actual health information.

## 5. User flow

```mermaid
flowchart TD
  A[Open or install MedTrack] --> B{Demo role}
  B -->|Patient| C[Daily check-in]
  C --> D[Validate and save locally]
  D --> E{Online?}
  E -->|No| F[Queue and show pending status]
  F -->|Reconnect| G[Sync to demo API]
  E -->|Yes| G
  G --> H[Patient history and report]
  B -->|Clinician| I[Assigned demo patients]
  G --> J[Submitted review queue]
  I --> J
  J --> K[Review entries and acknowledge]
  K --> L[Show updated review status]
```

Offline entries must never appear as received by a clinician until the API acknowledges them. The app is not continuously monitored, and it must not give a false reassurance that a patient is safe.

## 6. Proposed architecture

| Layer | Proposed choice |
| --- | --- |
| PWA | React + TypeScript + Vite, web app manifest, service worker |
| UI | Responsive CSS, accessible native form controls, chart library with table alternative |
| Offline | IndexedDB for fictional queued submissions; cache only static assets and demo content |
| API | Node.js + TypeScript, REST endpoints, schema validation |
| Persistence | PostgreSQL, migrations and deterministic fictional seed data |
| Authentication | Demo role accounts with server-side authorization; secure session cookies |
| Interoperability | FHIR R4-inspired mapping for Patient, Observation, QuestionnaireResponse and MedicationStatement; not a claim of certified FHIR compatibility |
| Quality | Vitest, Playwright, lint, type-check, build in GitHub Actions |
| Hosting | HTTPS preview environment with no real patient records |

Use a modular monorepo if compatible with the existing codebase; inspect existing files before creating or replacing application code.

```text
apps/web/           PWA and role-specific interfaces
apps/api/           Demo REST API and permissions
packages/shared/    Types, validation, observation units
data/demo/          Fictional fixture data
docs/               Evidence, diagrams, risk register, testing
.github/workflows/  Build and test automation
```

### Core data model

- User: id, role, session status.
- Patient: fictional id, display name, recovery episode, assigned clinician.
- CheckIn: id, patient id, recorded time, symptom responses, wellbeing notes, revision.
- Observation: patient id, type, value, unit, recorded time, source.
- MedicationLog: patient id, fictional medication reference, scheduled time, reported status.
- Review: check-in id, clinician id, status, reviewed time.
- AuditEvent: actor, action, record id, timestamp (no sensitive payloads).
- SyncQueue: client submission id, retry state, revision.

API proposal: GET /api/patients, GET /api/patients/:id/check-ins, POST /api/check-ins, POST /api/check-ins/:id/review, GET /api/patients/:id/report. Enforce roles and assignments on every endpoint. Use idempotency keys to prevent duplicate submissions and surface conflicts rather than silently overwriting records.

## 7. Development roadmap

| Phase | Deliverable | Acceptance criteria |
| --- | --- | --- |
| 1. Requirements and design | Wireframes, role flows, evidence register, scope | Patient and clinician journeys documented; research references traceable |
| 2. PWA foundation | Responsive shell, navigation, manifest, service worker, fictional fixtures | Installability tested on supported browsers; application shell loads offline |
| 3. Patient MVP | Check-in, history, medication log and report | Fictional data persists after refresh; form validation and accessible charts work |
| 4. API and clinician MVP | Database, role sessions, review queue and audit | Clinician sees only assigned fictional patients; reviews recorded |
| 5. Offline synchronization | Queue, retry, idempotency and sync status | Offline entry syncs once on reconnect; failures visible; no silent loss |
| 6. Evidence and testing | Research page, automated tests, accessibility review | Sources visible, no clinical claims, cross-role access tests pass |
| 7. Demo deployment | HTTPS deployment and presentation script | Clean reset, end-to-end patient-to-clinician demo, reproducible build |

### Demo script

1. Open the app and select the fictional patient role.
2. Record a check-in, inspect history and save another while offline.
3. Reconnect and verify that the queued entry synchronizes.
4. Switch to the clinician role and review the submitted check-in.
5. Return to the patient dashboard and view the updated review status.
6. Open the evidence page and explain the published data, its limitations and how it informed the design.

## 8. Safety, privacy and accessibility

- Default to fictional data, minimal collection and no third-party tracking.
- Use TLS, secure cookie settings, authorization checks, input validation and dependency checks.
- Avoid caching private API responses; clear demo local data on reset/logout where appropriate; never log health payloads.
- Test keyboard navigation, focus, labels, contrast, text scaling, screen readers and reduced motion; target WCAG 2.2 AA.
- Maintain a hazard log for stale data, incorrect units, duplicate/missing entries, unauthorized access and false expectations of monitoring.
- Any future clinical deployment would require a qualified clinical safety lead, clinical evaluation, data protection assessment, security testing, appropriate lawful basis and review of MHRA classification and applicable NHS standards (including DCB0129/DCB0160 and DTAC where relevant). No compliance or approval is claimed.

References: [MHRA medical device guidance](https://www.gov.uk/government/publications/medical-devices-that-need-a-clinical-investigation/determining-if-a-clinical-investigations-is-required), [NHS clinical risk management standards](https://digitalregulations.innovation.nhs.uk/regulations-and-guidance-for-developers/all-developers-guidance/complying-with-nhs-digital-clinical-risk-management-standards/).

## 9. How we will measure success

For the educational prototype: measure check-in completion, usability task completion, synchronization correctness, accessibility findings and authorization test results. These are software/demo measures, not clinical outcomes. Any future claims about admission reduction, patient safety or recovery improvement require independent prospective evaluation in an approved clinical setting.

## 10. Current status

- [x] Define project scope and research rationale.
- [x] Document real data sources, limitations and fictional demo policy.
- [x] Propose user flows, architecture and phased implementation.
- [ ] Inspect existing application code and agree on integration approach.
- [ ] Build and test the MVP.
- [ ] Deploy the demo.

No application implementation or clinical validation is claimed by this README.
