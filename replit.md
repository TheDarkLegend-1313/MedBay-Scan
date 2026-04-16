# MediSafe AI

## Overview

MediSafe AI is a mobile-first web app that lets users scan medicine labels using their phone camera and receive comprehensive AI-powered medicine information.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/medisafe), served at `/`
- **API framework**: Express 5 (artifacts/api-server), served at `/api`
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: Google Gemini 2.5 Flash (OCR + medicine info)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## App Flow

1. **Home** (`/`) - Informational landing page
2. **Scan** (`/scan`) - Camera page to capture medicine label (OCR via Gemini)
3. **Purpose** (`/purpose`) - Shows medicine name and purpose
4. **Result** (`/result`) - Full medicine info: dosage, food interactions, side effects, warnings, storage
5. **History** (`/history`) - List of all past scans
6. **History Detail** (`/history/:id`) - Full detail view of a past scan

## Key Files

- `artifacts/medisafe/src/` — React frontend
- `artifacts/medisafe/src/pages/` — Page components
- `artifacts/medisafe/src/contexts/scan-context.tsx` — Shared scan state
- `artifacts/api-server/src/routes/medicines.ts` — Medicine + history API routes
- `artifacts/api-server/src/lib/gemini.ts` — Gemini AI integration (OCR + medicine info)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/db/src/schema/medicines.ts` — Database schema

## Database Schema

- `medicine_history` — Stores past medicine scans (id, medicineName, imageUrl, medicineInfo JSONB, scannedAt)

## API Endpoints

- `POST /api/medicines/scan` — OCR scan image + get medicine info + save to history
- `POST /api/medicines/info` — Get medicine info by name
- `GET /api/history` — List all history entries
- `GET /api/history/:id` — Get single history entry with full info
- `DELETE /api/history/:id` — Delete a history entry

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Environment Variables / Secrets Required

- `GEMINI_API_KEY` — Google Gemini API key (required for OCR and medicine info)
- `DATABASE_URL` — Automatically set by Replit database provisioning
