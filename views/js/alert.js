// alert.js - shared helper to show success/error alerts

export const showAlert = (type, message) => {
  const markup = `<div class="alert alert--${type}">${message}</div>`;
  document.querySelector('body').insertAdjacentHTML('afterbegin', markup);
  window.setTimeout(() => {
    const el = document.querySelector('.alert');
    if (el) el.remove();
  }, 5000);
};

export const clearAlert = () => {
  const el = document.querySelector('.alert');
  if (el) el.remove();
};
