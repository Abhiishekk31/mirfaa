# 🚀 Deployment Guide

Complete guide to deploying the Mirfa Secure Transactions app to Vercel.

## Prerequisites

- [Vercel Account](https://vercel.com/signup)
- [Vercel CLI](https://vercel.com/cli) installed (`npm i -g vercel`)
- A generated Master Key

## Step 1: Generate Master Key

```bash
node scripts/generate-master-key.js
```

Save this key securely - you'll need it for deployment!

## Step 2: Deploy API (Backend)

### Option A: Using Vercel CLI

```bash
# Navigate to API directory
cd apps/api

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# When prompted:
# - Link to existing project? → No (first time)
# - Project name? → mirfa-api (or your choice)
# - Directory? → Press enter (current directory)
```

### Option B: Using Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your Git repository
3. Configure:
   - **Framework Preset**: Other
   - **Root Directory**: `apps/api`
   - **Build Command**: `pnpm build`
   - **Output Directory**: `dist`
   - **Install Command**: `pnpm install`

### Set Environment Variables (Critical!)

In Vercel dashboard or CLI:

```bash
# Using CLI
vercel env add MASTER_KEY production

# Or in Vercel Dashboard:
# Settings → Environment Variables → Add
```

Required environment variables:
- `MASTER_KEY`: Your generated 64-character hex key
- `CORS_ORIGIN`: Your frontend URL (e.g., `https://your-app.vercel.app`)

**Note your API URL** (e.g., `https://mirfa-api.vercel.app`)

## Step 3: Deploy Web (Frontend)

### Option A: Using Vercel CLI

```bash
# Navigate to web directory
cd apps/web

# Deploy to production
vercel --prod

# When prompted:
# - Link to existing project? → No (first time)
# - Project name? → mirfa-web (or your choice)
# - Directory? → Press enter (current directory)
```

### Option B: Using Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your Git repository
3. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `apps/web`
   - **Build Command**: `pnpm build`
   - **Output Directory**: `.next`
   - **Install Command**: `pnpm install`

### Set Environment Variables

```bash
# Using CLI
vercel env add NEXT_PUBLIC_API_URL production

# Value should be your API URL from Step 2
# Example: https://mirfa-api.vercel.app
```

## Step 4: Verify Deployment

### Test API

```bash
# Health check
curl https://your-api-url.vercel.app/health

# Should return: {"status":"ok","timestamp":"..."}
```

### Test Encryption Flow

```bash
# Encrypt a transaction
curl -X POST https://your-api-url.vercel.app/tx/encrypt \
  -H "Content-Type: application/json" \
  -d '{"partyId":"party_123","payload":{"amount":100,"currency":"AED"}}'

# Save the returned "id" value

# Fetch encrypted record
curl https://your-api-url.vercel.app/tx/<ID>

# Decrypt
curl -X POST https://your-api-url.vercel.app/tx/<ID>/decrypt
```

### Test Frontend

1. Open `https://your-web-url.vercel.app`
2. Enter party ID and payload
3. Click "Encrypt & Save"
4. Click "Decrypt"
5. Verify original payload is recovered

## Troubleshooting

### Issue: "MASTER_KEY environment variable not set"

**Solution:** 
- Verify environment variable is set in Vercel dashboard
- Redeploy: `vercel --prod`

### Issue: CORS errors in frontend

**Solution:**
- Set `CORS_ORIGIN` environment variable in API to your frontend URL
- Or set to `*` for testing (not recommended for production)

### Issue: "Failed to fetch" in frontend

**Solution:**
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check API is deployed and accessible
- Verify CORS is configured

### Issue: Build fails with "Cannot find module @mirfa/crypto"

**Solution:**
- Ensure you're using pnpm (not npm/yarn)
- Run `pnpm install` at root level first
- Verify `pnpm-workspace.yaml` is present

## Production Checklist

Before going to production, ensure:

- ✅ Master Key is stored securely (not in code)
- ✅ CORS is restricted to your frontend domain
- ✅ Environment variables are set in Vercel
- ✅ Both deployments are successful
- ✅ Health checks pass
- ✅ Encrypt/decrypt flow works
- ✅ Error handling is tested
- ✅ Monitoring/logging is configured

## Environment Variables Reference

### API (`apps/api`)
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `MASTER_KEY` | ✅ Yes | 64-char hex key | `0a1b2c...` |
| `PORT` | ❌ No | Server port | `3001` |
| `CORS_ORIGIN` | ⚠️ Recommended | Allowed origins | `https://app.com` |
| `NODE_ENV` | ❌ No | Environment | `production` |
| `LOG_LEVEL` | ❌ No | Logging level | `info` |

### Web (`apps/web`)
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | ✅ Yes | API endpoint | `https://api.vercel.app` |

## Continuous Deployment

### Automatic Deployments

Connect your repository to Vercel for automatic deployments:

1. Go to Vercel dashboard
2. Connect your GitHub/GitLab repository
3. Configure build settings as above
4. Every push to main will auto-deploy

### Preview Deployments

Vercel automatically creates preview deployments for:
- Pull requests
- Non-main branches

Test your changes before merging!

## Advanced: Custom Domain

1. Go to Vercel dashboard → Your project → Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Update `NEXT_PUBLIC_API_URL` and `CORS_ORIGIN` accordingly

## Monitoring

Set up monitoring:

1. **Vercel Analytics**: Enable in project settings
2. **Vercel Logs**: Monitor in dashboard → Logs
3. **Error Tracking**: Consider Sentry integration
4. **Uptime Monitoring**: Use UptimeRobot or similar

## Rollback

If deployment fails:

```bash
# Rollback to previous deployment
vercel rollback <deployment-url>

# Or in dashboard:
# Deployments → Three dots → Promote to Production
```

## Support

If you encounter issues:
1. Check Vercel logs in dashboard
2. Verify all environment variables
3. Test locally first: `pnpm dev`
4. Check Vercel status: [status.vercel.com](https://status.vercel.com)

---

## Next Steps After Deployment

1. 📝 Update README with live URLs
2. 🎥 Record Loom video showing:
   - Live demo of the app
   - Code walkthrough
   - Architecture explanation
   - Deployment process
3. 📧 Submit to Mirfa team

Good luck! 🚀
