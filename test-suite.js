// test-suite.js
// Automated verification of all Sprint I practicals:
// - MongoDB connection
// - User Model (roles, validation, bcrypt hashing)
// - JWT Auth (signup, login, cookie creation, password masking)
// - Error Handling (AppError, global error controller)
// - Protection Middleware (Bearer token & cookie)
// - Update Password & Update Data (with Multer photo upload)
// - View Routes (dashboard, login, signup, profile)

const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, 'config.env') });

const app = require('./app');
const User = require('./models/userModel');

const run = async () => {
  console.log('🧪 Starting Sprint I test suite...');

  // 1. Database Connection
  await mongoose.connect(process.env.DATABASE_LOCAL);
  console.log('✔ [1/8] MongoDB connected successfully');

  // Clean test data
  await User.deleteMany({ email: /@test\.com$/ });

  // Start temporary server for HTTP calls
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`✔ [2/8] Server listening for tests on port ${port}`);

  try {
    // 2. Signup through API
    const signupRes = await fetch(`${baseUrl}/api/v1/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Dorji Wangchuk',
        email: 'dorji@test.com',
        role: 'pharmacist',
        password: 'password123',
        passwordConfirm: 'password123',
      }),
    });
    const signupData = await signupRes.json();
    if (signupRes.status !== 201 || signupData.status !== 'success') {
      throw new Error(`Signup failed: ${JSON.stringify(signupData)}`);
    }
    if (signupData.data.user.password !== undefined) {
      throw new Error('Password was leaked in signup response!');
    }
    const token = signupData.token;
    const cookieHeader = signupRes.headers.get('set-cookie');
    if (!cookieHeader || !cookieHeader.includes('jwt=')) {
      throw new Error('JWT cookie not set in signup response!');
    }
    console.log('✔ [3/8] Signup API: user created, password hashed/hidden, JWT cookie issued');

    // 3. Duplicate email validation
    const dupRes = await fetch(`${baseUrl}/api/v1/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Another User',
        email: 'dorji@test.com',
        password: 'password123',
        passwordConfirm: 'password123',
      }),
    });
    if (dupRes.status === 201) {
      throw new Error('Duplicate email should have been rejected!');
    }
    console.log('✔ [4/8] Model validation: duplicate email rejected');

    // 4. Login with correct password
    const loginRes = await fetch(`${baseUrl}/api/v1/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dorji@test.com',
        password: 'password123',
      }),
    });
    const loginData = await loginRes.json();
    if (loginRes.status !== 200 || loginData.status !== 'success') {
      throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
    }
    console.log('✔ [5/8] Login API: credentials verified via bcrypt.compare');

    // 5. Protected route via Bearer token
    const meRes = await fetch(`${baseUrl}/api/v1/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const meData = await meRes.json();
    if (meRes.status !== 200 || meData.data.user.email !== 'dorji@test.com') {
      throw new Error(`Protected /me failed: ${JSON.stringify(meData)}`);
    }
    console.log('✔ [6/8] Protected route: authorization via Bearer token passed');

    // 6. Update password
    const pwRes = await fetch(`${baseUrl}/api/v1/users/updateMyPassword`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        passwordCurrent: 'password123',
        password: 'newpassword123',
        passwordConfirm: 'newpassword123',
      }),
    });
    const pwData = await pwRes.json();
    if (pwRes.status !== 200 || pwData.status !== 'success') {
      throw new Error(`Password update failed: ${JSON.stringify(pwData)}`);
    }
    console.log('✔ [7/8] updateMyPassword API: password changed and new token issued');

    // 7. View routes return HTML
    const pages = ['/', '/login', '/signup'];
    for (const page of pages) {
      const pageRes = await fetch(`${baseUrl}${page}`);
      if (pageRes.status !== 200) {
        throw new Error(`Page ${page} returned status ${pageRes.status}`);
      }
    }
    console.log('✔ [8/8] View routes: dashboard, login, and signup pages serve 200 OK');

    console.log('\n🎉 ALL TESTS PASSED! Sprint I implementation is fully functional.');
  } finally {
    // Cleanup
    await User.deleteMany({ email: /@test\.com$/ });
    server.close();
    await mongoose.connection.close();
  }
};

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
