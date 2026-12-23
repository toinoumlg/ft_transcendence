# ft_transcendence — Cloud Platform & AI Engine for Sensory Tracks

> **Project Overview (Draft)** — A real-time full-stack web application to AI-generate, edit, share, and synchronize sensory tracks (haptic vibrations, thermal shifts, airflow, dynamic lighting) with any video or media stream.

---

## Vision & Goals

- **Ambitious & Practical**: Move beyond the classic Pong to build the real software foundation of a multi-sensory immersion project, designed to eventually integrate with external hardware (haptic controllers, vibrating cushions, smart lighting, and custom devices).
- **42 Curriculum Compliant (v21.2)**: Natively satisfies all core requirements (real-time multi-user features, security, Docker/HTTPS) while targeting **15 module points** (14 required) without unnecessary complexity.
- **Scope**: Full delivery in **8 to 10 weeks** with a team of **4 to 5 people**.

---

## Targeted Modules (15 pts)

| Category | Module | Type | Pts | Role in the Application |
| :--- | :--- | :---: | :---: | :--- |
| **Web** | Frontend + Backend Frameworks | Major | 2 | Editor/player UI (React/Next.js) + API (Fastify/NestJS) |
| **Web** | Real-time Features (WebSockets) | Major | 2 | Millisecond-accurate broadcast of sensory events during playback |
| **Web** | Public API (REST + Swagger + Rate Limit) | Major | 2 | API-key secured endpoints for external clients to fetch sensory tracks |
| **User Management** | Standard User Management | Major | 2 | Creator accounts, avatars, friends list, and online status |
| **AI** | LLM System Interface | Major | 2 | Streaming AI pipeline generating JSON sensory tracks from scripts or `.srt` subtitles |
| **Data & Analytics** | Advanced Analytics Dashboard | Major | 2 | Real-time intensity curves (thermal, air, haptics) + CSV/JSON export |
| **Web** | File Upload & Management System | Minor | 1 | Secure upload of short videos and `.srt` subtitle files with preview |
| **User Management** | OAuth 2.0 | Minor | 1 | Quick sign-in via 42, GitHub, or Google |
| **Web** | ORM (Prisma / TypeORM / SQLAlchemy) | Minor | 1 | Clean PostgreSQL schema management and migrations |

*Potential stretch modules if ahead of schedule: `Notification system` or `2FA`.*

---

## Planned Tech Stack

- **Frontend**: React / Next.js, TypeScript, Tailwind CSS *(video player, interactive sensory timeline, live visual emulator)*
- **Backend**: Node.js (Fastify / NestJS) + native WebSockets
- **Database**: PostgreSQL + ORM
- **AI**: Streaming LLM API *(JSON schema validation, error handling, rate limiting)*
- **Infrastructure**: Docker Compose (single-command deployment) + NGINX reverse proxy (HTTPS)

---

## Team Roles (4 to 5 Members)
