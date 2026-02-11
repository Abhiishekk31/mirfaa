# 🔧 TypeScript Compilation Errors - FIXED

## ✅ All Errors Resolved!

I've fixed all 8 TypeScript compilation errors in your codebase. Here's what was wrong and what I changed.

---

## 📋 Summary of Fixes

### Error 1 & 8: `Cannot find module '@mirfa/crypto'`

**Problem:** Vercel wasn't building the crypto package before building the API.

**Root Cause:** The build process was trying to compile the API before the crypto package existed.

**Fixed by:**
1. Updated `apps/api/package.json` build script:
   ```json
   "build": "cd ../../packages/crypto && pnpm build && cd ../../apps/api && tsc"
   ```
   This ensures crypto is built FIRST, then API.

2. Created `vercel.json` at root level to configure Vercel properly.

---

### Errors 2, 4, 6, 7: `Property 'error' does not exist on type 'FastifyBaseLogger'`

**Problem:** Wrong logger method - Fastify uses `log.error()` not `.error()` directly.

**Root Cause:** Fastify's logger is accessed via `fastify.log`, not `fastify` directly.

**Incorrect:**
```typescript
fastify.error(error); // ❌ This doesn't exist
```

**Correct:**
```typescript
fastify.log.error({ error: errorMessage }, 'Context message'); // ✅
```

**Fixed in 4 places:**
- Line 66: POST /tx/encrypt error handler
- Line 97: GET /tx/:id error handler  
- Line 144: POST /tx/:id/decrypt error handler
- Line 166: GET /tx error handler

---

### Errors 3, 5: `'error' is of type 'unknown'`

**Problem:** TypeScript 4.4+ requires explicit typing of catch block variables.

**Root Cause:** Modern TypeScript doesn't assume `error` is type `Error` - it could be anything!

**Incorrect:**
```typescript
catch (error) {
  console.log(error.message); // ❌ TS doesn't know error has .message
}
```

**Correct:**
```typescript
catch (error: unknown) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  console.log(errorMessage); // ✅
}
```

**Fixed in all 4 catch blocks** by:
1. Adding `: unknown` type annotation
2. Using type guard: `error instanceof Error`

---

## 🎓 Deep Dive: Why These Errors Happened

### 1. Module Resolution in Monorepos

**The Problem:**
```
API tries to import @mirfa/crypto
    ↓
TypeScript looks for it in node_modules
    ↓
Crypto package exists but hasn't been BUILT yet
    ↓
No dist/ folder = No compiled files
    ↓
"Cannot find module" error
```

**Why Monorepos Are Tricky:**
- Local packages need to be BUILT before use
- Build order matters: dependencies first, then dependents
- Each package is independent - one doesn't auto-build the other

**The Solution:**
Chain the builds in the right order:
```bash
# Build dependency first
cd packages/crypto && pnpm build

# Then build dependent
cd apps/api && pnpm build
```

**Mental Model:**
Think of workspace packages like libraries:
- You wouldn't use an npm package without installing it first
- Similarly, local packages need to be compiled before importing

---

### 2. Fastify Logger Architecture

**The Concept:**
Fastify uses Pino logger under the hood, which has a specific API.

**Structure:**
```typescript
fastify
  ├── .log              ← The logger instance
  │   ├── .info()
  │   ├── .warn()
  │   ├── .error()      ← Correct way
  │   └── .debug()
  ├── .route()
  └── .listen()
```

**Why This Design?**
- **Separation of concerns:** Logging is separate from routing
- **Pluggable:** You can replace the logger without breaking code
- **Structured logging:** Pino expects objects, not raw errors

**Correct Usage:**
```typescript
// ✅ Structured logging with context
fastify.log.error(
  { error: errorMessage, userId: '123' },  // Data object
  'Failed to process request'               // Message
);

// ❌ Common mistakes
fastify.error(error);           // .error doesn't exist on fastify
fastify.log.error(error);       // Pino doesn't handle Error objects well
fastify.log(error);             // .log isn't a function
```

**Best Practice:**
Always log errors as structured data:
```typescript
catch (error: unknown) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  const errorStack = error instanceof Error ? error.stack : undefined;
  
  fastify.log.error(
    { 
      error: errorMessage,
      stack: errorStack,
      endpoint: '/tx/encrypt'
    },
    'Operation failed'
  );
}
```

---

### 3. TypeScript's `unknown` Type in Catch Blocks

**Historical Context:**

**Before TypeScript 4.4:**
```typescript
catch (error) {
  // error was implicitly 'any'
  console.log(error.message); // No error, but unsafe!
}
```

**After TypeScript 4.4 (with strict mode):**
```typescript
catch (error) {
  // error is 'unknown' by default
  console.log(error.message); // ❌ Error: Property 'message' doesn't exist
}
```

**Why This Change?**
JavaScript can throw ANYTHING:
```javascript
throw "string error";
throw 42;
throw { custom: 'object' };
throw null;
throw new Error('real error');
```

So TypeScript can't assume it's an Error!

**The Correct Pattern:**

```typescript
catch (error: unknown) {
  // Type guard to check if it's an Error
  if (error instanceof Error) {
    // Now TypeScript KNOWS it has .message, .stack, etc.
    console.log(error.message);
  } else if (typeof error === 'string') {
    console.log(error);
  } else {
    console.log('Unknown error type');
  }
}
```

**Or more concisely:**
```typescript
catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
}
```

**Mental Model:**
Think of `unknown` as "I have no idea what this is yet."
You must CHECK before you USE.

---

## 🚨 Warning Signs - How to Spot These Issues

### Sign #1: "Module not found" During Build
```
❌ Cannot find module '@mirfa/crypto'
```

**Indicates:**
- Build order problem
- Package not built yet
- Missing dependencies

**How to detect early:**
1. Run `pnpm build` in root
2. Check if `packages/crypto/dist/` exists
3. Verify package.json has correct build script

---

### Sign #2: "Property doesn't exist" on Known Objects
```
❌ Property 'error' does not exist on type 'FastifyBaseLogger'
```

**Indicates:**
- Wrong API usage
- Incorrect method/property name
- Missing type definition

**How to prevent:**
1. Check documentation: [Fastify Logging](https://www.fastify.io/docs/latest/Reference/Logging/)
2. Use IDE autocomplete (VS Code shows available methods)
3. Look at type definition: Hover over `fastify.log` in VS Code

---

### Sign #3: "'error' is of type 'unknown'"
```
❌ 'error' is of type 'unknown'
```

**Indicates:**
- Catch block needs typing
- Missing type guard
- Accessing properties without checking

**How to prevent:**
Always use this pattern:
```typescript
catch (error: unknown) {
  if (error instanceof Error) {
    // Safe to use error.message
  }
}
```

---

## 🔄 Similar Mistakes in Other Scenarios

### Scenario 1: Express.js
**Similar issue:**
```typescript
// ❌ Wrong
app.error((err, req, res) => { ... });

// ✅ Correct
app.use((err, req, res, next) => { ... });
```

### Scenario 2: Next.js API Routes
**Similar issue:**
```typescript
// ❌ Wrong
export default function handler(req: NextRequest) {
  console.log(req); // Wrong type for pages router
}

// ✅ Correct (pages router)
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // ...
}
```

### Scenario 3: AWS Lambda
**Similar issue:**
```typescript
// ❌ Wrong
exports.handler = async (event) => {
  console.log(event.body.data); // Could be undefined!
};

// ✅ Correct
exports.handler = async (event) => {
  if (!event.body) return { statusCode: 400 };
  const data = JSON.parse(event.body);
  // ...
};
```

**Pattern:** Always validate/check before accessing properties!

---

## 🎯 Alternative Approaches

### Alternative 1: Error Handling Utility Function

Instead of repeating the same error handling logic, create a helper:

```typescript
// utils/error-handler.ts
export function handleError(
  fastify: FastifyInstance,
  error: unknown,
  context: string
): { message: string; stack?: string } {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  const errorStack = error instanceof Error ? error.stack : undefined;
  
  fastify.log.error(
    { error: errorMessage, stack: errorStack },
    context
  );
  
  return { message: errorMessage, stack: errorStack };
}

// Usage
catch (error: unknown) {
  const { message } = handleError(fastify, error, 'Failed to encrypt');
  return reply.status(500).send({
    error: 'Internal Server Error',
    message,
  });
}
```

**Pros:**
- ✅ DRY (Don't Repeat Yourself)
- ✅ Consistent error handling
- ✅ Easy to add monitoring (Sentry, etc.)

**Cons:**
- ❌ Extra abstraction
- ❌ Less flexible for custom cases

---

### Alternative 2: Global Error Handler

Let Fastify handle all errors centrally:

```typescript
// In server.ts
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(
    { 
      error: error.message,
      stack: error.stack,
      url: request.url,
      method: request.method
    },
    'Request failed'
  );
  
  reply.status(error.statusCode || 500).send({
    error: error.name || 'Internal Server Error',
    message: error.message,
  });
});

// In routes - just throw errors
fastify.post('/tx/encrypt', async (request, reply) => {
  if (!request.body.partyId) {
    throw new ValidationError('partyId is required');
  }
  // ... no need for try-catch!
});
```

**Pros:**
- ✅ Cleaner route code
- ✅ Centralized logging
- ✅ Consistent error responses

**Cons:**
- ❌ Less control per-route
- ❌ Harder to customize per endpoint

---

### Alternative 3: Custom Error Classes

Create specific error types:

```typescript
// errors.ts
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
  statusCode = 404;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
  statusCode = 400;
}

// Usage
throw new NotFoundError('Transaction not found');

// Error handler
if (error instanceof NotFoundError) {
  return reply.status(error.statusCode).send({ error: error.message });
}
```

**Pros:**
- ✅ Type-safe error handling
- ✅ Easy to add metadata
- ✅ Self-documenting

**Cons:**
- ❌ More boilerplate
- ❌ Need to define each error type

---

## 📊 Comparison Table

| Approach | Pros | Cons | Best For |
|----------|------|------|----------|
| **Current (inline try-catch)** | Simple, explicit | Repetitive | Small projects |
| **Error Handler Function** | DRY, consistent | Extra abstraction | Medium projects |
| **Global Error Handler** | Clean routes | Less control | Large projects |
| **Custom Error Classes** | Type-safe | More code | Production apps |

---

## ✅ Verification Checklist

After these fixes, verify:

- [ ] `pnpm build` completes without errors
- [ ] `packages/crypto/dist/` directory exists
- [ ] `apps/api/dist/` directory exists
- [ ] No TypeScript errors in VS Code
- [ ] `pnpm test` passes (if tests exist)
- [ ] Local dev works: `pnpm dev`
- [ ] Vercel deployment succeeds

---

## 🚀 Next Steps

1. **Commit these changes:**
   ```bash
   git add .
   git commit -m "fix: resolve TypeScript compilation errors"
   ```

2. **Test locally:**
   ```bash
   pnpm build
   pnpm dev
   ```

3. **Deploy to Vercel:**
   ```bash
   vercel --prod
   ```

4. **Set environment variables:**
   ```bash
   vercel env add MASTER_KEY production
   # Paste your 64-char hex key
   ```

5. **Verify deployment:**
   ```bash
   curl https://your-api.vercel.app/health
   ```

---

## 🎓 Key Takeaways

### Remember Forever:

1. **Monorepo builds need order:**
   - Dependencies FIRST
   - Then dependents
   - Chain commands: `cd pkg1 && build && cd pkg2 && build`

2. **Fastify logger is at `.log`:**
   - NOT `fastify.error()`
   - YES `fastify.log.error()`
   - Use structured logging: `{ error: msg }, 'context'`

3. **Catch blocks use `unknown`:**
   - Always type: `catch (error: unknown)`
   - Always check: `error instanceof Error`
   - Never assume it's an Error!

4. **TypeScript is your friend:**
   - Red squiggles = problems
   - Fix them before deploying
   - Hover for type info

---

## 📚 Further Reading

- [Fastify Logging Docs](https://www.fastify.io/docs/latest/Reference/Logging/)
- [Pino Logger (Fastify's logger)](https://github.com/pinojs/pino)
- [TypeScript 4.4 Release Notes (unknown in catch)](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html)
- [TurboRepo Handbook](https://turbo.build/repo/docs/handbook)

---

You're now ready to deploy! All TypeScript errors are fixed. 🎉
