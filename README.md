# Community LIFF MVP

Mobile-first LINE LIFF sample for a closed condo/village community.

## What is included

- LIFF dashboard with blue-white iOS-style UX
- LINE profile login with local demo fallback
- Server-side LINE ID token verification route
- Room/house verification flow
- Maintenance request
- Neighbor delivery
- Community lending
- Marketplace / food sharing
- Realtime updates with Server-Sent Events
- LINE OA Rich Menu JSON template
- Flex Message examples
- Messaging API push helper

## Run locally

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Localhost works in demo mode without LINE credentials.

## Next setup for real LINE connection

1. Create a LINE Official Account.
2. In LINE Developers, create or open the Messaging API channel for that OA.
3. Create a LINE Login channel.
4. Add a LIFF app under the LINE Login channel.
5. Deploy this web app to HTTPS, for example Vercel, Render, Railway, Firebase Hosting, or your own HTTPS server.
6. Set the LIFF Endpoint URL to the deployed URL.
7. Copy `.env.example` to `.env`.
8. Fill these values:

```env
LIFF_ID=your-liff-id
LIFF_ENDPOINT_URL=https://your-domain.example
LINE_LOGIN_CHANNEL_ID=your-line-login-channel-id
LINE_CHANNEL_ACCESS_TOKEN=your-messaging-api-channel-access-token
LINE_DEMO_MODE=false
```

9. Replace `https://YOUR_DOMAIN/liff` in `line/rich-menu.json` and `line/flex-messages.js` with your deployed URL.
10. Create `line/rich-menu.png` at `2500x1686`.
11. Upload and set the rich menu:

```bash
npm run line:rich-menu
```

## Important routes

- `GET /api/config`
- `POST /api/auth/line`
- `GET /api/dashboard`
- `POST /api/users/register`
- `POST /api/maintenance`
- `POST /api/delivery-runs`
- `POST /api/delivery-runs/:id/orders`
- `POST /api/lending/:id/reserve`
- `POST /api/line/push-test`
- `GET /api/events`

## LINE notes

- LIFF uses `liff.getIDToken()` and sends it to `/api/auth/line`.
- The server verifies the ID token with LINE's official verify endpoint.
- Push messages use LINE Messaging API `/v2/bot/message/push`.
- Never commit `.env` or real channel access tokens.

## Concept

See `docs/community-liff-concept.png`.
