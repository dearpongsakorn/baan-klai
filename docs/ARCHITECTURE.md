# Community LIFF Architecture

## MVP scope

This project is a closed-community LIFF sample for condos or villages.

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

Use Firestore, MongoDB, or Postgres with equivalent tables.

- `users`: `userId`, `displayName`, `pictureUrl`, `roomNo`, `role`, `status`, `rating`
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

- Use `line/rich-menu.json` as the Rich Menu area template.
- Create the actual rich-menu image at `2500x1686`.
- Replace `https://YOUR_DOMAIN/liff` with the deployed HTTPS endpoint.
- Replace `YOUR_LIFF_ID` in `public/app.js`.
- Use Messaging API push messages with the templates in `line/flex-messages.js`.

## LINE-ready routes

- `GET /api/config`: returns public LIFF runtime config.
- `POST /api/auth/line`: verifies `liff.getIDToken()` with LINE and upserts the user.
- `POST /api/line/push-test`: sends a text message through LINE Messaging API, or returns a demo payload when `LINE_DEMO_MODE=true`.
