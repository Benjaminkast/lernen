# Lernen Platform (MVP)

Produktionsnaher MVP für dokumentenbasierte, mehrsprachige Schulungen mit Admin- und User-Bereich.

## 1) Zielarchitektur (Kurz)

- **Frontend + BFF:** Next.js App Router (TypeScript), serverseitige Datenabfragen, API-Routen als Backend-for-Frontend.
- **Core Services:**
  - Document-Ingestion (Upload, Versionierung, Parsing)
  - Learning-Orchestration (Abschnittslogik, Fortschritt)
  - Quiz-Engine (Fragen, Bewertung, Bestehenslogik)
  - Remediation-Engine (Nachschulung und Folgefragen)
  - Reporting (Admin-Reports)
- **Persistenz:** PostgreSQL + Prisma.
- **Auth/RBAC:** NextAuth Credentials (MVP), Rollen ADMIN/USER + Gruppenzuordnung.
- **Storage-Abstraktion:** `StoragePort` mit lokaler Implementierung, S3-kompatibel vorbereitbar.
- **AI-Abstraktion:** `AiLearningPort` + Mock-Service; später OpenAI/andere Anbieter austauschbar.

## 2) Datenmodell

Das Prisma-Schema bildet alle geforderten Entitäten inkl. Relationen, Versionierung und Auditierbarkeit ab:

- `User`, `Group`, `UserGroupMembership`, `Language`
- `Document`, `DocumentVersion`, `DocumentVisibility`
- `Training`, `TrainingDocument`, `TrainingAssignment`
- `LearningSection`
- `QuizQuestion`, `QuizAnswerOption`, `QuizAttempt`, `QuizAttemptAnswer`
- `LearningProgress`, `RemediationSession`, `AuditLog`

## 3) User Flows (High Level)

### Admin
1. Login → Admin-Dashboard.
2. Dokument hochladen + Metadaten.
3. Version wird angelegt und als aktuelle Version gesetzt.
4. Dokumente Trainings zuordnen.
5. Quiz-Regeln (Fragenanzahl, Passquote, Retry) pro Training pflegen.
6. Reports zu Start, Bestehen, Fehlschlägen, Dauer, Versuchen.

### User
1. Login → persönliche Trainingszuweisungen.
2. Training auswählen.
3. Sprache wählen.
4. Abschnittsweise Lerninhalte lesen.
5. Quiz bestehen, sonst Nachschulung zu Schwachthemen + neue Fragen.
6. Fortschritt und Versuche werden persistiert.

## 4) Projektstruktur

```text
src/
  app/
    admin/documents
    user/dashboard
    user/training/[assignmentId]/language
    user/training/[assignmentId]/learn/[sectionId]
    user/training/[assignmentId]/quiz/[sectionId]
    api/admin/documents
    api/user/training/[assignmentId]/start
    api/user/training/[assignmentId]/quiz
  components/
    admin/
  lib/
    ai/
    auth/
    db/
    documents/
    i18n/
    storage/
    training/
  server/
    services/
prisma/
  schema.prisma
```

## 5) Implementierte MVP-Bausteine

- Initiales Next.js/TypeScript-Gerüst.
- Vollständiges Prisma-Schema für die Plattform.
- Upload-API mit Validierung und Dateityp-Prüfung (PDF/DOCX/TXT).
- Admin-Dokumentenansicht + Upload-Formular.
- User-Dashboard mit Trainingsauswahl.
- Sprachwahl und Start-Flow zur ersten Lernsektion.
- Lernseiten- und Quizseiten-Grundstruktur.
- Parser-Abstraktion für PDF/DOCX/TXT.
- AI-Abstraktion inkl. Mock-Learning-/Quiz-/Remediation-Service.
- Quiz-Auswertung + Schwachthemen-Erkennung (Service-Level).
- Storage-Port mit lokaler Implementierung.

## Setup

1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
2. `.env` anlegen:
   ```bash
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lernen"
   NEXTAUTH_SECRET="change-me"
   NEXTAUTH_URL="http://localhost:3000"
   ```
3. Prisma:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Start:
   ```bash
   npm run dev
   ```

## Hinweise

- AI-Funktionen laufen aktuell über Mock-Service.
- NextAuth ist als MVP-Credentials ausgelegt; Passwort-Hashing/SSO sollte produktiv ergänzt werden.
- Reporting-Endpoints und vollständige Quiz-Submit-Pipeline sind als nächste Phase vorgesehen.
