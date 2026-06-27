# AmberFlux Quote Backend

Node.js + TypeScript backend for the internship assignment. It manages quote requests, integrates with a FastAPI document-analysis service, stores analysis results, and supports quote status updates.

## Tech Stack

- Node.js, TypeScript, Express
- Prisma ORM with SQLite
- FastAPI mock service for `/analyze`
- Zod validation
- Pino request logging
- Swagger API documentation
- Vitest + Supertest tests

## Included Bonus Items

- Pagination
- Search
- Logging middleware
- Request ID middleware
- API documentation at `/docs`
- Unit/API tests

## Setup

Use Node.js 24+ because the runtime uses Node's built-in SQLite module.

```bash
npm install
cp .env.example .env
npm run db:init
npm run db:seed
```

If `cp` does not work in PowerShell, use:

```powershell
Copy-Item .env.example .env
```

## Run the Services

Start the FastAPI mock in one terminal:

```bash
python -m pip install -r fastapi_mock/requirements.txt
npm run mock:fastapi
```

Start the Node backend in another terminal:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:3000
```

API docs:

```text
http://localhost:3000/docs
```

## API Endpoints

```http
GET /quotes?page=1&limit=20&search=acme
GET /quotes/:id
POST /quotes
POST /quotes/:id/analyze
PATCH /quotes/:id/status
```

Create quote body:

```json
{
  "customer": "Acme Builders",
  "project": "Warehouse retrofit",
  "estimated_value": 125000
}
```

Update status body:

```json
{
  "status": "In Review"
}
```

Allowed statuses:

```text
New, In Review, Needs Info, Completed
```

## FastAPI Integration

The backend calls:

```http
POST http://127.0.0.1:8000/analyze
```

with:

```json
{
  "quote_id": "Q1001"
}
```

Expected response:

```json
{
  "risk": "Medium",
  "missing_items": ["Structural drawings", "Load requirements"],
  "confidence": 91
}
```

Configure a different FastAPI service with:

```env
FASTAPI_URL=http://127.0.0.1:8000
FASTAPI_TIMEOUT_MS=10000
```

## Tests

```bash
npm test
```

## Prisma Note

The repository includes `prisma/schema.prisma` to show the intended Prisma data model. The runtime uses SQLite through Node's built-in SQLite module so the assignment can run reliably without Prisma engine downloads on Windows. If your environment supports Prisma CLI engine downloads, you can also run:

```bash
npm run db:generate
npm run db:migrate
```

## Project Structure

```text
src/
  config/
  controllers/
  docs/
  middleware/
  models/
  repositories/
  routes/
  services/
  utils/
  validators/
prisma/
fastapi_mock/
tests/
postman/
```
