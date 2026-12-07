// login.js
// Practical 6: send the credentials to the API, store the user
// in a cookie and go to the dashboard.

import { showAlert } from './alert.js';
import { setCookie } from './cookies.js';

const login = async (email, password) => {
  try {
    const res = await axios({
      method: 'POST',
      url: '/api/v1/users/login',
      data: { email, password },
    });

    if (res.data.status === 'success') {
      // Store the logged in user's data in the cookie
      setCookie('user', JSON.stringify(res.data.data.user), 90);
      showAlert('success', 'Logged in successfully!');
      window.setTimeout(() => location.assign('/'), 1500);
    }
  } catch (err) {
    showAlert('error', err.response?.data?.message ?? 'Something went wrong');
  }
};

document.querySelector('.form-login')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  login(email, password);
});
