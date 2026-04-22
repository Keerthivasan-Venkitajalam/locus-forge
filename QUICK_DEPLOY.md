# Quick Deploy Guide - 5 Minutes

## Step 1: Create Neon Database (2 minutes)

1. Go to https://neon.tech
2. Click "Sign Up" (use GitHub for fastest signup)
3. Click "Create Project"
4. Name it "locus-forge"
5. Select region closest to you
6. Click "Create Project"
7. **COPY the connection string** - it looks like:
   ```
   postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb
   ```

## Step 2: Deploy to Vercel (3 minutes)

1. Go to https://vercel.com/new
2. Import your GitHub repository: `t0k1t00/locus-forge`
3. Click "Deploy" (don't add env vars yet)
4. Wait for build to complete
5. Click "Continue to Dashboard"
6. Go to "Settings" → "Environment Variables"
7. Add these variables:

```
DATABASE_URL = postgresql://... (paste from Neon)
JWT_SECRET = locus-forge-production-secret-2026
```

8. Click "Redeploy" from the Deployments tab

## Step 3: Initialize Database (30 seconds)

After deployment completes, visit:
```
https://your-app.vercel.app/api/db/init
```

You should see: `{"message":"Database initialized successfully"}`

## Step 4: Test It! (30 seconds)

1. Visit your app: `https://your-app.vercel.app`
2. Click "Sign Up"
3. Create an account
4. You're in!

## Done! 🎉

Your app is now live with a real database.

## Optional: Add AI Features

To enable Real AI Mode, add these to Vercel environment variables:

```
E2B_API_KEY = (get from https://e2b.dev)
FIRECRAWL_API_KEY = (get from https://firecrawl.dev)
OPENAI_API_KEY = (get from https://platform.openai.com)
```

Then redeploy.

## Troubleshooting

**"Database initialized successfully" but can't sign up?**
- Check Vercel logs for errors
- Verify DATABASE_URL is correct
- Make sure JWT_SECRET is set

**Build fails?**
- Check you're using Node.js 18+
- Verify all dependencies installed

**Can't access /api/db/init?**
- Try POST request: `curl -X POST https://your-app.vercel.app/api/db/init`
- Check Vercel function logs
