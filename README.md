# LinkVault - Smart Bookmark & Reading List Manager

## Overview
LinkVault is a full-stack bookmark manager web application for saving, organizing, and rediscovering bookmarks. Users can save URLs with auto-fetched metadata, organize them into collections and tags, search across all content, and share collections publicly.

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS v4 + Lucide icons
- **Backend**: Node.js + Express v5 + TypeScript (via tsx)
- **Database**: PostgreSQL + Prisma ORM v5
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **State Management**: Zustand + TanStack React Query
- **Routing**: Wouter v3
- **Metadata Fetching**: open-graph-scraper

## Project Structure
```
/
├── server/                  # Backend
│   ├── index.ts             # Express server entry point (port 5000)
│   ├── db.ts                # Prisma client singleton
│   ├── auth.ts              # JWT auth middleware & helpers
│   └── routes/
│       ├── authRoutes.ts    # /api/auth (register, login, me)
│       ├── bookmarkRoutes.ts # /api/bookmarks (CRUD, preview, bulk, import/export)
│       ├── collectionRoutes.ts # /api/collections (CRUD, public share)
│       └── tagRoutes.ts     # /api/tags (CRUD)
├── client/                  # Frontend
│   ├── index.html
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx         # Entry point
│       ├── App.tsx          # Router setup
│       ├── index.css        # Tailwind + design system (btn-primary, input-field, card, modal, etc.)
│       ├── lib/
│       │   ├── api.ts       # API client
│       │   ├── store.ts     # Zustand store
│       │   └── utils.ts     # Utility functions
│       ├── hooks/
│       │   └── useAuth.ts   # Auth hook
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── Dashboard.tsx
│       │   └── PublicCollection.tsx
│       └── components/
│           ├── Sidebar.tsx
│           ├── Header.tsx
│           ├── BookmarkGrid.tsx
│           ├── BookmarkList.tsx
│           ├── AddBookmarkModal.tsx
│           ├── EditBookmarkModal.tsx
│           ├── BulkActions.tsx
│           └── ImportExportModal.tsx
├── prisma/
│   └── schema.prisma        # Database schema
├── package.json
└── tsconfig.json
```

## Key Features
- **Auth**: Register/login with JWT tokens
- **Bookmarks**: Save URLs with auto-fetched OG metadata (title, description, image, favicon)
- **Collections**: Organize bookmarks into colored folders (supports one-level nesting)
- **Tags**: Colored tags for categorization
- **Search**: Full-text search across title, description, notes, URL, domain
- **Filters**: Smart filters (Unread, Favorites, Archived), by collection, by tag
- **Views**: Grid (cards with OG images) and List (compact) views
- **Bulk Actions**: Multi-select for bulk favorite, archive, move, delete
- **Import/Export**: Export as JSON/CSV, import from JSON or browser HTML bookmarks
- **Sharing**: Make collections public with shareable links and social share buttons
- **Read Status**: UNREAD → READING → READ cycle

## API Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/bookmarks/preview` - Fetch URL metadata
- `GET/POST/PUT/DELETE /api/bookmarks` - Bookmark CRUD
- `POST /api/bookmarks/bulk` - Bulk actions
- `POST /api/bookmarks/import` - Import bookmarks
- `GET /api/bookmarks/export` - Export all bookmarks
- `GET/POST/PUT/DELETE /api/collections` - Collection CRUD
- `GET /api/collections/public/:token` - Public shared collection
- `GET/POST/PUT/DELETE /api/tags` - Tag CRUD

## Database
PostgreSQL with Prisma ORM. Models: User, Bookmark, Collection, Tag, BookmarkTag.
Run `npx prisma db push` to sync schema.

## Running
The app builds the frontend (Vite) then starts the Express server on port 5000.
Command: `npm run dev`
