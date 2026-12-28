const root = document.documentElement;
const themeButton = document.querySelector('#theme');
const nav = document.querySelector('#navigation');
const menu = document.querySelector('#menu');

function updateThemeButton() {
  const light = root.dataset.theme === 'light';
  themeButton.setAttribute('aria-label', light ? 'Use dark theme' : 'Use light theme');
  themeButton.firstElementChild.className = light ? 'bi bi-moon' : 'bi bi-sun';
}
updateThemeButton();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  updateThemeButton();
});

function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  menu.firstElementChild.className = open ? 'bi bi-x-lg' : 'bi bi-list';
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});
document.querySelector('#year').textContent = new Date().getFullYear();

const portrait = document.querySelector('.portrait');
if (portrait) {
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  function highlightSection() {
    const end = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= 145 || end) index = i;
    });
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlightSection, {passive: true});
  window.addEventListener('resize', highlightSection);
  window.addEventListener('pageshow', highlightSection);
  highlightSection();

  function choices(group, select) {
    const buttons = group.querySelectorAll('button');
    group.hidden = false;
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(other => other.setAttribute('aria-pressed', other === button));
      select(button.value);
    }));
  }
  choices(document.querySelector('.views'), value => portrait.dataset.view = value);

  const projects = [...document.querySelectorAll('.project')];
  const expand = document.querySelector('#expand');
  let filter = 'all';
  function updateProjects() {
    const all = filter === 'all';
    const expanded = expand.getAttribute('aria-expanded') === 'true';
    projects.forEach((project, index) => {
      project.hidden = all ? index >= 3 && !expanded : !project.dataset.types.split(' ').includes(filter);
    });
    expand.hidden = !all;
    expand.firstElementChild.textContent = expanded ? 'Show fewer projects' : 'View all ' + projects.length + ' projects';
    expand.lastElementChild.className = expanded ? 'bi bi-arrow-up' : 'bi bi-arrow-down';
    highlightSection();
  }
  expand.addEventListener('click', () => {
    const opening = expand.getAttribute('aria-expanded') !== 'true';
    expand.setAttribute('aria-expanded', opening);
    updateProjects();
    if (opening) projects[3].focus({preventScroll: true});
    else document.querySelector('#portfolio').scrollIntoView();
  });
  choices(document.querySelector('.filters'), value => {
    filter = value;
    expand.setAttribute('aria-expanded', 'false');
    updateProjects();
  });
  updateProjects();
}
