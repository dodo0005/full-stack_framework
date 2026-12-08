# SkillSwap – Community-Based Skill Exchange Platform

SkillSwap is a community-based platform where people can share skills they know and discover skills they want to learn.

The project is built with Next.js, React, TypeScript, and local JSON sample data.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```text
skillswap/
├── app/
│   ├── api/
│   │   └── skills/
│   │       └── route.ts
│   ├── skills/
│   │   ├── [id]/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   └── page.tsx
│   ├── error.tsx
│   ├── not-found.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Navbar.tsx
│   └── SkillsManager.tsx
├── data/
│   ├── members.json
│   └── skills.json
├── lib/
│   ├── api-response.ts
│   ├── data.ts
│   └── skills-store.ts
└── README.md
```

## Milestone 1 – Pages and Routing

| Page | Description |
|---|---|
| `/` | Homepage and featured skills |
| `/skills` | Browse community skills |
| `/skills/[id]` | Dynamic skill details |
| `/members/[id]` | Planned public member profile route |
| `/_not-found` | Shared not-found page |

Skill detail pages use `generateStaticParams()` to generate pages from the local sample data and `generateMetadata()` to create page-specific titles and descriptions.

Unknown skill IDs display the not-found page.

The application includes shared navigation, a nested skills layout, and the Next.js `not-found.tsx`, `loading.tsx`, and `error.tsx` special files.

## Milestone 2 – Skills API

The skills API reads and creates skills using local JSON data.

The data access layer is located in `lib/skills-store.ts` and uses `import "server-only"` to keep file-system access on the server.

### API Routes

| Method | URL | Request body / query | Success status |
|---|---|---|---|
| GET | `/api/skills` | No body; optional `?type=offered` or `?type=wanted` | `200 OK` |
| POST | `/api/skills` | JSON with `title`, `description`, `category`, and `type` | `201 Created` |

### GET `/api/skills`

Returns the list of skills.

Optional query parameter:

- `type=offered` returns offered skills.
- `type=wanted` returns wanted skills.
- An invalid type returns `400 Bad Request`.

Example response:

```json
{
  "skills": [
    {
      "id": "1",
      "title": "Watercolor Painting",
      "description": "Learn watercolor painting techniques.",
      "category": "Art",
      "type": "offered"
    }
  ]
}
```

### POST `/api/skills`

Creates a new skill.

Request body:

```json
{
  "title": "Test Skill",
  "description": "A test skill for the API.",
  "category": "Testing",
  "type": "offered"
}
```

Validation rules:

- `title` is required and must be 1–80 characters.
- `description` is required and must be 1–500 characters.
- `category` is required and must be 1–40 characters.
- `type` must be `offered` or `wanted`.

New sample skills are assigned to member ID `1` because authentication is not implemented.

### Error Responses

All API errors use the same JSON structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted fields."
  }
}
```

| Status | Meaning |
|---|---|
| `400 Bad Request` | Invalid JSON, invalid request body structure, or invalid query parameter |
| `422 Unprocessable Entity` | Request fields fail validation |
| `500 Internal Server Error` | Unexpected server error |

Internal exception details are not returned to the client.

### Testing the API with curl

Start the development server before running these commands.

Read all skills:

```powershell
curl.exe -i http://localhost:3000/api/skills
```

Read offered skills:

```powershell
curl.exe -i "http://localhost:3000/api/skills?type=offered"
```

Create a skill:

```powershell
curl.exe -i -X POST http://localhost:3000/api/skills -H "Content-Type: application/json" -d '{"title":"Test Skill","description":"A test skill for the API.","category":"Testing","type":"offered"}'
```

Test invalid input:

```powershell
curl.exe -i -X POST http://localhost:3000/api/skills -H "Content-Type: application/json" -d '{"title":"","description":"Test description","category":"Testing","type":"offered"}'
```

The invalid input should return `422 Unprocessable Entity`.

## Data

The project currently uses local JSON files:

- `data/skills.json` stores skills.
- `data/members.json` stores fictional member profiles.

The API data layer reads and writes the skills JSON file. This is temporary sample-data storage for the milestone; a database may be introduced in a later milestone.

## Validation

Run ESLint:

```bash
npm run lint
```

Run the production build:

```bash
npm run build
```

Both commands should complete successfully before submitting a milestone.

## Technologies

- Next.js
- React
- TypeScript
- JSON sample data
- Next.js App Router and Route Handlers
