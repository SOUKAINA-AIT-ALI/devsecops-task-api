# TaskFlow authentication and security integration

## API changes

- `POST /api/auth/register` accepts `{ "fullName", "email", "password" }` and returns a signed JWT plus the profile.
- `POST /api/auth/login` accepts `{ "email", "password" }` and returns a signed JWT plus the profile.
- `GET /api/auth/me` returns the authenticated profile.
- All `/api/tasks/**` endpoints now require `Authorization: Bearer <token>`.
- Tasks are associated with their owner. A user cannot read, update, or delete another user's task.
- Passwords are stored using BCrypt (strength 12).

## Run locally

From the repository root, configure a strong JWT secret before starting Spring Boot. The secret must be at least 32 bytes:

PowerShell:

```powershell
$env:APP_JWT_SECRET = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
./mvnw.cmd spring-boot:run
```

If Maven Wrapper is unavailable in your checkout, use `mvn spring-boot:run` after installing Maven.

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8080`.

## Important deployment notes

- Replace the development fallback `app.jwt.secret` with `APP_JWT_SECRET` in every deployed environment. Never commit a production secret.
- Use HTTPS in production.
- The frontend keeps the short-lived access token in `sessionStorage`; this is more limited than persistent local storage, but JavaScript executing in the origin can still access it. A production deployment with stronger XSS resilience should move to an HttpOnly, Secure, SameSite cookie design and add CSRF protection.
- Existing tasks created before authentication have no owner and are not visible through the authenticated task API. Back them up and assign/migrate them deliberately if they must be retained.
- The Security Center does not fabricate live scanner results. Semgrep, Gitleaks, Trivy, and Syft results must be read from the actual CI workflow artifacts.
