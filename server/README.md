# ClawProxy Server

Human-in-the-loop approval server for AI agents.

## Features

- 🗳️ **Approval requests** - Yes/No decisions
- 📋 **Choice requests** - Select from options
- ✍️ **Text requests** - Free-form input
- 👥 **Multi-party consensus** - 67% agreement threshold
- ⏰ **Deadline support** - Auto-expire requests
- 🔄 **Dual database** - SQLite (dev) / PostgreSQL (prod)

## Quick Start

### Local Development (SQLite)

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Server runs at `http://localhost:3001`

### Production (Supabase)

1. **Create Supabase project** at [supabase.com](https://supabase.com)

2. **Get connection string**:
   - Go to Project Settings → Database → Connection string → URI

3. **Set environment variable**:
   ```bash
   export DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres"
   ```

4. **Run migrations**:
   ```bash
   pnpm drizzle-kit push
   ```

5. **Start server**:
   ```bash
   pnpm start
   ```

## API Reference

### Create Request

```bash
# Approval request
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{"type": "approval", "content": "Deploy to production?"}'

# Choice request
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{"type": "choice", "content": "Select environment", "options": ["dev", "staging", "prod"]}'

# Text request
curl -X POST http://localhost:3001/requests \
  -H "Content-Type: application/json" \
  -d '{"type": "text", "content": "Enter the deployment reason"}'
```

### List Open Requests

```bash
curl http://localhost:3001/requests
```

### Get Request Details

```bash
curl http://localhost:3001/requests/:id
```

### Submit Response

```bash
curl -X POST http://localhost:3001/requests/:id/respond \
  -H "Content-Type: application/json" \
  -d '{"answer": "yes"}'
```

### Check Result (Polling)

```bash
curl http://localhost:3001/requests/:id/result
```

## Database Schema

### requests
| Column | Type | Description |
|--------|------|-------------|
| id | UUID/TEXT | Primary key |
| type | TEXT | approval, choice, text |
| content | TEXT | Request message |
| options | JSON | Choice options (if type=choice) |
| required_responses | INT | Responses needed for consensus |
| deadline | TIMESTAMP | Auto-expire time |
| status | TEXT | open, closed, expired |
| final_answer | TEXT | Consensus result |
| created_at | TIMESTAMP | Creation time |

### responses
| Column | Type | Description |
|--------|------|-------------|
| id | UUID/TEXT | Primary key |
| request_id | UUID/TEXT | Foreign key to requests |
| answer | TEXT | Response answer |
| responded_at | TIMESTAMP | Response time |

## Scripts

```bash
pnpm dev          # Development with hot reload
pnpm build        # Build for production
pnpm start        # Start production server
pnpm drizzle-kit push     # Push schema changes
pnpm drizzle-kit generate # Generate migrations
pnpm drizzle-kit studio   # Open Drizzle Studio
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | (empty = SQLite) |
| PORT | Server port | 3001 |

## License

MIT
