// cookies.js
// Practical 6: the browser keeps the logged in user's data in a cookie
// so the dashboard/profile can be rendered conditionally.

export const setCookie = (name, value, days) => {
  const expires = new Date(
    Date.now() + days * 24 * 60 * 60 * 1000
  ).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
};

export const getCookie = (name) => {
  const match = document.cookie.match(
    new RegExp(`(^|;\\s*)${name}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[2]) : null;
};

export const eraseCookie = (name) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
};
