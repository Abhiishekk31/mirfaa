# 🎥 Loom Video Script (2-3 minutes)

Use this script as a guide for your Loom recording. Feel free to adapt to your own style!

---

## 🎬 Introduction (15 seconds)

**[Show your face/screen]**

> "Hi! I'm [Your Name], and this is my submission for the Mirfa Software Engineer Intern Challenge. I built a secure transaction system using envelope encryption with AES-256-GCM in a TurboRepo monorepo. Let me walk you through it!"

---

## 📂 Part 1: TurboRepo Configuration (30 seconds)

**[Screen share: Show VS Code with project structure]**

> "First, let's look at how TurboRepo is configured."

**[Open `turbo.json`]**

> "Here's my turbo.json. I've set up the pipeline with build, dev, test, and lint tasks. Notice that 'build' depends on building shared packages first - that's the caret here."

**[Open `pnpm-workspace.yaml`]**

> "The workspace configuration tells pnpm to manage apps and packages together. This lets the web and API apps share the crypto package seamlessly."

**[Show packages/crypto in sidebar]**

> "The crypto package contains all the encryption logic, which both the API and web app can import."

---

## 🔐 Part 2: Envelope Encryption (60 seconds)

**[Open `packages/crypto/src/encryption.ts`]**

> "Now, the most important part - envelope encryption. Let me show you how it works."

**[Scroll to `encryptTransaction` function]**

> "Step 1: We generate a random 32-byte Data Encryption Key - that's the DEK."

**[Point to `generateDEK()` call]**

> "Step 2: We encrypt the payload using the DEK with AES-256-GCM. This gives us ciphertext, a nonce, and an authentication tag."

**[Point to `aesGcmEncrypt` call]**

> "Step 3: We wrap - or encrypt - the DEK itself using a Master Key. Again with AES-256-GCM."

**[Point to second encryption]**

> "Why? Because the DEK is random and unique per transaction, but we can't store it in plaintext. So we encrypt it with the Master Key."

**[Scroll to return statement]**

> "Finally, we return everything as hex strings - the encrypted payload, the wrapped DEK, and all the nonces and authentication tags."

**[Open `decryptTransaction` function]**

> "Decryption is the reverse: unwrap the DEK, then use it to decrypt the payload. If anything's tampered, GCM's authentication tag catches it."

---

## 🚀 Part 3: Deployment & Demo (45 seconds)

**[Switch to browser with deployed app]**

> "Here's the live app deployed on Vercel."

**[Show URL in browser bar]**

> "The frontend is at [your-web-url], and it talks to the API at [your-api-url]."

**[Interact with the app]**

> "Let me encrypt a transaction. I'll enter a party ID... and a JSON payload with amount and currency."

**[Click Encrypt & Save]**

> "When I click encrypt, it calls the API, which generates a DEK, encrypts the payload, wraps the DEK, and stores everything."

**[Show encrypted record]**

> "Here's the encrypted record - you can see the hex-encoded ciphertext, nonces, and tags."

**[Click Decrypt]**

> "And when I decrypt... we get the original payload back perfectly!"

---

## 🐛 Part 4: Bug Solved (15 seconds)

**[Show code or explain verbally]**

> "One bug I ran into: during deployment, I forgot to set the MASTER_KEY environment variable in Vercel. The API kept returning 500 errors. I fixed it by adding the variable in the Vercel dashboard, and then everything worked!"

---

## 🔧 Part 5: Improvements (15 seconds)

**[Optional: show notes or just speak]**

> "If I had more time, I'd improve this by:
> - Replacing in-memory storage with PostgreSQL
> - Using AWS KMS for the Master Key instead of an environment variable
> - Adding rate limiting and caching
> - Implementing audit logs for compliance"

---

## 🎬 Conclusion (5 seconds)

> "Thanks for watching! I'm excited about the opportunity to work with Mirfa, and I'm happy to answer any questions about my implementation."

**[Smile, wave]**

---

## 📝 Recording Tips

### Before Recording
- ✅ Practice once without recording
- ✅ Close unnecessary tabs/apps
- ✅ Set browser zoom to 100%
- ✅ Enable "Do Not Disturb" mode
- ✅ Test microphone and audio
- ✅ Have code open in VS Code
- ✅ Have deployed app open in browser

### During Recording
- ✅ Speak clearly and at moderate pace
- ✅ Pause briefly between sections
- ✅ Use cursor to point at code
- ✅ Show enthusiasm and confidence
- ✅ Don't worry about being perfect - authentic is better!

### What to Show
1. **Project structure** (sidebar in VS Code)
2. **turbo.json** (TurboRepo config)
3. **encryption.ts** (crypto logic)
4. **Deployed app** (live demo)
5. **Browser devtools** (optional: show network requests)

### What NOT to Do
- ❌ Don't show your MASTER_KEY value
- ❌ Don't share sensitive environment variables
- ❌ Don't show your Vercel auth tokens
- ❌ Don't ramble or go over 3 minutes
- ❌ Don't read code line-by-line

### Loom Settings
- Resolution: 1080p recommended
- Include camera: Optional but nice
- Include system audio: Not needed
- Notifications: Off

---

## 🎯 Key Points to Hit

Make sure to mention:
1. ✅ TurboRepo monorepo structure
2. ✅ Envelope encryption concept
3. ✅ AES-256-GCM for authenticated encryption
4. ✅ How you tested it
5. ✅ How you deployed it
6. ✅ One specific bug you solved
7. ✅ Ideas for improvement

---

## Alternative Outline (if tight on time)

**30-second version per section:**

1. **Intro** (10s): "Hi, I'm [name], here's my Mirfa challenge"
2. **TurboRepo** (20s): Show structure, explain workspaces
3. **Encryption** (60s): Show code, explain envelope encryption flow
4. **Demo** (40s): Live encrypt/decrypt on deployed app
5. **Learnings** (20s): Bug + improvements
6. **Outro** (10s): "Thanks, happy to discuss!"

**Total: ~2.5 minutes**

---

## After Recording

1. ✅ Watch it once to check quality
2. ✅ Verify audio is clear
3. ✅ Ensure no sensitive info visible
4. ✅ Copy Loom link
5. ✅ Add link to README.md
6. ✅ Test link opens correctly

---

Good luck with your recording! Remember: they want to see your thinking process and understanding, not perfection. Be yourself and show your passion for building great software! 🚀
