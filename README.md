# StyleSelf AI

An AI-powered fashion styling web app that helps users generate occasion- and budget-aware outfits, complete a look from an existing clothing item, discover shopping links, manage a wardrobe, and save favorite outfits.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- AI: Groq API (LLaMA)
- Shopping search: SerpAPI

## Backend setup
1. Install Node.js 22 or newer.
2. Copy `backend/.env.example` to `backend/.env` and set the MongoDB URI, a strong JWT secret, and provider API keys.
3. From `backend/`, run `npm ci`, then `npm test`, then `npm start`.
4. Configure the frontend deployment to use your backend URL.

## Security notes
- Authenticated API requests must send `Authorization: Bearer <token>`.
- Tokens are signed with `JWT_SECRET` and expire according to `JWT_EXPIRES_IN`.
- User identity for saved outfits and wardrobe data is derived from the verified token, not the client-supplied user ID.
- Configure `CORS_ORIGIN` to the exact frontend origins in production.
- The included in-memory rate limiter is per process; use a shared store such as Redis when running multiple instances.

## Automated tests
Run `cd backend && npm test`. GitHub Actions runs the backend test suite for backend changes and pull requests.
