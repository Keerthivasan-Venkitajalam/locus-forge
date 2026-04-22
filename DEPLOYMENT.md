# Locus Forge Deployment Guide

## Database Setup (Neon Postgres)

1. Go to [neon.tech](https://neon.tech) and create a free account
2. Create a new project
3. Copy the connection string (starts with `postgresql://`)
4. Add it to your Vercel environment variables as `DATABASE_URL`

## Vercel Deployment

### Option 1: Via Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your `locus-forge` repository from GitHub
4. Configure environment variables:

```
DATABASE_URL=postgresql://...  (from Neon)
JWT_SECRET=your-secret-key-here
E2B_API_KEY=your-e2b-key
FIRECRAWL_API_KEY=your-firecrawl-key
OPENAI_API_KEY=your-openai-key
LOCUS_API_KEY=your-locus-key
BUILDWITHLOCUS_API_KEY=your-buildwithlocus-key
BASE_RPC_URL=https://mainnet.base.org
AGENT_WALLET_ADDRESS=0x5677eebe6e008fc6a0c83e94b374a551d44ee8cf
ESCROW_AGENT_PRIVATE_KEY=your-private-key (optional, for real on-chain payments)
```

5. Click "Deploy"
6. After deployment, visit `https://your-app.vercel.app/api/db/init` to initialize the database

### Option 2: Via CLI

**Note**: Hobby plan has a limit of 12 serverless functions. You may need to upgrade to Pro plan or consolidate API endpoints.

```bash
vercel --prod
```

## Post-Deployment

1. Initialize the database by calling the init endpoint:
```bash
curl -X POST https://your-app.vercel.app/api/db/init
```

2. Test authentication:
```bash
curl -X POST https://your-app.vercel.app/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

## Troubleshooting

### "No more than 12 Serverless Functions" Error

You have too many API endpoints for the Hobby plan. Solutions:

1. **Upgrade to Pro Plan** ($20/month) - Recommended for production
2. **Consolidate API endpoints** - Combine multiple endpoints into single functions
3. **Deploy backend separately** - Use Render, Railway, or Fly.io for the API layer

### Database Connection Issues

- Ensure `DATABASE_URL` is set in Vercel environment variables
- Check that Neon database is active and accessible
- Verify the connection string format: `postgresql://user:password@host/database`

### Build Failures

- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility (18+)

## Alternative Deployment: Render

If you prefer to avoid Vercel's function limits:

1. Create account at [render.com](https://render.com)
2. Create new Web Service
3. Connect your GitHub repository
4. Set build command: `npm install && npm run build`
5. Set start command: `npm run preview`
6. Add environment variables (same as above)
7. Deploy

## Production Checklist

- [ ] Database created and initialized
- [ ] All environment variables configured
- [ ] JWT_SECRET set to a strong random value
- [ ] API keys added for E2B, Firecrawl, AI providers
- [ ] Locus API keys configured
- [ ] Agent wallet funded (if using real on-chain payments)
- [ ] Test signup/signin flow
- [ ] Test agent execution in Real AI Mode
- [ ] Verify on-chain transactions on BaseScan

## Support

For issues, check:
- Vercel deployment logs
- Neon database logs
- Browser console for frontend errors
- Network tab for API call failures
