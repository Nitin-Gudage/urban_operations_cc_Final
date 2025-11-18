# Docker Setup for Urban Operations Command Center

This repository contains:
- `urban_operations_cc/` – Spring Boot backend (Java 17, Maven)
- `urban_operations_cc_Frontend/` – React + Vite frontend

The provided `Dockerfile` builds **both** the frontend and backend into a **single container**:
- The frontend is built with Vite and its static assets are copied into the backend's `src/main/resources/static/`.
- The Spring Boot jar then serves the frontend from `/` and the REST API from `/api/*` (as implemented in your backend).

---

## Build the Docker Image

From the project root (where the `Dockerfile` lives):

```bash
docker build -t urban-ops-app .
```

---

## Run the Container (with existing MySQL database)

The backend expects an existing MySQL database. Adjust the values below to match your DB server.

```bash
docker run --name urban-ops-app -p 8080:8080 \
  -e DB_URL="jdbc:mysql://<db-host>:3306/myuccc_db_final?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&useUnicode=true&characterEncoding=utf8" \
  -e DB_USERNAME="<your-db-username>" \
  -e DB_PASSWORD="<your-db-password>" \
  -e JWT_ISSUER="uocc" \
  -e JWT_SECRET="<strong-secret-key>" \
  -e JWT_EXP_MINUTES="60" \
  -e SERVER_PORT="8080" \
  urban-ops-app
```

### Important Notes

- The container listens on **port 8080**; the command above maps it to `localhost:8080`.
- The frontend is built at image build time with:
  - `VITE_API_BASE_URL=/api`
  - `VITE_JWT_STORAGE_KEY=auth_token`
- Because the frontend calls `/api`, there is no CORS issue as long as your backend is implemented to serve API endpoints under `/api/*`.
- `DB_URL` **must** use a hostname/IP that is reachable from inside the container (do **not** use `localhost` if MySQL runs on your host; use the host's IP or a Docker network name).
- For production, **always** override `JWT_SECRET` with a long, random secret.

---

## Accessing the App

After running the container, open:

- http://localhost:8080

The frontend should be served at `/`, and the backend API at `/api/*`.

If you encounter a 404 on page refresh for frontend routes (e.g., `/dashboard`), you may need a Spring MVC controller or WebFlux configuration to forward unknown non-API paths to `/index.html`.
