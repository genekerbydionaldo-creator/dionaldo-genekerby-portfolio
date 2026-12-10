'use strict';
const DATA_URL = 'data/portfolio.json';
const $ = (sel) => document.querySelector(sel);
const state = { projects: [], tech: 'All', query: '' };

function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  node.append(...kids.filter(Boolean));
  return node;
}

/* ---------- Load, check, parse ---------- */
async function loadPortfolio() {
  const status = $('#status');
  status.replaceChildren(el('p', { text: 'Loading portfolio...' }));
  $('#main').hidden = true;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Server replied ${response.status} for ${DATA_URL}`);
    const data = await response.json();
    render(data);
    status.replaceChildren();
    $('#main').hidden = false;
    initActiveNav();
  } catch (err) {
    const retry = el('button', { class: 'btn', type: 'button', text: 'Try again' });
    retry.addEventListener('click', loadPortfolio);
    status.replaceChildren(el('div', { class: 'error', role: 'alert' },
      el('p', { text: `The portfolio could not be loaded. ${err.message}` }), retry));
  }
}

/* ---------- Rendering ---------- */
function render({ personalInfo: p, socialLinks, skills, education, projects }) {
  document.title = `${p.name} | Portfolio`;
  $('#brand').textContent = p.name;
  $('#hero-name').textContent = p.name;
  $('#hero-title').textContent = p.title;
  $('#hero-tagline').textContent = p.tagline;
  const cta = $('#hero-cta');
  cta.textContent = p.ctaText;
  cta.href = p.ctaLink;
  const img = $('#hero-img');
  img.src = p.profileImage;
  img.alt = p.profileAlt;

  const a = p.about;
  $('#about-content').replaceChildren(
    el('div', {}, el('h3', { text: 'Introduction' }), el('p', { text: a.introduction })),
    el('div', {}, el('h3', { text: 'Background' }), el('p', { text: a.background })),
    el('div', {}, el('h3', { text: 'Interests' }),
      el('ul', { class: 'chips' }, ...a.interests.map((i) => el('li', { text: i })))),
    el('div', {}, el('h3', { text: 'Goals' }), el('p', { text: a.goals }))
  );

  $('#skills-list').replaceChildren(...skills.map((s) =>
    el('article', { class: 'card' }, el('div', { class: 'card-body' },
      el('h3', { text: s.category }),
      el('ul', { class: 'tags' }, ...s.items.map((i) => el('li', { text: i })))))));

  $('#education-list').replaceChildren(...education.map((e) =>
    el('article', { class: 'card' }, el('div', { class: 'card-body' },
      el('h3', { text: e.institution }),
      el('p', { class: 'meta', text: e.program }),
      el('p', { text: e.years }),
      el('p', { text: e.description })))));

  const email = $('#contact-email');
  email.textContent = p.email;
  email.href = `mailto:${p.email}`;
  $('#social-list').replaceChildren(...socialLinks.map((s) =>
    el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.label }))));

  $('#footer-text').textContent = `\u00A9 ${new Date().getFullYear()} ${p.name}. All rights reserved.`;

  state.projects = projects;
  renderFilters();
  renderProjects();
}

function renderProjects() {
  const q = state.query.toLowerCase();
  const shown = state.projects.filter((p) =>
    (state.tech === 'All' || p.technologies.includes(state.tech)) &&
    [p.title, p.description, ...p.technologies].join(' ').toLowerCase().includes(q));
  const cards = shown.map((p) =>
    el('article', { class: 'card' },
      el('img', { src: p.image, alt: p.imageAlt || p.title, loading: 'lazy', width: 640, height: 400 }),
      el('div', { class: 'card-body' },
        el('h3', { text: p.title }),
        el('p', { text: p.description }),
        el('ul', { class: 'tags' }, ...p.technologies.map((t) => el('li', { text: t }))),
        el('a', { class: 'link', href: p.link, target: '_blank', rel: 'noopener noreferrer', text: `View ${p.title}` }))));
  $('#projects-list').replaceChildren(...(cards.length ? cards
    : [el('p', { class: 'empty', text: 'No projects match. Clear the search or choose All.' })]));
}

function renderFilters() {
  const techs = ['All', ...new Set(state.projects.flatMap((p) => p.technologies))];
  $('#filters').replaceChildren(...techs.map((t) => {
    const b = el('button', { type: 'button', text: t, 'aria-pressed': String(t === state.tech) });
    b.addEventListener('click', () => { state.tech = t; renderFilters(); renderProjects(); });
    return b;
  }));
}

/* ---------- Interactions (5 features) ---------- */
// 1. Dark / light theme
const root = document.documentElement;
function setTheme(theme) {
  root.dataset.theme = theme;
  const btn = $('#theme-toggle');
  btn.setAttribute('aria-pressed', String(theme === 'dark'));
  btn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  try { localStorage.setItem('theme', theme); } catch (e) { /* storage unavailable */ }
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme-toggle').addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

// 2. Mobile menu
const nav = $('#site-nav'), menuBtn = $('#menu-toggle');
function toggleMenu(open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); }
menuBtn.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

// 3. Project search
$('#search').addEventListener('input', (e) => { state.query = e.target.value.trim(); renderProjects(); });

// 4. Back-to-top button
const toTop = $('#to-top');
addEventListener('scroll', () => { toTop.hidden = scrollY < 500; }, { passive: true });
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

// 5. Active navigation link (project filter above is a 6th feature)
function initActiveNav() {
  const links = [...nav.querySelectorAll('a')];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.toggleAttribute('aria-current', l.hash === `#${en.target.id}`));
      links.forEach((l) => { if (l.hash === `#${en.target.id}`) l.setAttribute('aria-current', 'true'); });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('main > section').forEach((s) => io.observe(s));
}

loadPortfolio();
