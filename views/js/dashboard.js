// dashboard.js
// Practical 6 & 7: render the navigation conditionally based on whether
// the user is logged in (user cookie exists) and handle logout.

import { showAlert } from './alert.js';
import { getCookie, eraseCookie } from './cookies.js';

const userCookie = getCookie('user');
const user = userCookie ? JSON.parse(userCookie) : null;

const navLinks = document.querySelector('.js-nav-links');
const heroActions = document.querySelector('.js-hero-actions');

if (user) {
  // Logged in: greet the user and offer logout
  navLinks.innerHTML = `
    <a href="/me">Hi, ${user.name.split(' ')[0]}</a>
    <button class="btn btn--small btn--outline js-logout" type="button">Log out</button>
  `;
  if (heroActions) {
    heroActions.innerHTML = `
      <a class="btn btn--green" href="/me">Go to my profile</a>
    `;
  }
} else {
  navLinks.innerHTML = `<a href="/login">Log in</a>`;
}

// Handle logout clicks (works for the navbar and any other button)
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.js-logout');
  if (!btn) return;

  try {
    const res = await axios({ method: 'GET', url: '/api/v1/users/logout' });
    if (res.data.status === 'success') {
      // The server reset the httpOnly jwt cookie;
      // we clear our own 'user' cookie here.
      eraseCookie('user');
      if (btn.dataset.redirect === 'profile') {
        location.assign('/');
      } else {
        location.reload();
      }
    }
  } catch (err) {
    showAlert('error', 'Error logging out, try again!');
  }
});
