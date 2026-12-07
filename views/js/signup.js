// signup.js
// Practical 6: create a new account through the API, store the user
// in a cookie and go to the dashboard.

import { showAlert } from './alert.js';
import { setCookie } from './cookies.js';

const signup = async (name, email, role, password, passwordConfirm) => {
  try {
    const res = await axios({
      method: 'POST',
      url: '/api/v1/users/signup',
      data: { name, email, role, password, passwordConfirm },
    });

    if (res.data.status === 'success') {
      setCookie('user', JSON.stringify(res.data.data.user), 90);
      showAlert('success', 'Account created successfully!');
      window.setTimeout(() => location.assign('/'), 1500);
    }
  } catch (err) {
    showAlert('error', err.response?.data?.message ?? 'Something went wrong');
  }
};

document.querySelector('.form-signup')?.addEventListener('submit', (e) => {
  e.preventDefault();
  signup(
    document.getElementById('name').value,
    document.getElementById('email').value,
    document.getElementById('role').value,
    document.getElementById('password').value,
    document.getElementById('passwordConfirm').value
  );
});
