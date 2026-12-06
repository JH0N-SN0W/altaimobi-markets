(() => {
  const btn = document.getElementById('nav-hamburger');
  const menu = document.getElementById('nav-mobile-menu');
  if (btn && menu) btn.addEventListener('click', () => {
    btn.classList.toggle('active');
    menu.classList.toggle('open');
  });
  const input = document.getElementById('nav-filter');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll('[data-filter]').forEach(el => {
      if (!q) { el.classList.remove('hidden-by-filter'); return; }
      el.classList.toggle('hidden-by-filter', !el.getAttribute('data-filter').includes(q));
    });
  });
})();