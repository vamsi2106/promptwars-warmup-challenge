# Skill: Google Cloud — Functions & GCS

## Purpose
Use this skill when writing Google Cloud Functions or interacting with Google Cloud Storage (GCS) from a Next.js full stack app.

---

## Stack
- Next.js (App Router) as the frontend/BFF
- Google Cloud Functions (2nd gen) for heavy backend logic
- Google Cloud Storage for file uploads/downloads
- `@google-cloud/storage` SDK
- Application Default Credentials (ADC) for auth in Cloud, Service Account key for local dev

---

## Setup

```bash
npm install @google-cloud/storage
```

```env
# .env.local (local dev only)
GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
GCS_BUCKET_NAME=your-bucket-name
CLOUD_FUNCTION_URL=https://your-function-url.cloudfunctions.net/fnName
```

---

## Rules

1. **Never put GCS/Cloud credentials in client code.** All GCS operations go through Next.js Route Handlers or Cloud Functions.
2. **Use signed URLs** for giving clients temporary access to GCS objects — never expose the bucket publicly.
3. **Cloud Functions should do one thing.** Keep them single-responsibility; compose in the Next.js layer.
4. **Always set CORS on Cloud Functions** if they're called directly from the browser.
5. **Set appropriate GCS object metadata** (Content-Type, Cache-Control) on upload.
6. **Validate file type and size** before uploading — never pass raw user input to GCS.

---

## GCS Upload from Route Handler

```ts
// app/api/upload/route.ts
import { Storage } from "@google-cloud/storage";
import { NextRequest, NextResponse } from "next/server";

const storage = new Storage();
const bucket = storage.bucket(process.env.GCS_BUCKET_NAME!);

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE_MB = 10;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
    if (!ALLOWED_TYPES.includes(file.type))
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    if (file.size > MAX_SIZE_MB * 1024 * 1024)
      return NextResponse.json({ error: "File too large" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `uploads/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
    const gcsFile = bucket.file(filename);

    await gcsFile.save(buffer, {
      metadata: { contentType: file.type },
    });

    return NextResponse.json({ path: filename });
  } catch (err) {
    console.error("GCS upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
```

---

## Generate a Signed URL (read access)

```ts
const [url] = await bucket.file(filename).getSignedUrl({
  action: "read",
  expires: Date.now() + 15 * 60 * 1000, // 15 minutes
});
```

---

## Calling a Cloud Function from Next.js

```ts
// app/api/process/route.ts
export async function POST(req: NextRequest) {
  const body = await req.json();

  const response = await fetch(process.env.CLOUD_FUNCTION_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Function failed" }, { status: 502 });
  }

  const data = await response.json();
  return NextResponse.json(data);
}
```

---

## Cloud Function Template (2nd Gen)

```ts
// functions/src/index.ts
import { http } from "@google-cloud/functions-framework";

http("processData", async (req, res) => {
  // CORS
  res.set("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", "POST");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).send("");
  }

  try {
    const { input } = req.body;
    if (!input) return res.status(400).json({ error: "Missing input" });

    // your logic here
    const result = { processed: input };

    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal error" });
  }
});
```

---

## Common Mistakes to Avoid
- Don't use `storage.bucket().makePublic()` in hackathon code — it fails scoring security checks.
- Don't hardcode bucket names or function URLs in source — always use env vars.
- Don't forget to handle `OPTIONS` preflight in Cloud Functions called from the browser.
