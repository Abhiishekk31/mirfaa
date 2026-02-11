# ✅ Mirfa Challenge Checklist

Track your progress through the challenge.

## 📦 Phase 1: Setup & Configuration

- [ ] Clone/extract the project
- [ ] Install pnpm (`npm install -g pnpm`)
- [ ] Run `pnpm install` at root
- [ ] Generate Master Key (`node scripts/generate-master-key.js`)
- [ ] Create `apps/api/.env` with MASTER_KEY
- [ ] Create `apps/web/.env.local` with API URL
- [ ] Build crypto package (`cd packages/crypto && pnpm build`)
- [ ] Verify health check: `curl http://localhost:3001/health`

**Milestone:** ✅ Local development environment is working

---

## 🔐 Phase 2: Understanding the Encryption

- [ ] Read `packages/crypto/src/encryption.ts`
- [ ] Understand the `encryptTransaction` function
  - [ ] DEK generation (32 random bytes)
  - [ ] Payload encryption with DEK
  - [ ] DEK wrapping with Master Key
  - [ ] Storing all components as hex
- [ ] Understand the `decryptTransaction` function
  - [ ] Unwrap DEK with Master Key
  - [ ] Decrypt payload with unwrapped DEK
  - [ ] Validate and parse result
- [ ] Review the data model (`TxSecureRecord` type)
- [ ] Understand why envelope encryption is used

**Milestone:** ✅ You can explain envelope encryption to someone

---

## 🧪 Phase 3: Testing

- [ ] Run test suite: `pnpm test`
- [ ] Verify all 8 tests pass
- [ ] Review test cases in `packages/crypto/tests/encryption.test.ts`
- [ ] Test manually with curl:
  - [ ] POST /tx/encrypt - create transaction
  - [ ] GET /tx/:id - fetch transaction
  - [ ] POST /tx/:id/decrypt - decrypt transaction
- [ ] Test frontend UI:
  - [ ] Encrypt a simple payload
  - [ ] Fetch the record
  - [ ] Decrypt and verify
- [ ] Test with complex payload (nested objects, arrays)
- [ ] Test error cases (invalid JSON, missing fields)

**Milestone:** ✅ All tests pass and you understand what they verify

---

## 🎨 Phase 4: Frontend Development

- [ ] Review Next.js app structure (`apps/web/src/app/page.tsx`)
- [ ] Understand the state management (useState hooks)
- [ ] Test all user flows:
  - [ ] Input validation
  - [ ] Encryption flow
  - [ ] Fetch flow
  - [ ] Decryption flow
  - [ ] Error handling and display
- [ ] Verify responsive design (try different screen sizes)
- [ ] Test edge cases:
  - [ ] Empty payload
  - [ ] Invalid JSON
  - [ ] Very large payload

**Milestone:** ✅ Frontend is fully functional

---

## 🚀 Phase 5: Deployment

### Backend (API)
- [ ] Read DEPLOYMENT.md thoroughly
- [ ] Sign up for Vercel account
- [ ] Install Vercel CLI: `npm i -g vercel`
- [ ] Navigate to `apps/api`
- [ ] Run `vercel --prod`
- [ ] Set MASTER_KEY in Vercel dashboard
- [ ] Set CORS_ORIGIN to frontend URL
- [ ] Test deployed API:
  - [ ] `curl https://your-api.vercel.app/health`
  - [ ] Test encrypt endpoint
  - [ ] Test decrypt endpoint
- [ ] Save API URL

### Frontend (Web)
- [ ] Navigate to `apps/web`
- [ ] Run `vercel --prod`
- [ ] Set NEXT_PUBLIC_API_URL to deployed API
- [ ] Test deployed frontend:
  - [ ] Open in browser
  - [ ] Test full encrypt/decrypt flow
  - [ ] Verify no CORS errors
  - [ ] Test on mobile device
- [ ] Save Web URL

**Milestone:** ✅ Both apps are live and working

---

## 🎥 Phase 6: Loom Video

- [ ] Read LOOM_SCRIPT.md
- [ ] Practice walkthrough (dry run)
- [ ] Prepare environment:
  - [ ] Close unnecessary apps
  - [ ] Open VS Code with project
  - [ ] Open deployed app in browser
  - [ ] Enable Do Not Disturb
- [ ] Record video (2-3 minutes):
  - [ ] Introduction (who you are)
  - [ ] TurboRepo configuration walkthrough
  - [ ] Envelope encryption explanation
  - [ ] Code walkthrough (`encryption.ts`)
  - [ ] Live demo of deployed app
  - [ ] Bug you solved
  - [ ] Potential improvements
  - [ ] Conclusion
- [ ] Watch recording to verify quality
- [ ] Check that no sensitive info is visible
- [ ] Upload to Loom
- [ ] Add link to README.md

**Milestone:** ✅ Video is recorded and linked

---

## 📝 Phase 7: Documentation Review

- [ ] Update README.md with:
  - [ ] Your name
  - [ ] Deployed URLs (API and Web)
  - [ ] Loom video link
  - [ ] Any additional notes
- [ ] Verify all documentation is accurate
- [ ] Check all links work
- [ ] Review code comments
- [ ] Ensure .env files are in .gitignore
- [ ] Clean up any console.logs or debug code

**Milestone:** ✅ Documentation is complete

---

## 🔍 Phase 8: Final Review

- [ ] Re-run all tests: `pnpm test`
- [ ] Test local development: `pnpm dev`
- [ ] Test production builds: `pnpm build`
- [ ] Verify deployed API works
- [ ] Verify deployed frontend works
- [ ] Test full encrypt/decrypt flow on production
- [ ] Check Loom video accessibility
- [ ] Prepare to explain:
  - [ ] Why envelope encryption?
  - [ ] How does AES-GCM work?
  - [ ] What is the DEK?
  - [ ] Why use a Master Key?
  - [ ] How do you validate data?
  - [ ] What would you improve?

**Milestone:** ✅ Everything works end-to-end

---

## 📧 Phase 9: Submission

- [ ] Create GitHub repository (optional but recommended)
- [ ] Push code to GitHub
- [ ] Verify .gitignore excludes:
  - [ ] .env files
  - [ ] node_modules
  - [ ] .next
  - [ ] dist
- [ ] Prepare submission package:
  - [ ] Code repository link OR zip file
  - [ ] Deployed API URL
  - [ ] Deployed Frontend URL
  - [ ] Loom video link
  - [ ] README.md with all info
- [ ] Double-check all URLs are accessible
- [ ] Submit to Mirfa

**Milestone:** ✅ Challenge submitted!

---

## 🎯 Bonus Items (Optional)

- [ ] Add database storage (PostgreSQL/MongoDB)
- [ ] Implement API key authentication
- [ ] Add rate limiting
- [ ] Create additional test cases
- [ ] Add TypeScript strict mode fixes
- [ ] Implement master key rotation
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Create CI/CD pipeline
- [ ] Add monitoring/logging (Sentry, DataDog)
- [ ] Implement caching layer (Redis)

---

## 📊 Time Tracking (Optional)

| Phase | Estimated | Actual | Notes |
|-------|-----------|--------|-------|
| Setup | 30 min | ___ | |
| Understanding Crypto | 1 hr | ___ | |
| Testing | 1 hr | ___ | |
| Frontend | 1 hr | ___ | |
| Deployment | 1 hr | ___ | |
| Loom Video | 30 min | ___ | |
| Documentation | 30 min | ___ | |
| Final Review | 30 min | ___ | |
| **Total** | **6-7 hrs** | ___ | |

---

## ✨ Tips for Success

1. **Don't rush** - Take time to understand each component
2. **Test frequently** - Run tests after each change
3. **Document as you go** - Add notes about bugs you fix
4. **Ask for help** - Use Google, StackOverflow, ChatGPT
5. **Be authentic** - In your video, show your real thinking
6. **Stay organized** - Use this checklist to track progress
7. **Take breaks** - This is a marathon, not a sprint
8. **Have fun!** - This is real engineering work

---

## 🆘 Getting Stuck?

If you're stuck on any item:

1. Check the relevant documentation:
   - QUICKSTART.md - Setup issues
   - TESTING.md - Testing problems
   - DEPLOYMENT.md - Deployment issues
   - LOOM_SCRIPT.md - Video help

2. Review the code comments in:
   - `packages/crypto/src/encryption.ts`
   - `apps/api/src/routes/transactions.ts`
   - `apps/web/src/app/page.tsx`

3. Common issues are documented in each guide

4. Search for error messages online

5. Remember: The challenge allows using AI tools!

---

**Current Status**: ___/90 items completed

**Last Updated**: ___________

**Notes**:
_______________________________________________
_______________________________________________
_______________________________________________

---

Good luck! You've got this! 🚀
