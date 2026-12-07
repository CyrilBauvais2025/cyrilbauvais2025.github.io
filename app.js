const header = document.querySelector('.site-header');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const progress = document.querySelector('.reading-progress span');
function closeMenu() { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.querySelector('span').textContent = '+'; }
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', String(open)); toggle.querySelector('span').textContent = open ? '−' : '+'; });
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); toggle.focus(); } });
document.addEventListener('click', event => { if (!header.contains(event.target)) closeMenu(); });
function updateScroll() { header.classList.toggle('scrolled', window.scrollY > 30); document.body.classList.toggle('hero-active', window.scrollY < window.innerHeight * .55); const total = document.documentElement.scrollHeight - window.innerHeight; progress.style.width = `${total > 0 ? window.scrollY / total * 100 : 0}%`; }
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); updateScroll(); });
updateScroll();
const sections = [...document.querySelectorAll('main > section')];
if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (!entry.isIntersecting) return; nav.querySelectorAll('a').forEach(link => { if (link.getAttribute('href') === '#' + entry.target.id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); }); }); }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 }); sections.forEach(section => observer.observe(section)); }
// Reveal the supplied laboratory wireframe with a soft lens that follows the pointer.
const meshBackdrop = document.querySelector('.backdrop');
const meshLayer = meshBackdrop.querySelector('.mesh-layer');
let meshX = -500, meshY = -500, targetX = -500, targetY = -500, meshFrame = 0;
function followMesh() {
  meshX += (targetX - meshX) * .2;
  meshY += (targetY - meshY) * .2;
  meshLayer.style.setProperty('--mesh-x', `${meshX}px`);
  meshLayer.style.setProperty('--mesh-y', `${meshY}px`);
  if (Math.abs(targetX - meshX) + Math.abs(targetY - meshY) > .5) meshFrame = requestAnimationFrame(followMesh);
  else meshFrame = 0;
}
function revealMesh(event) {
  const area = meshBackdrop.getBoundingClientRect();
  if (event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom) {
    meshBackdrop.classList.remove('mesh-active');
    return;
  }
  targetX = event.clientX - area.left;
  targetY = event.clientY - area.top;
  if (!meshBackdrop.classList.contains('mesh-active')) {
    meshX = targetX;
    meshY = targetY;
    meshLayer.style.setProperty('--mesh-x', `${meshX}px`);
    meshLayer.style.setProperty('--mesh-y', `${meshY}px`);
    meshBackdrop.classList.add('mesh-active');
  }
  if (!meshFrame) meshFrame = requestAnimationFrame(followMesh);
}
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'touch') revealMesh(event);
}, { passive: true });
document.addEventListener('pointerdown', revealMesh, { passive: true });
document.addEventListener('pointerup', event => {
  if (event.pointerType === 'touch') meshBackdrop.classList.remove('mesh-active');
}, { passive: true });
document.addEventListener('pointerout', event => {
  if (!event.relatedTarget) meshBackdrop.classList.remove('mesh-active');
});
window.addEventListener('blur', () => meshBackdrop.classList.remove('mesh-active'));

document.querySelectorAll('#profil .inline-detail').forEach(detail => {
  detail.addEventListener('toggle', () => {
    if (!detail.open) return;
    detail.closest('.screen').querySelectorAll('.inline-detail[open]').forEach(other => {
      if (other !== detail) other.open = false;
    });
  });
});

// Téléphone : la barre de contact apparaît après l'accueil et se retire quand la section de contact est à l'écran.
(function () {
  const contact = document.querySelector('#contact');
  let contactVisible = false;
  function majBarre() { document.body.classList.toggle('barre-visible', window.scrollY >= window.innerHeight * .55 && !contactVisible); }
  window.addEventListener('scroll', majBarre, { passive: true });
  window.addEventListener('resize', majBarre);
  if (contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(entrees => { entrees.forEach(e => { contactVisible = e.isIntersecting; }); majBarre(); }, { threshold: .15 }).observe(contact);
  }
  majBarre();
})();

// Section 05 : « Technologies & méthodes » s'ouvre en bulle au survol de la souris.
// Au doigt ou au clavier, le <details> s'ouvre et se ferme comme avant ; Échap ou un clic ailleurs le ferme.
(function () {
  const bulle = document.querySelector('#profil .profile-tech');
  if (!bulle) return;
  const titre = bulle.querySelector('summary');
  let delai = 0;
  function fermer() { clearTimeout(delai); bulle.open = false; delete bulle.dataset.survol; }
  bulle.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(delai);
    if (!bulle.open) { bulle.open = true; bulle.dataset.survol = '1'; }
  });
  bulle.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || !bulle.dataset.survol) return;
    delai = setTimeout(fermer, 180);
  });
  // Un clic sur le titre pendant le survol garde la bulle ouverte au lieu de la refermer
  titre.addEventListener('click', event => {
    if (bulle.dataset.survol) { event.preventDefault(); delete bulle.dataset.survol; }
  });
  document.addEventListener('click', event => { if (bulle.open && !bulle.contains(event.target)) fermer(); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !bulle.open) return;
    const dedans = bulle.contains(document.activeElement);
    fermer();
    if (dedans) titre.focus();
  });
})();
