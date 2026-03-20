This is a [Next.js](https://nextjs.org) project for [KisanSetu](https://github.com/vamsi2106/promptwars-challenge).


## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Deploy to Google Cloud Run

Follow these steps to deploy **KisanSetu** to Google Cloud Run.

### 1. Enable Required APIs

Run the following command to enable the necessary Google Cloud services:

```bash
gcloud services enable \
    run.googleapis.com \
    cloudbuild.googleapis.com \
    containerregistry.googleapis.com
```

### 2. Build and Push Container to GCR

You can use Google Cloud Build to automagically build and push the container:

```bash
gcloud builds submit --tag gcr.io/$(gcloud config get-value project)/promptwars-challenge
```

Alternatively, use the `npm run deploy` script which uses the `cloudbuild.yaml` file:

```bash
npm run deploy
```

### 3. Deploy to Cloud Run

Deploy the image to Cloud Run in `asia-south1` region:

```bash
gcloud run deploy promptwars-challenge \
  --image gcr.io/$(gcloud config get-value project)/promptwars-challenge \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars "GEMINI_API_KEY=YOUR_GEMINI_API_KEY,OPENWEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY,NEXT_PUBLIC_OPENWEATHER_KEY=YOUR_NEXT_PUBLIC_OPENWEATHER_KEY"
```

### Customizing Node Environment
Make sure your environment variables are correctly set on Cloud Run using the `--set-env-vars` flag or via the Google Cloud Console.
