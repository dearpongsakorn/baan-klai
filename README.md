# บ้านใกล้

LINE LIFF community platform for condos and villages.

## Tech Stack

- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Local database: Docker Compose

## Structure

```text
apps/
  web/        Next.js LIFF frontend
  api/        NestJS backend
packages/
  db/         Prisma schema and shared Prisma client
docker-compose.yml
```

## Local Setup

```bash
npm install
npm run db:up
npm run db:generate
npm run db:push
npm run dev
```

Frontend:

```text
http://localhost:3000
```

Backend:

```text
http://localhost:4000/health
```

## Environment

Copy `.env.example` to `.env`.

```env
DATABASE_URL=postgres://baan_klai:baan_klai_dev@localhost:5432/baan_klai
NEXT_PUBLIC_API_URL=http://localhost:4000
API_PORT=4000
WEB_ORIGIN=http://localhost:3000
LIFF_ID=your-liff-id
LIFF_ENDPOINT_URL=https://baan-klai.vercel.app
LINE_LOGIN_CHANNEL_ID=your-line-login-channel-id
LINE_CHANNEL_ACCESS_TOKEN=your-messaging-api-token
LINE_DEMO_MODE=false
```

## Notes

- The old vanilla Node/static stack has been removed.
- User data is modeled in PostgreSQL through Prisma.
- Rich Menu artwork/config is intentionally not generated here because it will be managed in Canva and LINE OA Manager.
