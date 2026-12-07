// myprofile.js
// Practical 7: myProfile page - fill the profile data, update the user's
// data (with photo upload), change the password, and render the side
// navigation depending on the user's role.

import { showAlert } from './alert.js';
import { getCookie, setCookie, eraseCookie } from './cookies.js';

const userCookie = getCookie('user');

// The /me route is protected on the server; if the client cookie is
// missing too, send the visitor back to the login page.
if (!userCookie) {
  window.setTimeout(() => location.assign('/login'), 100);
}

const user = userCookie ? JSON.parse(userCookie) : null;

// ---------------------------------------------------------------------------
// Role based navigation (Practical 7 - navigation depending on the role)
// ---------------------------------------------------------------------------
const roleLinks = {
  admin: [
    { icon: '👥', label: 'Manage users' },
    { icon: '📰', label: 'Manage news feed' },
  ],
  sme: [{ icon: '🔍', label: 'Review submissions' }],
  pharmacist: [{ icon: '💊', label: 'My consultations' }],
  user: [{ icon: '⏰', label: 'My reminders' }],
};

const navList = document.querySelector('.side-nav__list');
if (user && navList && roleLinks[user.role]) {
  roleLinks[user.role].forEach((link) => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="#"><span>${link.icon}</span> ${link.label}</a>`;
    navList.appendChild(li);
  });
}

// ---------------------------------------------------------------------------
// Fill the profile page with the user's data
// ---------------------------------------------------------------------------
const avatar = document.querySelector('.js-avatar');
const nameSpan = document.querySelector('.js-user-name');
const photoInput = document.getElementById('photo');

if (user) {
  nameSpan.textContent = `${user.name} · ${String(user.role).toUpperCase()}`;
  document.getElementById('name').value = user.name;
  document.getElementById('email').value = user.email;
  avatar.src = `/img/users/${user.photo}`;
}

// Preview the chosen photo right away
photoInput?.addEventListener('change', () => {
  const file = photoInput.files[0];
  if (file) avatar.src = URL.createObjectURL(file);
});

// ---------------------------------------------------------------------------
// Updating the Current User: Data [API] (Practical 7)
// ---------------------------------------------------------------------------
document
  .querySelector('.form-user-data')
  ?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const form = new FormData();
    form.append('name', document.getElementById('name').value);
    form.append('email', document.getElementById('email').value);
    const photo = photoInput.files[0];
    if (photo) form.append('photo', photo);

    try {
      const res = await axios({
        method: 'PATCH',
        url: '/api/v1/users/updateMe',
        data: form,
      });

      if (res.data.status === 'success') {
        setCookie('user', JSON.stringify(res.data.data.user), 90);
        showAlert('success', 'Your profile was updated successfully!');
        window.setTimeout(() => location.assign('/me'), 1200);
      }
    } catch (err) {
      showAlert(
        'error',
        err.response?.data?.message ?? 'Something went wrong'
      );
    }
  });

// ---------------------------------------------------------------------------
// Updating the Current User: Password [API] (Practical 7)
// ---------------------------------------------------------------------------
document
  .querySelector('.form-user-password')
  ?.addEventListener('submit', async (e) => {
    e.preventDefault();

    try {
      const res = await axios({
        method: 'PATCH',
        url: '/api/v1/users/updateMyPassword',
        data: {
          passwordCurrent: document.getElementById('password-current').value,
          password: document.getElementById('password').value,
          passwordConfirm: document.getElementById('password-confirm').value,
        },
      });

      if (res.data.status === 'success') {
        // The server also sent a fresh jwt cookie - keep the user data fresh
        setCookie('user', JSON.stringify(res.data.data.user), 90);
        showAlert('success', 'Password updated successfully!');
        e.target.reset();
      }
    } catch (err) {
      showAlert(
        'error',
        err.response?.data?.message ?? 'Something went wrong'
      );
    }
  });

// ---------------------------------------------------------------------------
// Logout from the profile page
// ---------------------------------------------------------------------------
document.querySelector('.js-logout')?.addEventListener('click', async () => {
  try {
    const res = await axios({ method: 'GET', url: '/api/v1/users/logout' });
    if (res.data.status === 'success') {
      eraseCookie('user');
      location.assign('/');
    }
  } catch (err) {
    showAlert('error', 'Error logging out, try again!');
  }
});
