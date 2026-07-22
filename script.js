// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Scroll reveal for sections
const revealTargets = document.querySelectorAll(
  '.proof-card, .card, .case, .testi-card, .stack-group'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach(el => observer.observe(el));

// Hide status pill once user scrolls past hero, to avoid overlapping content on small screens
const statusPill = document.getElementById('statusPill');
const hero = document.querySelector('.hero');
if (statusPill && hero) {
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      statusPill.style.opacity = entry.isIntersecting ? '1' : '0';
      statusPill.style.pointerEvents = entry.isIntersecting ? 'auto' : 'none';
    });
  }, { threshold: 0 });
  heroObserver.observe(hero);
  statusPill.style.transition = 'opacity .3s ease';
}
