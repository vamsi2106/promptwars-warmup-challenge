---
name: gcloud-nextjs-cloudrun-deploy
description: Step-by-step skill to deploy a Next.js app to Google Cloud Run using Docker, Cloud Build, and gcloud CLI. Covers Dockerfile setup, IAM, env vars, and troubleshooting.
---

# Deploy Next.js App to Google Cloud Run

This skill walks through deploying a Next.js application to Google Cloud Run from scratch.

---

## Prerequisites

- Node.js & npm installed
- `gcloud` CLI installed (`brew install --cask google-cloud-sdk` on Mac)
- A Google Cloud project with billing enabled
- Your Next.js app is working locally (`npm run dev`)

---

## Step 1: Configure `next.config.mjs`

Add `output: 'standalone'` to produce a minimal self-contained build:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // ...other options
};
export default nextConfig;
```

---

## Step 2: Create `Dockerfile`

Create a multi-stage `Dockerfile` at the project root. Uses `node:20-alpine` for a minimal image. App listens on **PORT 8080** (required by Cloud Run).

```dockerfile
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
RUN mkdir .next
RUN chown nextjs:nodejs .next
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 8080
ENV PORT=8080
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
```

---

## Step 3: Create `.dockerignore`

> ⚠️ **Critical**: Do NOT add `public` to `.dockerignore` — it will break the Docker build.

```
node_modules
.next
.git
.env*
.env.local
README.md
Dockerfile
.dockerignore
cloudbuild.yaml
scripts
dist
out
build
cypress
.cache
coverage
*.map
*.log
```

---

## Step 4: Create `cloudbuild.yaml`

This automates build → push → deploy via Cloud Build:

```yaml
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/YOUR_APP_NAME', '.']

  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/YOUR_APP_NAME']

  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'YOUR_APP_NAME'
      - '--image'
      - 'gcr.io/$PROJECT_ID/YOUR_APP_NAME'
      - '--region'
      - 'asia-south1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'
      - '--port'
      - '8080'

images:
  - 'gcr.io/$PROJECT_ID/YOUR_APP_NAME'
```

Replace `YOUR_APP_NAME` with your service/app name (e.g., `promptwars-challenge`).

---

## Step 5: Add `deploy` script to `package.json`

```json
"scripts": {
  "deploy": "gcloud builds submit --config cloudbuild.yaml"
}
```

---

## Step 6: Authenticate & Initialize gcloud

```bash
# Install (Mac)
brew install --cask google-cloud-sdk

# Authenticate and select project
gcloud init
# Follow prompts: sign in, pick your project
```

---

## Step 7: Enable Required GCP APIs

```bash
gcloud services enable \
    run.googleapis.com \
    cloudbuild.googleapis.com \
    containerregistry.googleapis.com
```

---

## Step 8: Build & Deploy

```bash
npm run build     # Verify it builds locally first
npm run deploy    # Triggers Cloud Build: build → push → deploy
```

This takes ~3 minutes. You'll see the Service URL at the end.

---

## Step 9: Fix Public Access (IAM)

Cloud Build may show an IAM warning. Fix it with:

```bash
gcloud beta run services add-iam-policy-binding \
  --region=asia-south1 \
  --member=allUsers \
  --role=roles/run.invoker \
  YOUR_APP_NAME
```

> The first run may install the `beta` component automatically — just press `Y` when prompted.

---

## Step 10: Set Environment Variables

```bash
gcloud run services update YOUR_APP_NAME \
  --region=asia-south1 \
  --set-env-vars "KEY1=value1,KEY2=value2,KEY3=value3"
```

- **Never** commit secrets to `.env` files in the repo.
- `NEXT_PUBLIC_*` variables are baked in at **build time** — they must be set before the Docker build, or hardcoded in `cloudbuild.yaml` as build args.
- Server-side env vars (e.g., `GEMINI_API_KEY`) can be set at deploy time with `--set-env-vars`.

---

## Troubleshooting

| Error | Cause | Fix |
| :--- | :--- | :--- |
| `COPY failed: stat app/public: file does not exist` | `public` is in `.dockerignore` | Remove `public` from `.dockerignore` |
| `PERMISSION_DENIED` on `builds submit` | Account lacks Cloud Build Editor / Storage roles | Grant IAM roles in Cloud Console or use project owner account |
| `Forbidden` on service URL | `allUsers` not granted `run.invoker` | Run the IAM policy binding command in Step 9 |
| `gcloud: command not found` | gcloud CLI not installed or not in PATH | Install via `brew install --cask google-cloud-sdk` and open new terminal |

---

## Key Concepts

- **Standalone output**: `output: 'standalone'` in `next.config.mjs` bundles only the required files, making the Docker image much smaller.
- **Multi-stage build**: Keeps the final image lean — only the `runner` stage is shipped.
- **PORT 8080**: Cloud Run injects the `PORT` env var and expects the container to listen on it.
- **`$PROJECT_ID`**: Cloud Build automatically substitutes this with your GCP project ID.
