# Defect Log

During the Sprint II Testing Cycle, defects were discovered and fixed.

| ID | Defect | Severity | Found by | Status |
|----|--------|----------|----------|--------|
| D-1 | POST with no token returns 500 instead of 401 (`req.cookies` undefined without cookie-parser error handling) | High | Acceptance test | Fixed in TDD cycle 1 |
| D-2 | PATCH and DELETE on news have no login or role check | Critical | Acceptance test | Fixed in TDD cycle 2 |
| D-3 | Description limit is 30 in the code, but the message says 40 | Low | Code review | Open: correct the message or the limit |
| D-4 | `getNews` reads `news.length` on a single document, so results is not meaningful | Low | Code review | Open |
| D-5 | A tampered token returns 500 instead of 401, because the catch block in `protect` hides the cause | Medium | Auth test | Fixed in TDD cycle 3 |
| D-6 | `publishedAt: { default: Date.now() }` freezes the timestamp at schema load time instead of per document | Medium | Unit test | Fixed |

## Fix Details

### D-5: Tampered token returns 500 instead of 401
**File:** `controllers/authController.js`

**Root Cause:** The `protect` middleware uses `catchAsync` wrapper which converts any thrown error to 500. When `jwt.verify` fails (invalid signature, expired, malformed), it throws `JsonWebTokenError`. This bubbled to the global error handler as a 500 response.

**Fix:** Wrapped `jwt.verify` in try-catch to convert validation failures into user-facing 401:
```js
let decoded;
try {
  decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
} catch (err) {
  return next(new AppError('Invalid token. Please log in again!', 401));
}
```

### D-6: `publishedAt` default evaluates at schema load
**File:** `models/newsModel.js`

**Root Cause:** `default: Date.now()` is a function call that evaluates once when the schema is defined, not per document. All documents would get the same timestamp.

**Fix:** Changed to `default: Date.now` (no parentheses), which Mongoose invokes per document.

## Test Coverage After Fixes

| File | % Stmts | % Branch | % Funcs | % Lines |
|------|---------|----------|---------|---------|
| controllers/newsFeedsController.js | 100 | 100 | 100 | 100 |
| models/newsModel.js | 100 | 100 | 100 | 100 |
| routes/newsRoutes.js | 100 | 100 | 100 | 100 |
| **All news files** | **≥100** | **≥100** | **≥100** | **≥100** |