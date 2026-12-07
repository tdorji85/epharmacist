# E-Pharmacist

An online web portal for Bhutan that enables patients and caregivers to set medical reminders, seek medical opinions from verified pharmacists, and stay informed on health news and disease outbreaks.

Developed for **CSF202 – Agile Software Engineering Practice**.

---

## Sprint I: Account SignUp — Implemented Features

This implementation fulfills all requirements across **Practicals 3 through 7**:

### 1. Architecture & Setup (Practicals 3 & 4)
- **MVC Architecture**: Segregated into `models/`, `views/`, `controllers/`, `routes/`, and `utils/`.
- **Server Entry**: Split between `server.js` (database connection & listener) and `app.js` (middleware & routes).
- **Environment Configuration**: Secrets and endpoints loaded from `config.env` using `dotenv`.
- **Database**: Mongoose connection configured for both **local MongoDB** (`mongodb://127.0.0.1:27017/epharmacist`) and **MongoDB Atlas** (cloud).

### 2. User Model & Data Security (Practicals 4 & 5)
- **Schema Fields**: `name`, `email` (unique, lowercase, validator check), `role` (`user`, `pharmacist`, `sme`, `admin`), `photo`, `password`, `passwordConfirm`.
- **Password Hashing**: `bcryptjs` hashing with a cost factor of 12 via Mongoose pre-`save` middleware.
- **Update Hook**: Pre-`findOneAndUpdate` hook to ensure passwords remain hashed on updates.
- **Instance Methods**: `correctPassword()` for timing-safe bcrypt comparison; `changedPasswordAfter()` for token invalidation.
- **Password Masking**: Password field set to `select: false` so hashes are never exposed.

### 3. Authentication & Authorization (Practicals 5, 6 & 7)
- **JWT**: Signed using `jsonwebtoken` with `JWT_SECRET` and `JWT_EXPIRES_IN`.
- **HTTP-only Cookie**: Tokens attached via `res.cookie('jwt', ...)` with `httpOnly: true` to mitigate XSS.
- **Error Handling**: Custom `AppError` class and global `errorController` distinguishing operational vs. programming errors.
- **Protect Middleware**: Checks Bearer token or `jwt` cookie, verifies signature, confirms user existence, and attaches `req.user`.
- **User Update APIs**:
  - `PATCH /api/v1/users/updateMe`: Update name/email with **Multer** photo upload.
  - `PATCH /api/v1/users/updateMyPassword`: Secure password rotation requiring current password verification.
  - `GET /api/v1/users/logout`: Clears the JWT cookie.

### 4. Front-End (Practicals 5, 6 & 7)
- Four complete views served from `/views`:
  - `dashboard.html` (`/`): Dynamic hero & nav links reflecting login state.
  - `login.html` (`/login`): Clean authentication form with client-side Axios integration.
  - `signup.html` (`/signup`): Registration with role selection and password confirmation.
  - `myprofile.html` (`/me`): Protected view; photo upload preview, profile updates, password change, and role-based side navigation (`admin`, `sme`, `pharmacist`, `user`).
- Client-side modules: `alert.js`, `cookies.js`, `login.js`, `signup.js`, `dashboard.js`, `myprofile.js`.

---

## Quick Start

### Inside Dev Container (Recommended)
The dev container runs both the Node.js environment and MongoDB.

```bash
# 1. Start the server with hot-reload
npm start

# 2. Run automated verification tests
node test-suite.js
```

The application runs on `http://localhost:4001`.

### Local / Host Setup
```bash
# Install dependencies
npm install

# Make sure MongoDB is running locally, then:
npm start
```

---

## API Reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/v1/users/signup` | Public | Register new user |
| `POST` | `/api/v1/users/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/v1/users/logout` | Public | Clear JWT cookie |
| `GET` | `/api/v1/users/me` | Protected | Get current user profile |
| `PATCH` | `/api/v1/users/updateMe` | Protected | Update profile data & photo |
| `PATCH` | `/api/v1/users/updateMyPassword` | Protected | Update password |
| `GET` | `/api/v1/users` | Protected | List all users (admin) |
| `GET` | `/api/v1/users/:id` | Protected | Get user by ID |
| `PATCH` | `/api/v1/users/:id` | Protected | Update user |
| `DELETE`| `/api/v1/users/:id` | Protected | Delete user |
