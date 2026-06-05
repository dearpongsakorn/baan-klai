# บ้านใกล้ Architecture

## MVP scope

This project is a closed-community LIFF platform for condos or villages.

- Seamless LINE profile login through LIFF SDK
- Room or house-number verification
- Resident and admin role model
- Maintenance requests
- Neighbor delivery
- Community lending
- Garage sale and food sharing
- LINE OA Rich Menu template
- Flex Message examples
- Realtime updates through Server-Sent Events

## Production database collections

Use Postgres through Prisma for the live `users` table. Other modules can be added to the Prisma schema as the product grows.

- `users`: `lineUserId`, `displayName`, `pictureUrl`, `roomNo`, `role`, `status`, `rating`
- `maintenanceTickets`: `title`, `location`, `imageUrl`, `status`, `assignedTo`, `userId`
- `deliveryRuns`: `runnerUserId`, `destination`, `fee`, `slots`, `closeAt`, `orders`
- `lendingItems`: `name`, `ownerType`, `ownerUserId`, `condition`, `status`
- `marketplacePosts`: `title`, `type`, `price`, `sellerUserId`, `status`
- `announcements`: `title`, `body`, `level`, `createdBy`
- `auditLogs`: `actorUserId`, `action`, `targetType`, `targetId`, `payload`

## Security notes

- Store LINE `userId`, but do not expose it in public API responses unless necessary.
- Hide exact room numbers in peer-to-peer listings until both sides accept a transaction.
- Keep all state-changing routes behind LIFF ID token verification in production.
- Add admin authorization to approval and status-management routes.
- Keep audit logs for borrowing, delivery orders, maintenance status changes, and admin approvals.

## LINE integration

- Replace `https://YOUR_DOMAIN/liff` with the deployed HTTPS endpoint.
- Replace `YOUR_LIFF_ID` in `public/app.js`.
- Use Messaging API push messages with the templates in `line/flex-messages.js`.

## API modules

- `GET /health`: backend health check.
- `POST /users/line`: upsert LINE profile user.
- `PATCH /users/:lineUserId/room`: request room verification.

## Local database

- `docker-compose.yml` runs PostgreSQL 16 on port 5432.
- `packages/db/prisma/schema.prisma` defines the database model.
- `npm run db:push` applies the Prisma schema to local Postgres.
