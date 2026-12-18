const paths = {
  github:
    '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  sparkles:
    '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
  code: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  skipBack: '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" x2="5" y1="19" y2="5"/>',
  skipForward: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" x2="19" y1="5" y2="19"/>',
  volume:
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  volumeMute:
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  rotateCw: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  externalLink:
    '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'
};

const techSvgMap = {
  html: '<path d="M4 3h16l-1.5 16.5L12 21.5l-6.5-2L4 3z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><path d="M7.5 8h9l-.3 3H8.3l.3 3h6.8l-.5 3.6-2.9.9-2.9-.9-.2-2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  js: '<rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M10.5 10.5v5a2 2 0 0 1-2 2H7.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M17 11.2c-.4-.5-1-.7-1.7-.7-1 0-1.7.5-1.7 1.3 0 1.8 3.6 1 3.6 3.1 0 1-.8 1.6-2 1.6-.9 0-1.6-.3-2.1-.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  php: '<ellipse cx="12" cy="12" rx="10" ry="6.2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M6.5 14v-4h1.6a1.1 1.1 0 0 1 0 2.2H6.5M11 14V8.8M11 11.2c.4-.5.9-.7 1.5-.7.9 0 1.3.5 1.3 1.4V14M16 14v-4h1.5a1.1 1.1 0 0 1 0 2.2H16" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
  mysql:
    '<ellipse cx="12" cy="6" rx="7.5" ry="3" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6" stroke="currentColor" stroke-width="1.6" fill="none"/>',
  sql: '<rect x="3.5" y="4" width="17" height="16" rx="2.5" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M3.5 9.5h17M9.5 9.5V20M13 13.5h4.5M13 16.8h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  arch: '<rect x="3" y="3" width="6" height="6" rx="1.4" stroke="currentColor" stroke-width="1.6" fill="none"/><rect x="15" y="3" width="6" height="6" rx="1.4" stroke="currentColor" stroke-width="1.6" fill="none"/><rect x="9" y="15" width="6" height="6" rx="1.4" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M6 9v2.5a1.5 1.5 0 0 0 1.5 1.5H12v2M18 9v2.5a1.5 1.5 0 0 1-1.5 1.5H12" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  git: '<circle cx="6" cy="6" r="2.2" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="18" cy="8" r="2.2" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="6" cy="18" r="2.2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M6 8.2v7.6M18 10.2c0 3.2-3 4.8-7.5 4.8H8.2" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  python:
    '<path d="M12 3c-3 0-4.2 1.2-4.2 3.2v2H12v1H6.5C4.5 9.2 3 10.6 3 13s1.2 4 3.2 4h1.6v-2.2c0-1.6 1.2-2.8 3-2.8h4.2c1.4 0 2.5-1 2.5-2.5V6.2C17.5 4.2 15.6 3 12 3z" stroke="currentColor" stroke-width="1.55" fill="none" stroke-linejoin="round"/><path d="M12 21c3 0 4.2-1.2 4.2-3.2v-2H12v-1h5.5c2 0 3.5-1.4 3.5-3.8s-1.2-4-3.2-4h-1.6v2.2c0 1.6-1.2 2.8-3 2.8H9c-1.4 0-2.5 1-2.5 2.5v3.3C6.5 19.8 8.4 21 12 21z" stroke="currentColor" stroke-width="1.55" fill="none" stroke-linejoin="round"/><circle cx="9.8" cy="5.8" r=".8" fill="currentColor"/><circle cx="14.2" cy="18.2" r=".8" fill="currentColor"/>',
  cpp: '<path d="M12 2.5 19.8 7v10L12 21.5 4.2 17V7L12 2.5z" stroke="currentColor" stroke-width="1.55" fill="none" stroke-linejoin="round"/><path d="M10.8 9.6a3 3 0 1 0 0 4.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M13.5 12h2.4M14.7 10.8v2.4M17 12h2.2M18.1 10.8v2.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>',
  docker:
    '<path d="M3 13.5h15.5c1.8 0 2.8-.9 3.2-2.3-.7-.4-1.7-.4-2.3.1-.1-1.1-.6-2-1.5-2.5-.7.7-1.1 1.6-.9 2.7H3c0 4.3 3 7.5 7.7 7.5 4.5 0 8-2.3 9.7-6.2" stroke="currentColor" stroke-width="1.55" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="5" y="10" width="2.5" height="2.2" rx=".4" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="8.5" y="10" width="2.5" height="2.2" rx=".4" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="12" y="10" width="2.5" height="2.2" rx=".4" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="8.5" y="7" width="2.5" height="2.2" rx=".4" stroke="currentColor" stroke-width="1.3" fill="none"/><rect x="12" y="7" width="2.5" height="2.2" rx=".4" stroke="currentColor" stroke-width="1.3" fill="none"/>',
  security:
    '<path d="M12 2.8 4.5 6v5.2c0 4.8 3.2 8.7 7.5 10 4.3-1.3 7.5-5.2 7.5-10V6L12 2.8z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/><rect x="9.5" y="11" width="5" height="4" rx="1" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" stroke="currentColor" stroke-width="1.4" fill="none"/>',
  network:
    '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.55" fill="none"/><ellipse cx="12" cy="12" rx="3.8" ry="9" stroke="currentColor" stroke-width="1.4" fill="none"/><path d="M3.5 9.5h17M3.5 14.5h17" stroke="currentColor" stroke-width="1.4"/>',
  cloud:
    '<path d="M7 18.5h10.2a4.3 4.3 0 0 0 .5-8.57A5.8 5.8 0 0 0 6.5 8.5a4.5 4.5 0 0 0 .5 10z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/>',
  algo: '<path d="M4 17l4.5-4.5L13 16l7-8" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4" cy="17" r="1.5" fill="currentColor"/><circle cx="8.5" cy="12.5" r="1.5" fill="currentColor"/><circle cx="13" cy="16" r="1.5" fill="currentColor"/><circle cx="20" cy="8" r="1.5" fill="currentColor"/>'
};

export function icon(name, size = 18) {
  const body = paths[name] || paths.user;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function techIcon(key) {
  const body = techSvgMap[key] || techSvgMap.algo;
  return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" aria-hidden="true">${body}</svg>`;
}

export function installIcons() {
  const socials = document.querySelectorAll('.socials a');
  ['github', 'mail', 'user'].forEach((name, index) => {
    if (socials[index]) socials[index].innerHTML = icon(name, 17);
  });

  const contactIcons = document.querySelectorAll('.contact-links .node-icon');
  if (contactIcons[0]) contactIcons[0].innerHTML = icon('mail', 20);
  if (contactIcons[1]) contactIcons[1].innerHTML = icon('github', 20);

  const locationEl = document.querySelector('.hero-meta > span:first-child');
  if (locationEl) locationEl.innerHTML = `${icon('pin', 13)} TP. Hồ Chí Minh`;

  const codeEl = document.querySelector('.hero-meta > span:nth-child(2)');
  if (codeEl) codeEl.innerHTML = `${icon('code', 13)} Học qua từng dự án`;

  const hubIcon = document.querySelector('.tech-hub > span');
  if (hubIcon) hubIcon.innerHTML = icon('code', 26);

  const footerTop = document.querySelector('footer .footer-top');
  if (footerTop) footerTop.innerHTML = icon('arrowUp', 18);

  const navToggle = document.querySelector('#nav-toggle');
  if (navToggle) navToggle.innerHTML = icon('menu', 20);
}
