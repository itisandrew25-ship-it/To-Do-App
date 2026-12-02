# Project Context

## Overview
Full-stack To-Do application built with a React + TypeScript + Vite frontend and a NestJS + TypeScript backend using PostgreSQL (Prisma) and MongoDB (Mongoose).

## Structure
- Frontend (root): `src/`, `vite.config.ts`.
- Backend: `backend/` (NestJS + TypeScript).

## Rules & Conventions
- Preserve existing UI components and Bulma/BEM SCSS styling (`src/styles/`) unless UI updates are explicitly requested.
- Use our custom NestJS backend API (`VITE_API_URL`) as the single source of truth; remove legacy external API workarounds and unused test artifacts when cleaning up.
- Follow existing TypeScript, ESLint, Prettier, and Stylelint rules; avoid `any` unless strictly necessary.
- Always handle async states, loading flags, and errors cleanly (including `.finally` where needed).

## Workflow
- For non-trivial changes, propose a brief plan and affected files before editing code.
- Touch only files relevant to the current task.
- After making changes, summarize modified files and how to run/verify them.
