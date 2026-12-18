import { inject } from '@vercel/analytics';
import { installIcons, icon, techIcon } from './icons.js';
import { initMusicPlayer } from './music.js';
import { initPreloader } from './preloader.js';

if (location.hostname !== '127.0.0.1' && location.hostname !== 'localhost') {
  inject();
}

installIcons();
try {
  initPreloader();
} catch {
  const el = document.querySelector('#page-loader');
  if (el) {
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
  }
  document.documentElement.classList.remove('page-intro-active', 'js-loader-active');
}

const media = matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('#motion');
let userMotion = null;
let workspace;

const header = document.querySelector('#site-header');
const navToggle = document.querySelector('#nav-toggle');
const navLinks = [...document.querySelectorAll('#site-nav a')];

function syncHeaderScroll() {
  header?.classList.toggle('is-scrolled', scrollY > 24);
}
addEventListener('scroll', syncHeaderScroll, { passive: true });
syncHeaderScroll();

if (navToggle && header) {
  navToggle.addEventListener('click', () => {
    const open = !header.classList.contains('nav-open');
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.innerHTML = icon(open ? 'x' : 'menu', 20);
  });

  for (const link of navLinks) {
    link.addEventListener('click', () => {
      header.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.innerHTML = icon('menu', 20);
    });
  }
}

const roleRotator = document.querySelector('#hero-rotator');
const rolePhrases = ['xây dựng & khám phá.', 'làm sản phẩm từ ý tưởng.', 'tìm hiểu hệ thống & bảo mật.'];
let roleIndex = 0;

if (roleRotator) {
  setInterval(() => {
    if (userMotion ?? media.matches) return;
    const em = roleRotator.querySelector('em');
    if (!em) return;
    em.classList.add('is-switching');
    setTimeout(() => {
      roleIndex = (roleIndex + 1) % rolePhrases.length;
      em.textContent = rolePhrases[roleIndex];
      em.classList.remove('is-switching');
    }, 320);
  }, 3200);
}

const portraitArea = document.querySelector('#portrait-area');
if (portraitArea) {
  const updatePortraitPointer = (event) => {
    const rect = portraitArea.getBoundingClientRect();
    const px = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const py = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    portraitArea.style.setProperty('--pointer-x', `${px.toFixed(1)}%`);
    portraitArea.style.setProperty('--pointer-y', `${py.toFixed(1)}%`);
  };

  portraitArea.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    portraitArea.classList.add('is-hovering');
    updatePortraitPointer(event);
  });

  portraitArea.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      updatePortraitPointer(event);
    },
    { passive: true }
  );

  portraitArea.addEventListener('pointerleave', () => {
    portraitArea.classList.remove('is-hovering');
  });

  portraitArea.addEventListener('click', () => {
    portraitArea.classList.toggle('is-revealed');
  });

  portraitArea.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      portraitArea.classList.toggle('is-revealed');
    }
  });
}

const journeySection = document.querySelector('.journey');
const journeyPath = document.querySelector('#journey-path path');

function updateJourneyPath() {
  if (!journeySection || !journeyPath) return;
  const totalLen = journeyPath.getTotalLength ? journeyPath.getTotalLength() : 1600;
  journeyPath.style.strokeDasharray = String(totalLen);
  if (userMotion ?? media.matches) {
    journeyPath.style.setProperty('--journey-offset', '0');
    return;
  }
  const rect = journeySection.getBoundingClientRect();
  const progress = Math.max(
    0,
    Math.min(1, (innerHeight * 0.85 - rect.top) / (rect.height + innerHeight * 0.35))
  );
  const offset = Math.round(totalLen * (1 - progress));
  journeyPath.style.setProperty('--journey-offset', String(offset));
}
addEventListener('scroll', updateJourneyPath, { passive: true });
addEventListener('resize', updateJourneyPath);
updateJourneyPath();

const github = 'https://github.com/ThanhDuy-2006/';
const raw = 'https://raw.githubusercontent.com/ThanhDuy-2006/';
const projects = [
  {
    name: 'Nimovay-Island',
    title: 'Nimovay Island',
    type: 'Desktop',
    year: '2025',
    role: 'Desktop App · Tauri & Rust',
    desc: 'Không gian desktop Windows với Dynamic Island, widget, lịch và trình phát nhạc.',
    highlights: [
      'Cửa sổ nổi Dynamic Island gọn nhẹ trên thanh trạng thái Windows.',
      'Tích hợp widget lịch, trạng thái hệ thống và điều khiển nhạc tức thì.',
      'Kết hợp Rust backend (Tauri) với giao diện web mượt mà.'
    ],
    tags: ['Tauri', 'Rust', 'JavaScript'],
    art: 'NIMOVAY',
    image: raw + 'Nimovay-Island/main/docs/screenshots/hero-desktop.png'
  },
  {
    name: 'webphonestore',
    demo: 'https://drive.google.com/file/d/1uIfQ576LbVfiJo2boxZ589mqwNXOFxkL/view',
    title: 'PhoneStore',
    type: 'Web',
    year: '2024',
    role: 'Fullstack Web · PHP MVC',
    desc: 'Website bán thiết bị công nghệ: danh mục, giỏ hàng, đặt hàng và quản trị.',
    highlights: [
      'Tổ chức mã nguồn theo mô hình MVC rõ ràng bằng PHP thuần.',
      'Đầy đủ luồng duyệt sản phẩm, giỏ hàng, đặt đơn và trang quản trị.',
      'Lưu trữ đơn hàng và tài khoản trên cơ sở dữ liệu MySQL.'
    ],
    tags: ['PHP', 'MySQL', 'MVC'],
    art: 'PhoneStore'
  },
  {
    name: 'PasswordManager',
    title: 'Password Manager',
    type: 'Security',
    year: '2025',
    role: 'Security Tool · AES-GCM',
    desc: 'Ứng dụng quản lý mật khẩu, thực hành mã hóa dữ liệu và xây dựng giao diện desktop.',
    highlights: [
      'Áp dụng mã hóa xác thực AES-GCM để bảo vệ dữ liệu nhạy cảm.',
      'Tách lớp giao diện desktop Python và lưu trữ khóa an toàn trong MySQL.',
      'Hỗ trợ tạo mật khẩu mạnh và quản lý các mục đăng nhập.'
    ],
    tags: ['Python', 'MySQL', 'AES-GCM'],
    art: '{ vault }'
  },
  {
    name: 'demoIaaS',
    title: 'Three-tier Infrastructure',
    type: 'Cloud',
    year: '2025',
    role: 'Cloud & Infrastructure',
    desc: 'Đồ án hạ tầng ba tầng, mô hình VMware / AWS và công cụ kiểm thử hệ thống.',
    highlights: [
      'Thiết kế kiến trúc 3 tầng tách biệt Web, Application và Database.',
      'Mô hình hóa triển khai trên VMware và Terraform cho hạ tầng AWS.',
      'Kèm script Python hỗ trợ kiểm thử kết nối và trạng thái dịch vụ.'
    ],
    tags: ['AWS', 'Terraform', 'Python'],
    art: 'APP → DB'
  },
  {
    name: 'Lap-trinh-ung-dung-Chat-GUI-via-TCP',
    image: encodeURI(raw + 'Lap-trinh-ung-dung-Chat-GUI-via-TCP/main/Extra/Diagrams/1. UC- Tổng quát.png'),
    imageAlt: 'Sơ đồ use case tổng quát của dự án TCP Chat',
    imageLabel: 'Sơ đồ trong repo',
    title: 'TCP Chat',
    type: 'Desktop',
    year: '2024',
    role: 'Network Programming · Winsock',
    desc: 'Ứng dụng chat client–server qua TCP, thao tác bằng giao diện đồ họa trên Windows.',
    highlights: [
      'Xây dựng giao thức truyền tin nhắn thời gian thực qua TCP Socket.',
      'Giao diện desktop C++/CLI kết nối trực tiếp thư viện Winsock.',
      'Hỗ trợ nhiều client kết nối đồng thời trong mạng cục bộ.'
    ],
    tags: ['C++/CLI', 'Winsock', 'TCP'],
    art: 'hello, LAN_'
  },
  {
    name: 'GameHub',
    image: raw + 'GameHub/main/docs/Dg/UseCaseTongThe.svg',
    imageAlt: 'Sơ đồ use case tổng thể của dự án GameHub',
    imageLabel: 'Sơ đồ trong repo',
    title: 'GameHub',
    type: 'Khác',
    year: '2024',
    role: 'Software Engineering',
    desc: 'Đồ án công nghệ phần mềm và tài liệu phân tích: use case, activity và sequence diagram.',
    highlights: [
      'Hoàn thiện bộ tài liệu đặc tả yêu cầu và sơ đồ UML chi tiết.',
      'Thiết kế luồng nghiệp vụ từ use case đến sequence diagram.',
      'Xây dựng prototype bằng Python bám sát mô hình thiết kế.'
    ],
    tags: ['Python', 'System Analysis'],
    art: 'GAME / HUB'
  },
  {
    name: 'webtichhopapi',
    title: 'Everyday Utilities',
    type: 'Web',
    year: '2024',
    role: 'Frontend & REST API',
    desc: 'Website tiện ích: tra cứu thời tiết, danh bạ ngẫu nhiên và xử lý biểu mẫu.',
    highlights: [
      'Kết nối và xử lý dữ liệu bất đồng bộ từ nhiều REST API công khai.',
      'Thiết kế giao diện gọn gàng với CSS thuần và JavaScript.',
      'Kiểm tra hợp lệ biểu mẫu và hiển thị trạng thái tải rõ ràng.'
    ],
    tags: ['JavaScript', 'REST API', 'CSS'],
    art: 'fetch(life)',
    image: raw + 'webtichhopapi/main/img/1/4.png'
  }
];

const grid = document.querySelector('#project-grid');
const filterBar = document.querySelector('.filters');
const modal = document.querySelector('#project-modal');
const modalMedia = document.querySelector('#modal-media');
const modalMeta = document.querySelector('#modal-meta');
const modalTitle = document.querySelector('#modal-title');
const modalDesc = document.querySelector('#modal-desc');
const modalHighlights = document.querySelector('#modal-highlights');
const modalTags = document.querySelector('#modal-tags');
const modalRepo = document.querySelector('#modal-repo');
const modalDemo = document.querySelector('#modal-demo');
const modalClose = document.querySelector('#modal-close');
let lastFocusedBeforeModal = null;

function openModal(project, indexLabel) {
  if (!modal) return;
  lastFocusedBeforeModal = document.activeElement;
  modalMeta.textContent = `${indexLabel} / ${project.type.toUpperCase()} · ${project.year}`;
  modalTitle.textContent = project.title;
  modalDesc.textContent = `${project.role} — ${project.desc}`;
  modalHighlights.replaceChildren(
    ...project.highlights.map((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      return li;
    })
  );
  modalTags.replaceChildren(
    ...project.tags.map((tag) => {
      const span = document.createElement('span');
      span.textContent = tag;
      return span;
    })
  );
  modalRepo.href = github + project.name;
  modalDemo.hidden = !project.demo;
  if (project.demo) modalDemo.href = project.demo;
  else modalDemo.removeAttribute('href');
  modalMedia.innerHTML = `<div class="art-fallback">${project.art}<small>${project.type.toUpperCase()} / THANH DUY</small></div>`;
  if (project.image) {
    const img = new Image();
    img.alt = project.imageAlt || `Giao diện ${project.title}`;
    img.src = project.image;
    img.addEventListener('error', () => img.remove());
    modalMedia.append(img);
  }
  modal.showModal();
  document.body.style.overflow = 'hidden';
  modalClose?.focus();
}

function closeModal() {
  if (modal?.open) modal.close();
}

if (modal) {
  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const controls = [...modal.querySelectorAll('button:not([disabled]), a[href]')].filter(
      (element) => element.getClientRects().length > 0
    );
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });
  modal.addEventListener('close', () => {
    document.body.style.overflow = '';
    lastFocusedBeforeModal?.focus();
  });
  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-modal-close], #modal-close')) {
      closeModal();
    }
  });
}

function render(filter = 'Tất cả') {
  const visible = projects.filter((p) => filter === 'Tất cả' || p.type === filter);
  grid.replaceChildren(
    ...visible.map((p, idx) => {
      const article = document.createElement('article');
      const isFeatured = filter === 'Tất cả' && idx === 0;
      const indexLabel = String(idx + 1).padStart(2, '0');
      article.className = `project${isFeatured ? ' project--featured' : ''}`;
      article.innerHTML = `
        <div class="project-art">
          <div class="art-fallback">${p.art}<small>${p.type.toUpperCase()} / THANH DUY</small></div>
          ${p.imageLabel ? `<span class="image-label">${p.imageLabel}</span>` : ''}
        </div>
        <div class="project-body">
          <div class="project-meta">${indexLabel} / ${p.type.toUpperCase()}${isFeatured ? ' · FEATURED' : ''}</div>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>
          <div class="project-links">
            <a class="text-link" href="${github + p.name}" target="_blank" rel="noreferrer" aria-label="Xem mã nguồn ${p.title} trên GitHub">Xem repository ↗</a>
            <button type="button" class="text-link detail-btn" aria-label="Xem chi tiết ${p.title}">Chi tiết ↗</button>
          </div>
        </div>
      `;
      if (p.image) {
        const img = new Image();
        img.alt = p.imageAlt || `Giao diện ${p.title}`;
        img.loading = 'lazy';
        img.src = p.image;
        img.addEventListener('error', () => img.remove());
        article.querySelector('.project-art').append(img);
        if (p.imageLabel) article.querySelector('.project-art').classList.add('project-art--diagram');
      }
      article.querySelector('.detail-btn').addEventListener('click', () => openModal(p, indexLabel));
      return article;
    })
  );
  document.querySelector('.results').textContent =
    `${String(visible.length).padStart(2, '0')} DỰ ÁN / ${filter.toUpperCase()}`;
}

for (const category of ['Tất cả', 'Web', 'Desktop', 'Security', 'Cloud', 'Khác']) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = category;
  button.setAttribute('aria-pressed', String(category === 'Tất cả'));
  button.addEventListener('click', () => {
    filterBar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    render(category);
  });
  filterBar.append(button);
}
render();

const avatar = document.querySelector('#avatar');
const xrayImg = document.querySelector('.portrait-xray');
if (avatar) {
  avatar.addEventListener('error', () => {
    avatar.hidden = true;
    if (xrayImg) xrayImg.hidden = true;
  });
}

function applyMotion() {
  const reduced = userMotion ?? media.matches;
  document.documentElement.classList.toggle('reduced', reduced);
  motionButton.setAttribute('aria-pressed', String(reduced));
  motionButton.textContent = reduced ? 'Bật chuyển động' : 'Giảm chuyển động';
  workspace?.setReduced(reduced);
  updateJourneyPath();
}

motionButton.addEventListener('click', () => {
  userMotion = !(userMotion ?? media.matches);
  applyMotion();
});
media.addEventListener('change', applyMotion);

async function loadWorkspace() {
  try {
    const { createWorkspace } = await import('./badge.js');
    workspace = createWorkspace(document.querySelector('#scene'));
    applyMotion();
  } catch (error) {
    console.warn('3D workspace unavailable:', error);
    document.documentElement.classList.add('no-webgl');
    document.querySelector('#scene-status').textContent = 'CHẾ ĐỘ ẢNH TĨNH';
    motionButton.hidden = true;
  }
}
applyMotion();

const loader = document.querySelector('#page-loader');
function scheduleWorkspace() {
  if ('requestIdleCallback' in window) requestIdleCallback(loadWorkspace, { timeout: 1000 });
  else setTimeout(loadWorkspace, 0);
}
if (!loader || loader.hidden) scheduleWorkspace();
else {
  const loaderObserver = new MutationObserver(() => {
    if (!loader.hidden) return;
    loaderObserver.disconnect();
    scheduleWorkspace();
  });
  loaderObserver.observe(loader, { attributes: true, attributeFilter: ['hidden'] });
}

const glowSelector =
  '.project, .tags span, .filters button, .button, .text-link, .all-github, .tech-node, .socials a';
document.addEventListener(
  'pointermove',
  (event) => {
    if (event.pointerType === 'touch') return;
    const target = event.target.closest(glowSelector);
    if (!target) return;
    const bounds = target.getBoundingClientRect();
    target.style.setProperty('--glow-x', `${event.clientX - bounds.left}px`);
    target.style.setProperty('--glow-y', `${event.clientY - bounds.top}px`);
  },
  { passive: true }
);

const techs = [
  ['HTML / CSS', 'Giao diện & responsive', 'html', '#f5ab73'],
  ['JavaScript', 'Logic & tương tác', 'js', '#edda75'],
  ['PHP', 'Backend web', 'php', '#a998ff'],
  ['MySQL', 'Thiết kế & quản trị CSDL MySQL', 'mysql', '#7dbee4'],
  ['SQL / SQL Server', 'Truy vấn SQL, quan hệ & xử lý dữ liệu', 'sql', '#56c2ff'],
  ['System Analysis', 'Yêu cầu & kiến trúc', 'arch', '#00e5c3'],
  ['Git / GitHub', 'Mã nguồn & cộng tác', 'git', '#eda47f'],
  ['Python', 'Desktop & scripting', 'python', '#8fd1ef'],
  ['C++', 'Ứng dụng desktop, TCP & thuật toán', 'cpp', '#7fa8ff'],
  ['Docker', 'Môi trường container', 'docker', '#72c9eb'],
  ['Security', 'Mã hóa & bảo vệ dữ liệu', 'security', '#a998ff'],
  ['Networking', 'Kết nối hệ thống', 'network', '#63f6dc'],
  ['Cloud', 'Nền tảng hạ tầng', 'cloud', '#e6c36c'],
  ['Problem Solving', 'Thuật toán & tư duy logic', 'algo', '#00e5c3']
];

const split = Math.ceil(techs.length / 2);
techs.forEach(([name, description, iconKey, color], index) => {
  const article = document.createElement('article');
  article.className = 'tech-node';
  article.style.setProperty('--node-color', color);
  article.setAttribute('data-reveal', index < split ? 'fade-right' : 'fade-left');
  article.style.setProperty('--reveal-delay', `${(index % split) * 55}ms`);
  article.innerHTML = `
    <span class="node-icon" aria-hidden="true">${techIcon(iconKey)}</span>
    <div>
      <h3>${name}</h3>
      <p>${description}</p>
    </div>
  `;
  document.querySelector(index < split ? '#tech-left' : '#tech-right').append(article);
});

const network = document.querySelector('.tech-network');
const connections = document.querySelector('#connections');
const connectionLines = document.querySelector('#connection-lines');

function connectTech() {
  if (!network || !connections || !connectionLines) return;
  const bounds = network.getBoundingClientRect();
  const hub = document.querySelector('.tech-hub').getBoundingClientRect();
  connections.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
  connectionLines.replaceChildren();

  for (const node of network.querySelectorAll('.tech-node')) {
    const r = node.getBoundingClientRect();
    const left = r.left < hub.left;
    const x1 = left ? r.right - bounds.left : r.left - bounds.left;
    const y1 = r.top - bounds.top + r.height / 2;
    const x2 = (left ? hub.left : hub.right) - bounds.left;
    const y2 = hub.top - bounds.top + hub.height / 2;
    const bend = (x1 + x2) / 2;
    const d = `M${x1},${y1} C${bend},${y1} ${bend},${y2} ${x2},${y2}`;
    for (const flow of [false, true]) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      if (flow) path.setAttribute('class', 'flow');
      connectionLines.append(path);
    }
  }
}

new ResizeObserver(connectTech).observe(network);
document.fonts.ready.then(connectTech);

const copyBtn = document.querySelector('#copy-email');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-copy');
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = 'Đã sao chép';
      copyBtn.classList.add('is-copied');
      setTimeout(() => {
        copyBtn.textContent = 'Sao chép';
        copyBtn.classList.remove('is-copied');
      }, 2200);
    } catch {
      copyBtn.textContent = email;
    }
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);

for (const el of document.querySelectorAll('[data-reveal], .reveal')) {
  revealObserver.observe(el);
}
document.documentElement.classList.add('motion-ready');

const navObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle('active', a.hash === `#${entry.target.id}`));
      }
    }
  },
  { rootMargin: '-20% 0px -55% 0px' }
);

for (const el of document.querySelectorAll('main > section[id]')) {
  navObserver.observe(el);
}

initMusicPlayer();
