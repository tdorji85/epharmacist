// dashboard.js
// Practical 6 & 7: render the navigation conditionally based on whether
// the user is logged in (user cookie exists) and handle logout.
// Practical 9: display news from the API.

import { showAlert } from './alert.js';
import { getCookie, eraseCookie } from './cookies.js';

const userCookie = getCookie('user');
const user = userCookie ? JSON.parse(userCookie) : null;

const navLinks = document.querySelector('.js-nav-links');
const heroActions = document.querySelector('.js-hero-actions');

// ---------------------------------------------------------------------------
// Navigation based on login state (Practical 6 & 7)
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// Fetch and display news (Practical 9)
// ---------------------------------------------------------------------------
const fetchAndDisplayNews = async () => {
  const newsGrid = document.getElementById('news-grid');
  if (!newsGrid) return;

  try {
    const res = await axios.get('/api/v1/news');
    if (res.data.status === 'success') {
      const news = res.data.data.news;
      if (news.length === 0) {
        newsGrid.innerHTML = '<p>No news available at the moment.</p>';
        return;
      }
      newsGrid.innerHTML = news
        .map((item) => {
          const img = item.imageCover || '/img/default-news.jpg';
          return `
            <article class="card">
              <img src="${img}" alt="${item.title}" class="card__img" style="width:100%;border-radius:var(--radius);margin-bottom:1rem;" />
              <h3 class="card__title">${item.title}</h3>
              <p class="card__text">${item.description}</p>
              <small class="card__user" style="color:var(--color-text-light);font-size:0.8rem;">
                By ${item.user?.name || 'Unknown'}
              </small>
            </article>
          `;
        })
        .join('');
    }
  } catch (err) {
    newsGrid.innerHTML = '<p>Unable to load news at this time.</p>';
  }
};

// Fetch news on page load
fetchAndDisplayNews();

// ---------------------------------------------------------------------------
// Handle logout clicks (Practical 7)
// ---------------------------------------------------------------------------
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
