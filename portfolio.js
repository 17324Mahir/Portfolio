document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-toggle');
const navigation = document.getElementById('primary-nav');
menu.hidden = false;

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width: 601px)').addEventListener('change', () => toggleMenu(false));

const fileTabs = [...document.querySelectorAll('.editor-tabs [role="tab"]')];
function selectFile(selected) {
  fileTabs.forEach(tab => {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
}
fileTabs.forEach((tab, index) => {
  tab.hidden = false;
  tab.addEventListener('click', () => selectFile(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % fileTabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + fileTabs.length) % fileTabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = fileTabs.length - 1;
    else return;
    event.preventDefault();
    selectFile(fileTabs[nextIndex]);
    fileTabs[nextIndex].focus();
  });
});

const copyButton = document.querySelector('.copy-email');
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  let clearStatus;
  copyButton.addEventListener('click', async () => {
    const feedback = document.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(document.querySelector('.email').textContent.trim());
      feedback.textContent = 'Copied';
    } catch {
      feedback.textContent = 'Select the address to copy it.';
    }
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => { feedback.textContent = ''; }, 3500);
  });
}

const links = [...navigation.querySelectorAll('a')];
function markCurrentSection() {
  const reachedFooter = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = reachedFooter ? links.at(-1) : links.filter(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= 150
  ).at(-1);
  links.forEach(link => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let scrollPending = false;
window.addEventListener('scroll', () => {
  if (scrollPending) return;
  scrollPending = true;
  requestAnimationFrame(() => { markCurrentSection(); scrollPending = false; });
}, { passive: true });
markCurrentSection();
