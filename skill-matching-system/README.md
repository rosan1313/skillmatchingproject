# AI-Based Skill Matching and Resource Allocation System (PoC)

Implements the CSM Technologies L&K Functional Requirements Document (v1.0).

| Layer     | Technology                                              |
|-----------|---------------------------------------------------------|
| Backend   | Java 17, Spring Boot 3.2, Spring Data JPA, Bean Validation, AOP |
| Database  | MySQL 8                                                 |
| Frontend  | Angular 17 (standalone components)                      |
| Logging   | SLF4J + Logback (console, rolling file, error file), controller logging aspect |

## Run it

1. **MySQL** - start MySQL 8 and make sure the credentials in
   `backend/src/main/resources/application.properties` are right (default `root` / `root`).
   The database `skill_matching_db` is created automatically.
2. **Backend**
   ```
   cd backend
   mvn spring-boot:run
   ```
   API: http://localhost:8080/api - demo data (FRD section 11 scenario) is seeded on first start.
   Logs are written to `backend/logs/`.
3. **Frontend**
   ```
   cd frontend
   npm install
   npm start
   ```
   UI: http://localhost:4200

## Backend structure (`com.csm.skillmatch`)

```
controller/   REST controllers (thin: validate, delegate, return DTOs)
service/      Service interfaces
service/impl/ ServiceImpl classes (business rules, transactions, audit)
repository/   Spring Data JPA repositories
entity/       JPA entities
dto/          Request / response objects (entities never leave the service layer)
enums/        ResourceStatus, DecisionStatus, MatchCategory, ...
exception/    ResourceNotFound / BadRequest / Conflict + GlobalExceptionHandler + ErrorResponse
config/       ScoringProperties (configurable weights), CORS, LoggingAspect, DataInitializer
util/         EntityMapper
```

### Exception handling
`GlobalExceptionHandler` (`@RestControllerAdvice`) returns one JSON shape for every failure:
`{ timestamp, status, error, message, path, details[] }`.
404 not found, 400 validation / business-rule / malformed JSON, 409 duplicates and allocation conflicts, 500 unexpected (logged with stack trace, generic message to the client).
The Angular interceptor shows these messages as toasts.

### Logging
- Every controller call is logged on entry / exit with timing (`LoggingAspect`).
- Services log business events (`log.info`), the exception handler logs warnings and errors.
- Files: `logs/skill-matching.log` (rolling, 10 MB / 30 days) and `logs/skill-matching-error.log`.

## How matching works (FRD module 4)

1. Only **submitted** requirements can be matched.
2. **Eligibility filter** (hard constraints, before scoring): unavailable resources, mandatory location,
   and joining date. Resources free only after the joining date go to *Available later*, never into the ranking.
3. For each required skill: exact match, **related (transferable) skill** (partial coverage credit, never counts as proficiency), or missing.
4. Five criterion scores (0-100), weighted by configuration (default 40 / 25 / 15 / 10 / 10):
   skill coverage, proficiency match, relevant experience, evidence validation, availability.
   `Overall = sum(w_i * s_i) / sum(w_i)`.
5. Category: 80+ Strong, 65-79 Potential, 50-64 Development, below 50 Low (thresholds configurable, provisional).
6. A failed **mandatory** skill caps the category at Development Candidate and ranks the candidate below everyone who meets all mandatory skills.
7. Missing data is reported in *Data notes* and gets a neutral value instead of a penalty.
8. Each result stores an explanation, score factors, skill gaps with learning actions (from the skill's approved learning resource), and next steps. Every run is saved with the requirement version and weights used.

All weights, the mandatory-skill multiplier, the transferable-skill credit and the thresholds are in `application.properties` (`matching.*`).

## Main endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET/POST/PUT/DELETE | `/api/skills` | Skill master |
| GET/POST/PUT/DELETE | `/api/employees` | Employee profiles (`?status=BENCH`) |
| POST | `/api/employees/{id}/skills` | Add / update a skill rating |
| PATCH | `/api/employees/{id}/skills/{skillId}/validation` | Validate a rating |
| GET/POST/PUT | `/api/requirements` | Project requirements (`?status=SUBMITTED`) |
| POST | `/api/requirements/{id}/submit` , `/close` | Requirement lifecycle |
| POST | `/api/matching/requirements/{id}/run` | Run matching |
| GET | `/api/matching/requirements/{id}/latest` , `/runs` | Latest run / history |
| GET | `/api/matching/runs/{runId}` | A specific stored run |
| GET/POST | `/api/decisions` | Allocation decisions (reason required for reject / defer) |
| PATCH | `/api/decisions/{id}/deployment` , `/feedback` | Outcome and feedback |
| GET | `/api/dashboard` , `/api/audit` | Dashboard figures, audit trail |

Send the acting user in the `X-User` header (the UI does this from the "Acting as" box).

## Seeded demo data
- Skills with related-skill and learning-resource links.
- Employees: Aarav (Resource A), Bhavna (Resource B), Chirag (Resource C) from FRD section 11, plus
  Debasish (allocated, free in 45 days), Esha (unavailable, has Spring MVC but not Spring Boot) and Farhan (partially available, Bengaluru).
- Requirement `PRJ-API-001` (Java, Spring Boot, REST API mandatory; MySQL, Docker preferred), already submitted.
Turn seeding off with `app.seed-demo-data=false`.

## Out of scope / next steps (per the FRD)
- Tendrils ERP integration and Excel import/export (the data model and services are ready for both).
- Authentication / role-based access: the API currently trusts the `X-User` header. Add Spring Security (JWT or SSO) and map the roles from FRD section 4.
- LLM / embedding layer: add it behind `MatchingServiceImpl.related(...)` so semantic similarity only widens the *related skills* check, while scoring, eligibility and audit stay deterministic.
