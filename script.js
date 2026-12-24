/* ==========================================================================
   Tashfique Mahbub Jaami — Portfolio Interactions (Zero-Dependency ES6)
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- Utilities ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  let toastTimer = null;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(`Copied: ${text}`);
    } catch {
      showToast('Unable to copy automatically — please select and copy.');
    }
  }

  /* ---------- 1. Dual Theme System ---------- */
  const rootEl = document.documentElement;
  const themeToggle = $('#themeToggle');
  const themeIcon = $('#themeIcon');

  function syncThemeIcon() {
    if (!themeIcon) return;
    const isDark = rootEl.getAttribute('data-theme') === 'dark';
    themeIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
  }

  function toggleTheme() {
    const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    rootEl.setAttribute('data-theme', next);
    try {
      localStorage.setItem('tmj-theme', next);
    } catch {}
    syncThemeIcon();
    showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} mode`);
  }

  syncThemeIcon();
  themeToggle?.addEventListener('click', toggleTheme);

  /* ---------- 2. Copy Email Triggers ---------- */
  $$('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy') || 'tashfique187@gmail.com';
      copyText(value);
    });
  });

  /* ---------- 3. Mobile Navigation Drawer ---------- */
  const mobileDrawer = $('#mobileDrawer');
  const mobileBackdrop = $('#mobileBackdrop');
  const mobileMenuBtn = $('#mobileMenuBtn');
  const mobileCloseBtn = $('#mobileCloseBtn');

  function openMobileDrawer() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileBackdrop.hidden = false;
    mobileDrawer.classList.add('open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileMenuBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileBackdrop) return;
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    mobileBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  mobileMenuBtn?.addEventListener('click', openMobileDrawer);
  mobileCloseBtn?.addEventListener('click', closeMobileDrawer);
  mobileBackdrop?.addEventListener('click', closeMobileDrawer);
  $$('.mobile-drawer a').forEach((link) => link.addEventListener('click', closeMobileDrawer));

  /* ---------- 4. Single-Shot Scroll Reveal & Active Nav ---------- */
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = $$('.nav-links a');
  const trackedSections = navLinks
    .map((a) => $(a.getAttribute('href')))
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 130;
    let currentId = '';
    for (const sec of trackedSections) {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', Boolean(currentId && target === currentId));
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ---------- 5. Project Category Filters ---------- */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('[data-category]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = selected === 'all' || cat === selected;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- 6. Interactive Project Case Study Drawer ---------- */
  const CASE_STUDIES = {
    'dotnet-system': {
      year: 'Featured Case Study · 2026',
      title: '.NET Management System',
      image: 'assets/net.jpg',
      stack: ['C#', '.NET', 'SQL Server', 'Layered Architecture', 'OOP'],
      problem:
        'Organizations often struggle with fragmented record handling when business rules, UI rendering, and raw SQL queries are tightly coupled in a single layer.',
      architecture: [
        'Web UI Layer',
        'Controllers / Endpoints',
        'Business Service Layer',
        'Repository / Data Access',
        'SQL Server DB'
      ],
      decisions: [
        'Separated presentation, business logic, and persistence into independent layers for testability and maintainability.',
        'Implemented authenticated user workflows with structured CRUD operations and input validation.',
        'Designed a normalized relational schema in SQL Server using parameterized queries to prevent SQL injection.'
      ],
      repoUrl: 'https://github.com/MightyMahbub',
      repoLabel: 'View GitHub Profile'
    },
    'football-manager': {
      year: 'Systems & OOP Case Study · 2025',
      title: 'Football Manager System (Java)',
      image: 'assets/football.jpg',
      stack: ['Java', 'Object-Oriented Programming', 'Collections', 'CLI'],
      problem:
        'Modeling multi-entity sports operations—clubs, players, transfers, and match statistics—requires clean domain encapsulation so rules remain consistent.',
      architecture: [
        'Console Controller',
        'Club & Roster Manager',
        'Domain Models (Player / Team)',
        'Search & Filter Engine'
      ],
      decisions: [
        'Applied encapsulation, inheritance, and polymorphism to separate player roles and club management logic.',
        'Built structured lookup and roster-routing operations using Java collections for fast queries.',
        'Kept I/O handling decoupled from domain state transitions to simplify debugging and extension.'
      ],
      repoUrl: 'https://github.com/MightyMahbub/Football-Manager-Java',
      repoLabel: 'View Source on GitHub'
    },
    'pacman-cpp': {
      year: 'Algorithms & Systems Case Study · 2024',
      title: 'Pacman Arcade Engine (C++)',
      image: 'assets/pacman.jpg',
      stack: ['C++', '2D Grid Physics', 'Pathfinding Logic', 'Game Loop'],
      problem:
        'Recreating a responsive arcade game in C++ requires deterministic collision handling, crisp tile navigation, and autonomous ghost movement within tight frame budgets.',
      architecture: [
        'Input Handler',
        'Fixed-Step Game Loop',
        'Grid Collision & Physics',
        'Ghost AI Router',
        'Renderer'
      ],
      decisions: [
        'Represented the maze as a 2D coordinate matrix for O(1) wall and pellet collision checks.',
        'Implemented directional ghost routing logic to chase and corner the player dynamically.',
        'Structured entity state updates cleanly inside a deterministic game loop.'
      ],
      repoUrl: 'https://github.com/MightyMahbub/Pacmangame',
      repoLabel: 'View Source on GitHub'
    },
    'weather-app': {
      year: 'Web & API Case Study · 2024',
      title: 'Real-Time Weather Dashboard',
      image: 'assets/weather.jpg',
      stack: ['JavaScript (ES6+)', 'REST API', 'Async/Await', 'Responsive CSS'],
      problem:
        'Users need instant, readable meteorological conditions without page reloads, along with clear feedback when an invalid city or network error occurs.',
      architecture: [
        'Search UI',
        'Async Fetch Client',
        'Weather REST API',
        'JSON Normalization',
        'Reactive DOM View'
      ],
      decisions: [
        'Integrated live REST API endpoints using asynchronous fetch with graceful error handling.',
        'Mapped raw atmospheric JSON payloads into clean temperature, humidity, and condition indicators.',
        'Designed a mobile-friendly responsive layout that renders cleanly across desktop and phone viewports.'
      ],
      repoUrl: 'https://github.com/MightyMahbub/Weather-Website',
      repoLabel: 'View Source on GitHub'
    }
  };

  const caseDrawer = $('#caseStudyDrawer');
  const caseBackdrop = $('#caseStudyBackdrop');
  const drawerTitle = $('#drawerTitle');
  const drawerYear = $('#drawerYear');
  const drawerBody = $('#drawerBody');
  const closeCaseDrawerBtn = $('#closeCaseDrawer');

  function openCaseStudy(id) {
    const data = CASE_STUDIES[id];
    if (!data || !caseDrawer || !caseBackdrop || !drawerBody) return;

    drawerYear.textContent = data.year;
    drawerTitle.textContent = data.title;

    const archHtml = data.architecture
      .map((node, idx) => {
        const arrow = idx < data.architecture.length - 1
          ? '<span class="arch-arrow" aria-hidden="true"><i class="fas fa-arrow-right"></i></span>'
          : '';
        return `<span class="arch-node" style="--node-delay: ${idx * 75}ms;">${node}</span>${arrow}`;
      })
      .join('');

    const stackHtml = data.stack.map((t) => `<span class="mono-tag">${t}</span>`).join('');
    const bulletsHtml = data.decisions
      .map((item) => `<li><i class="fas fa-check" aria-hidden="true"></i><span>${item}</span></li>`)
      .join('');

    drawerBody.innerHTML = `
      <img src="${data.image}" alt="${data.title}" class="drawer-hero-img">
      <div class="project-meta-line">${stackHtml}</div>
      <div class="drawer-section">
        <h4>Problem Statement</h4>
        <p>${data.problem}</p>
      </div>
      <div class="drawer-section">
        <h4>System Architecture</h4>
        <div class="arch-flow">${archHtml}</div>
      </div>
      <div class="drawer-section">
        <h4>Key Engineering Decisions</h4>
        <ul class="drawer-bullets">${bulletsHtml}</ul>
      </div>
      <div class="drawer-footer-actions">
        <a href="${data.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
          <i class="fab fa-github" aria-hidden="true"></i>
          <span>${data.repoLabel}</span>
        </a>
        <a href="#contact" class="btn btn-outline btn-sm" id="drawerContactBtn">
          <span>Discuss This Project</span>
        </a>
      </div>
    `;

    $('#drawerContactBtn', drawerBody)?.addEventListener('click', closeCaseStudy);

    caseBackdrop.hidden = false;
    caseDrawer.classList.add('open');
    caseDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeCaseDrawerBtn?.focus();
  }

  function closeCaseStudy() {
    if (!caseDrawer || !caseBackdrop) return;
    caseDrawer.classList.remove('open');
    caseDrawer.setAttribute('aria-hidden', 'true');
    caseBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  $$('.case-study-trigger').forEach((btn) => {
    btn.addEventListener('click', () => openCaseStudy(btn.getAttribute('data-project')));
  });
  closeCaseDrawerBtn?.addEventListener('click', closeCaseStudy);
  caseBackdrop?.addEventListener('click', closeCaseStudy);

  /* ---------- 7. Resume Preview Modal ---------- */
  const resumeModal = $('#resumeModal');
  const openResumeBtn = $('#openResumeBtn');
  const mobileResumeBtn = $('#mobileResumeBtn');
  const closeResumeModalBtn = $('#closeResumeModal');

  function openResumeModal() {
    if (!resumeModal) return;
    closeMobileDrawer();
    resumeModal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeResumeModalBtn?.focus();
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.hidden = true;
    document.body.style.overflow = '';
  }

  openResumeBtn?.addEventListener('click', openResumeModal);
  mobileResumeBtn?.addEventListener('click', openResumeModal);
  closeResumeModalBtn?.addEventListener('click', closeResumeModal);
  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) closeResumeModal();
  });

  /* ---------- 8. Command Palette (Ctrl+K / Cmd+K) ---------- */
  const cmdModal = $('#cmdModal');
  const cmdInput = $('#cmdInput');
  const cmdList = $('#cmdList');
  const cmdOpenBtn = $('#cmdOpenBtn');
  const footerCmdBtn = $('#footerCmdBtn');

  const COMMANDS = [
    { label: 'Go to About & Philosophy', tag: 'Section', icon: 'fas fa-user', run: () => navigateTo('#about') },
    { label: 'Go to Skills & Capabilities', tag: 'Section', icon: 'fas fa-code', run: () => navigateTo('#skills') },
    { label: 'Go to Projects & Case Studies', tag: 'Section', icon: 'fas fa-folder-open', run: () => navigateTo('#projects') },
    { label: 'Go to Interactive Architecture Lab & CLI', tag: 'Section', icon: 'fas fa-terminal', run: () => navigateTo('#lab') },
    { label: 'Go to Education', tag: 'Section', icon: 'fas fa-graduation-cap', run: () => navigateTo('#education') },
    { label: 'Go to Leadership & Extra-Curriculars', tag: 'Section', icon: 'fas fa-users', run: () => navigateTo('#leadership') },
    { label: 'Go to Contact', tag: 'Section', icon: 'fas fa-envelope', run: () => navigateTo('#contact') },
    { label: 'Open AI Portfolio Assistant & JD Fit Analyzer', tag: 'AI', icon: 'fas fa-wand-magic-sparkles', run: () => openAiPanel() },
    { label: 'Open .NET Management System Case Study', tag: 'Case Study', icon: 'fas fa-diagram-project', run: () => openCaseStudy('dotnet-system') },
    { label: 'Preview Resume (PDF)', tag: 'Action', icon: 'fas fa-file-pdf', run: () => openResumeModal() },
    { label: 'Copy Email (tashfique187@gmail.com)', tag: 'Action', icon: 'far fa-copy', run: () => copyText('tashfique187@gmail.com') },
    { label: 'Toggle Light / Dark Theme', tag: 'Preference', icon: 'fas fa-circle-half-stroke', run: () => toggleTheme() },
    { label: 'Open GitHub Profile (@MightyMahbub)', tag: 'External', icon: 'fab fa-github', run: () => window.open('https://github.com/MightyMahbub', '_blank', 'noopener,noreferrer') }
  ];

  let filteredCmds = [...COMMANDS];
  let selectedIdx = 0;

  function navigateTo(hash) {
    const target = $(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }

  function renderCommands() {
    if (!cmdList) return;
    if (filteredCmds.length === 0) {
      cmdList.innerHTML = '<div class="cmd-empty">No matching commands found.</div>';
      return;
    }

    cmdList.innerHTML = filteredCmds
      .map(
        (cmd, idx) => `
        <button type="button" class="cmd-item ${idx === selectedIdx ? 'selected' : ''}" role="option" aria-selected="${idx === selectedIdx}" data-idx="${idx}">
          <span class="cmd-item-left">
            <i class="${cmd.icon}" aria-hidden="true"></i>
            <span>${cmd.label}</span>
          </span>
          <span class="cmd-item-tag">${cmd.tag}</span>
        </button>`
      )
      .join('');

    $$('.cmd-item', cmdList).forEach((item) => {
      item.addEventListener('click', () => {
        const idx = Number(item.getAttribute('data-idx'));
        executeCommand(idx);
      });
    });
  }

  function executeCommand(idx) {
    const cmd = filteredCmds[idx];
    closeCmdPalette();
    if (cmd) cmd.run();
  }

  function openCmdPalette() {
    if (!cmdModal || !cmdInput) return;
    cmdModal.hidden = false;
    cmdInput.value = '';
    filteredCmds = [...COMMANDS];
    selectedIdx = 0;
    renderCommands();
    cmdInput.focus();
  }

  function closeCmdPalette() {
    if (!cmdModal) return;
    cmdModal.hidden = true;
  }

  cmdOpenBtn?.addEventListener('click', openCmdPalette);
  footerCmdBtn?.addEventListener('click', openCmdPalette);
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) closeCmdPalette();
  });

  cmdInput?.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    filteredCmds = COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
    );
    selectedIdx = 0;
    renderCommands();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal?.hidden) openCmdPalette();
      else closeCmdPalette();
      return;
    }

    if (e.key === 'Escape') {
      if (!cmdModal?.hidden) closeCmdPalette();
      if (caseDrawer?.classList.contains('open')) closeCaseStudy();
      if (!resumeModal?.hidden) closeResumeModal();
      if (mobileDrawer?.classList.contains('open')) closeMobileDrawer();
      if (!aiPanel?.hidden) closeAiPanel();
      return;
    }

    if (!cmdModal?.hidden && filteredCmds.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % filteredCmds.length;
        renderCommands();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filteredCmds.length) % filteredCmds.length;
        renderCommands();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommand(selectedIdx);
      }
    }
  });

  /* ---------- 9. Live GitHub Engineering Snapshot ---------- */
  async function loadGitHubStats() {
    const reposEl = $('#ghRepos');
    const followersEl = $('#ghFollowers');
    if (!reposEl || !followersEl) return;

    const cacheKey = 'tmj-gh-stats-v1';
    try {
      const cachedRaw = sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.ts < 30 * 60 * 1000) {
          reposEl.textContent = cached.repos;
          followersEl.textContent = cached.followers;
          return;
        }
      }

      const res = await fetch('https://api.github.com/users/MightyMahbub');
      if (!res.ok) throw new Error('GitHub API unavailable');
      const data = await res.json();
      const repos = String(data.public_repos ?? '4+');
      const followers = String(data.followers ?? '—');

      reposEl.textContent = repos;
      followersEl.textContent = followers;
      sessionStorage.setItem(cacheKey, JSON.stringify({ repos, followers, ts: Date.now() }));
    } catch {
      reposEl.textContent = '4+';
      followersEl.textContent = 'Active';
    }
  }
  loadGitHubStats();

  /* ---------- 10. Contact Form AJAX Submission ---------- */
  const contactForm = $('#contactForm');
  const formStatus = $('#formStatus');
  const submitBtn = $('#submitBtn');

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!submitBtn || !formStatus) return;

    submitBtn.disabled = true;
    formStatus.textContent = 'Sending message...';

    try {
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });

      if (res.ok) {
        contactForm.reset();
        formStatus.textContent = 'Thank you — your message has been sent.';
        showToast('Message sent successfully');
      } else {
        formStatus.textContent = 'Could not send right now. Please email tashfique187@gmail.com directly.';
      }
    } catch {
      formStatus.textContent = 'Network error. Please email tashfique187@gmail.com directly.';
    } finally {
      submitBtn.disabled = false;
    }
  });

  /* ---------- 11. Executive Motion Enhancements ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A. Top Scroll Progress Bar
  const scrollProgress = $('#scrollProgress');
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // B. Smooth Role Subtitle Rotator
  const roleRotator = $('#roleRotator');
  if (roleRotator && !prefersReducedMotion) {
    const roles = [
      '.NET & Backend Developer',
      'C++ & Algorithms Builder',
      'Security-Minded Engineer',
      'Clean Architecture Advocate'
    ];
    let roleIdx = 0;
    setInterval(() => {
      roleRotator.classList.add('is-switching');
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleRotator.textContent = roles[roleIdx];
        roleRotator.classList.remove('is-switching');
      }, 320);
    }, 3200);
  }

  // C. Cursor-Tracking Spotlight Glow on Cards
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    $$('.card-surface').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });

    // D. Subtle 3D Tilt on Hero Portrait Card
    const portraitCard = $('#portraitTiltCard');
    if (portraitCard) {
      portraitCard.addEventListener('mousemove', (e) => {
        const rect = portraitCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        portraitCard.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-3px)`;
      });
      portraitCard.addEventListener('mouseleave', () => {
        portraitCard.style.transform = '';
      });
    }
  }

  // E. Staggered Cascade Reveals for Cards
  const staggerGroups = [
    '.skills-grid .skill-card',
    '.projects-grid .project-card',
    '.edu-grid .edu-card',
    '.leadership-grid .leadership-card'
  ];

  const allStaggerItems = [];
  staggerGroups.forEach((selector) => {
    $$(selector).forEach((el, idx) => {
      el.classList.add('stagger-item');
      el.style.setProperty('--stagger', `${idx * 90}ms`);
      allStaggerItems.push(el);
    });
  });

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const staggerObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    allStaggerItems.forEach((el) => staggerObserver.observe(el));
  } else {
    allStaggerItems.forEach((el) => el.classList.add('is-visible'));
  }

  // F. Smooth KPI Number Count-Up
  const kpiEls = $$('[data-count-to]');
  function animateCount(el) {
    const target = parseFloat(el.getAttribute('data-count-to'));
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const startVal = target > 1000 ? target - 28 : 0;
    const duration = 1100;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;
      el.textContent = `${current.toFixed(decimals)}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = `${target.toFixed(decimals)}${suffix}`;
    }
    requestAnimationFrame(frame);
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window && kpiEls.length) {
    const kpiObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    kpiEls.forEach((el) => kpiObserver.observe(el));
  }

  /* ---------- 12. Interactive Hero Constellation Canvas ---------- */
  const heroCanvas = $('#heroCanvas');
  if (heroCanvas && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    const heroSection = $('#home');
    let width = 0;
    let height = 0;
    let particles = [];
    let pointer = { x: -9999, y: -9999 };
    let rafId = null;
    let heroVisible = true;

    function initCanvas() {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 680 ? 28 : 54;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.6 + 1.1
      }));
    }

    function drawFrame() {
      if (!heroVisible) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const isDark = rootEl.getAttribute('data-theme') === 'dark';
      const dotColor = isDark ? 'rgba(96, 165, 250, 0.55)' : 'rgba(29, 78, 216, 0.35)';
      const lineBase = isDark ? '96, 165, 250' : '29, 78, 216';
      const maxDist = width < 680 ? 95 : 130;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Gentle pointer attraction
        const dxp = pointer.x - p.x;
        const dyp = pointer.y - p.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP < 150 && distP > 1) {
          p.x += (dxp / distP) * 0.25;
          p.y += (dyp / distP) * 0.25;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * (isDark ? 0.24 : 0.16);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    heroSection?.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    heroSection?.addEventListener('mouseleave', () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    if ('IntersectionObserver' in window && heroSection) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible && !rafId) rafId = requestAnimationFrame(drawFrame);
      }).observe(heroSection);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initCanvas, 150);
    });

    initCanvas();
    rafId = requestAnimationFrame(drawFrame);
  }

  /* ---------- 13. Live Dhaka (UTC+6) Clock Telemetry ---------- */
  const dhakaClock = $('#dhakaClock');
  function updateDhakaClock() {
    if (!dhakaClock) return;
    try {
      const now = new Date();
      dhakaClock.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now);
    } catch {
      dhakaClock.textContent = 'Dhaka, BD';
    }
  }
  updateDhakaClock();
  setInterval(updateDhakaClock, 1000);

  /* ---------- 14. Interactive .NET Layered Architecture Simulator ---------- */
  const PIPELINE_LAYERS = {
    client: {
      file: 'ClientRequest.js',
      latency: 'Step 1 · ~4ms',
      code: `// Authenticated JSON payload dispatched to .NET API\nconst response = await fetch('/api/v1/records', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ title: 'Inventory Audit', status: 'Active' })\n});`,
      note: 'Client validates input shape before dispatch and renders optimistic UI feedback cleanly.'
    },
    auth: {
      file: 'AuthMiddleware.cs',
      latency: 'Step 2 · ~2ms',
      code: `// ASP.NET Core authorization & role verification\n[Authorize(Roles = "Admin,Manager")]\npublic async Task InvokeAsync(HttpContext context) {\n    if (!context.User.Identity?.IsAuthenticated ?? true)\n        context.Response.StatusCode = StatusCodes.Status401Unauthorized;\n}`,
      note: 'Blocks unauthenticated or unauthorized traffic at the pipeline boundary before touching business logic.'
    },
    controller: {
      file: 'RecordsController.cs',
      latency: 'Step 3 · ~3ms',
      code: `[HttpPost]\npublic async Task<IActionResult> Create([FromBody] CreateRecordDto dto) {\n    if (!ModelState.IsValid) return BadRequest(ModelState);\n    var created = await _recordService.CreateAsync(dto);\n    return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);\n}`,
      note: 'Thin controller enforces DTO validation and delegates all domain logic to the Service Layer.'
    },
    service: {
      file: 'RecordService.cs',
      latency: 'Step 4 · ~5ms',
      code: `public async Task<RecordDto> CreateAsync(CreateRecordDto dto) {\n    var entity = new Record(dto.Title.Trim(), dto.Status);\n    await _repository.AddAsync(entity);\n    return RecordDto.FromEntity(entity);\n}`,
      note: 'Encapsulates OOP domain rules and stays unit-testable via repository interfaces.'
    },
    database: {
      file: 'RecordRepository.sql',
      latency: 'Step 5 · ~8ms (201 Created)',
      code: `-- Parameterized SQL Server insert (SQL injection safe)\nINSERT INTO dbo.Records (Title, Status, CreatedUtc)\nOUTPUT INSERTED.Id\nVALUES (@Title, @Status, SYSUTCDATETIME());`,
      note: 'Normalized SQL Server schema with parameterized queries ensures integrity and security.'
    }
  };

  const pipeNodes = $$('.pipe-node');
  const pipeConnectors = $$('.pipe-connector');
  const inspectorFile = $('#inspectorFile');
  const inspectorLatency = $('#inspectorLatency');
  const inspectorCode = $('#inspectorCode');
  const inspectorNote = $('#inspectorNote');
  const flowStatusBadge = $('#flowStatusBadge');
  const simulateFlowBtn = $('#simulateFlowBtn');
  let flowRunning = false;

  function selectLayer(key) {
    const info = PIPELINE_LAYERS[key];
    if (!info) return;
    pipeNodes.forEach((n) => {
      const active = n.getAttribute('data-layer') === key;
      n.classList.toggle('active', active);
      n.setAttribute('aria-selected', String(active));
    });
    if (inspectorFile) inspectorFile.textContent = info.file;
    if (inspectorLatency) inspectorLatency.textContent = info.latency;
    if (inspectorCode) inspectorCode.textContent = info.code;
    if (inspectorNote) inspectorNote.textContent = info.note;
  }

  pipeNodes.forEach((node) => {
    node.addEventListener('click', () => {
      if (flowRunning) return;
      selectLayer(node.getAttribute('data-layer'));
      if (flowStatusBadge) flowStatusBadge.textContent = `Inspecting ${node.querySelector('strong')?.textContent}`;
    });
  });

  selectLayer('client');

  simulateFlowBtn?.addEventListener('click', async () => {
    if (flowRunning) return;
    flowRunning = true;
    simulateFlowBtn.disabled = true;
    const order = ['client', 'auth', 'controller', 'service', 'database'];

    for (let i = 0; i < order.length; i++) {
      selectLayer(order[i]);
      pipeNodes[i]?.classList.add('is-pulsing');
      if (i > 0) pipeConnectors[i - 1]?.classList.add('active');
      if (flowStatusBadge) flowStatusBadge.textContent = `Tracing Step ${i + 1}/5...`;
      await new Promise((r) => setTimeout(r, 750));
      pipeNodes[i]?.classList.remove('is-pulsing');
    }

    if (flowStatusBadge) flowStatusBadge.textContent = '201 Created · Total ~22ms';
    showToast('Simulated full .NET request pipeline (201 Created)');
    setTimeout(() => {
      pipeConnectors.forEach((c) => c.classList.remove('active'));
      flowRunning = false;
      simulateFlowBtn.disabled = false;
    }, 800);
  });

  /* ---------- 15. Interactive Developer Console (CLI) ---------- */
  const cliOutput = $('#cliOutput');
  const cliForm = $('#cliForm');
  const cliInput = $('#cliInput');
  const cliClearBtn = $('#cliClearBtn');

  const CLI_RESPONSES = {
    help: 'Available commands:\n  whoami      - Profile summary\n  stack       - Core languages & architecture\n  projects    - Selected repositories\n  education   - Academic track & GPA\n  contact     - Direct email & GitHub\n  clear       - Reset console',
    whoami: 'Tashfique Mahbub Jaami\nRole:      BSc CSE Student (AIUB) & .NET Developer\nFocus:     C#, .NET, SQL Server, C++/DSA, Secure Systems\nStatus:    Open to Software Engineering Internships',
    stack: 'Primary:   C#, .NET, SQL Server, Layered Architecture\nSystems:   C++, Java, OOP, Data Structures & Algorithms\nWeb/Tools: JavaScript (ES6+), HTML5/CSS3, REST APIs, Git',
    projects: '[1] .NET Management System (2026) — C#, .NET, SQL Server\n[2] Football Manager System (2025) — Java OOP\n[3] Pacman Arcade Engine (2024) — C++ Grid Physics\n[4] Weather Dashboard (2024) — JS + Live REST API',
    education: 'BSc CSE — AIUB (2024–2028 Expected)\nH.S.C   — BAF Shaheen College, Dhaka (GPA 5.00)\nS.S.C   — Adamjee Cantonment Public School (GPA 5.00)',
    contact: 'Email:    tashfique187@gmail.com\nGitHub:   https://github.com/MightyMahbub\nLocation: Dhaka, Bangladesh (UTC+6)'
  };

  function appendCli(cmd, res) {
    if (!cliOutput) return;
    const block = document.createElement('div');
    block.innerHTML = `<div class="cli-entry-cmd">$ ${cmd}</div><div class="cli-entry-res">${res}</div>`;
    cliOutput.appendChild(block);
    cliOutput.scrollTop = cliOutput.scrollHeight;
  }

  function runCliCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      if (cliOutput) cliOutput.innerHTML = '';
      return;
    }
    const response = CLI_RESPONSES[cmd] || `Command not found: "${cmd}". Type "help" for available commands.`;
    appendCli(cmd, response);
  }

  appendCli('whoami', CLI_RESPONSES.whoami);

  cliForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!cliInput) return;
    runCliCommand(cliInput.value);
    cliInput.value = '';
  });

  $$('.cli-chip').forEach((chip) => {
    chip.addEventListener('click', () => runCliCommand(chip.getAttribute('data-cmd') || 'help'));
  });

  cliClearBtn?.addEventListener('click', () => {
    if (cliOutput) cliOutput.innerHTML = '';
  });

  /* ---------- 16. Client-Side AI Portfolio Assistant & JD Fit Analyzer ---------- */
  const aiFab = $('#aiFab');
  const aiPanel = $('#aiPanel');
  const aiCloseBtn = $('#aiCloseBtn');
  const aiTabs = $$('.ai-tab');
  const aiViewChat = $('#aiViewChat');
  const aiViewFit = $('#aiViewFit');
  const aiMessages = $('#aiMessages');
  const aiChatForm = $('#aiChatForm');
  const aiChatInput = $('#aiChatInput');
  const jdInput = $('#jdInput');
  const analyzeJdBtn = $('#analyzeJdBtn');
  const aiFitResult = $('#aiFitResult');

  const AI_KB = [
    {
      keywords: ['dotnet', '.net', 'c#', 'csharp', 'backend', 'hire', 'sql', 'server', 'crud', 'architecture', 'management'],
      source: 'Resume · .NET Experience',
      answer:
        'Jaami specializes in C#, the .NET ecosystem, and SQL Server. His flagship 2026 .NET Management System implements role-aware authentication, parameterized SQL CRUD operations, and clean layered OOP architecture — making him a strong fit for .NET and backend internships.'
    },
    {
      keywords: ['project', 'projects', 'github', 'portfolio', 'pacman', 'football', 'weather', 'java', 'c++', 'cpp', 'code'],
      source: 'Projects · GitHub (@MightyMahbub)',
      answer:
        'He has built 4 core projects: (1) .NET Management System (C#/.NET + SQL Server, 2026), (2) Football Manager System (Java OOP, 2025), (3) Pacman Arcade Engine (C++ grid physics & ghost routing, 2024), and (4) Real-Time Weather Dashboard (JavaScript REST API, 2024).'
    },
    {
      keywords: ['education', 'university', 'aiub', 'gpa', 'hsc', 'ssc', 'college', 'school', 'degree', 'graduation', 'study'],
      source: 'Resume · Academics',
      answer:
        'Jaami is pursuing a BSc in Computer Science & Engineering at AIUB (2024–2028 expected). He achieved a perfect GPA 5.00 in both H.S.C (BAF Shaheen College, Dhaka, 2023) and S.S.C (Adamjee Cantonment Public School, 2021).'
    },
    {
      keywords: ['leadership', 'mun', 'debate', 'purnota', 'extra', 'team', 'communication', 'pr', 'marketing', 'club'],
      source: 'Resume · Leadership',
      answer:
        'He brings 6+ leadership roles: Executive Member at Purnota Foundation (2019–Present), Founding Member of Adamjee School English Debating Club, Director of PR at Divine Youth Global MUN \'21, Director of Marketing at EMUNGA \'21, and Deputy Head of Academics at Council of War MUN \'20.'
    },
    {
      keywords: ['language', 'languages', 'english', 'bangla', 'bengali', 'japanese', 'speak'],
      source: 'Resume · Languages',
      answer:
        'Jaami is a native Bengali speaker, professionally fluent in English, and currently learning Japanese (Beginner level).'
    },
    {
      keywords: ['contact', 'email', 'reach', 'location', 'dhaka', 'available', 'internship', 'hire', 'phone'],
      source: 'Contact · Availability',
      answer:
        'He is based in Dhaka, Bangladesh (UTC+6) and open to .NET & Software Engineering internships. Reach him directly at tashfique187@gmail.com or via GitHub (@MightyMahbub).'
    }
  ];

  function openAiPanel() {
    if (!aiPanel) return;
    aiPanel.hidden = false;
    aiFab?.setAttribute('aria-expanded', 'true');
    if (aiMessages && aiMessages.children.length === 0) {
      addBotMessage(
        'Hello! I am Jaami\'s client-side AI brief. Ask anything about his .NET work, projects, or GPA — or switch to JD Fit Analyzer to score a job description.',
        'System · Grounded in Resume'
      );
    }
    aiChatInput?.focus();
  }

  function closeAiPanel() {
    if (!aiPanel) return;
    aiPanel.hidden = true;
    aiFab?.setAttribute('aria-expanded', 'false');
  }

  aiFab?.addEventListener('click', () => {
    if (aiPanel?.hidden) openAiPanel();
    else closeAiPanel();
  });
  aiCloseBtn?.addEventListener('click', closeAiPanel);

  aiTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-ai-tab');
      aiTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (aiViewChat) aiViewChat.hidden = mode !== 'chat';
      if (aiViewFit) aiViewFit.hidden = mode !== 'fit';
    });
  });

  function addBotMessage(text, source, stream = false) {
    if (!aiMessages) return;
    const msg = document.createElement('div');
    msg.className = 'ai-msg ai-msg-bot';
    const bodySpan = document.createElement('div');
    msg.appendChild(bodySpan);
    aiMessages.appendChild(msg);

    if (!stream || prefersReducedMotion) {
      bodySpan.textContent = text;
      if (source) {
        const src = document.createElement('span');
        src.className = 'ai-msg-source';
        src.textContent = `[${source}]`;
        msg.appendChild(src);
      }
      aiMessages.scrollTop = aiMessages.scrollHeight;
      return;
    }

    const words = text.split(' ');
    let idx = 0;
    const timer = setInterval(() => {
      bodySpan.textContent += (idx === 0 ? '' : ' ') + words[idx];
      idx++;
      aiMessages.scrollTop = aiMessages.scrollHeight;
      if (idx >= words.length) {
        clearInterval(timer);
        if (source) {
          const src = document.createElement('span');
          src.className = 'ai-msg-source';
          src.textContent = `[${source}]`;
          msg.appendChild(src);
          aiMessages.scrollTop = aiMessages.scrollHeight;
        }
      }
    }, 26);
  }

  function retrieveAnswer(query) {
    const tokens = query.toLowerCase().replace(/[^a-z0-9#+. ]/g, ' ').split(/\s+/).filter(Boolean);
    let best = null;
    let bestScore = 0;

    for (const entry of AI_KB) {
      let score = 0;
      for (const tok of tokens) {
        if (entry.keywords.some((k) => k === tok || (tok.length > 3 && k.includes(tok)))) {
          score += 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }

    if (best && bestScore > 0) return best;
    return {
      source: 'Portfolio Summary',
      answer:
        'Tashfique Mahbub Jaami is an AIUB BSc CSE student (GPA 5.00 in HSC/SSC) focused on C#/.NET, SQL Server, C++/DSA, and Java OOP. Try asking specifically about his .NET projects, education, leadership, or contact details.'
    };
  }

  function handleAiQuestion(raw) {
    const q = raw.trim();
    if (!q || !aiMessages) return;
    const userBubble = document.createElement('div');
    userBubble.className = 'ai-msg ai-msg-user';
    userBubble.textContent = q;
    aiMessages.appendChild(userBubble);
    aiMessages.scrollTop = aiMessages.scrollHeight;

    const hit = retrieveAnswer(q);
    setTimeout(() => addBotMessage(hit.answer, hit.source, true), 180);
  }

  aiChatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!aiChatInput) return;
    handleAiQuestion(aiChatInput.value);
    aiChatInput.value = '';
  });

  $$('[data-q]').forEach((chip) => {
    chip.addEventListener('click', () => handleAiQuestion(chip.getAttribute('data-q') || ''));
  });

  /* JD Fit Analyzer Engine */
  const SAMPLE_JDS = {
    dotnet:
      'Seeking a .NET Backend Intern with strong C#, SQL Server, OOP, CRUD, layered architecture, authentication, Git, and problem-solving skills.',
    swe:
      'Junior Software Engineer Intern: proficiency in C++, Java, or C#, solid Data Structures & Algorithms (DSA), REST API integration, JavaScript, Agile teamwork, and strong English communication.'
  };

  const SKILL_CATALOG = [
    { label: 'C# / .NET', terms: ['c#', '.net', 'dotnet', 'asp.net'] },
    { label: 'SQL / DBMS', terms: ['sql', 'database', 'dbms', 'relational', 'crud'] },
    { label: 'C++ & DSA', terms: ['c++', 'dsa', 'algorithms', 'data structures'] },
    { label: 'Java & OOP', terms: ['java', 'oop', 'object-oriented', 'layered', 'architecture'] },
    { label: 'Web & REST APIs', terms: ['javascript', 'html', 'css', 'api', 'rest', 'web', 'frontend'] },
    { label: 'Auth & Security', terms: ['auth', 'authentication', 'security', 'cybersecurity'] },
    { label: 'Git & Agile', terms: ['git', 'github', 'agile', 'version control'] },
    { label: 'Leadership & Comm.', terms: ['communication', 'leadership', 'english', 'team', 'problem solving', 'problem-solving'] }
  ];

  $$('[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-sample');
      if (jdInput && SAMPLE_JDS[key]) jdInput.value = SAMPLE_JDS[key];
    });
  });

  analyzeJdBtn?.addEventListener('click', () => {
    const text = (jdInput?.value || '').trim().toLowerCase();
    if (!text) {
      showToast('Paste a job description or click a sample role first.');
      return;
    }

    const matched = SKILL_CATALOG.filter((s) => s.terms.some((t) => text.includes(t)));
    const score = Math.min(96, Math.max(42, Math.round(45 + (matched.length / SKILL_CATALOG.length) * 55)));
    const verdict =
      score >= 80
        ? 'Strong Alignment — Directly backed by his .NET, SQL, and OOP project track.'
        : score >= 65
          ? 'Solid Match — Core CS fundamentals and backend skills align well.'
          : 'Transferable Fit — Strong CS/DSA foundation with fast ramp-up capability.';

    if (aiFitResult) {
      aiFitResult.hidden = false;
      aiFitResult.innerHTML = `
        <div class="fit-score-head">
          <span>Role Alignment Score</span>
          <span class="fit-score-val">${score}%</span>
        </div>
        <div class="fit-bar-track"><div class="fit-bar-fill" style="width: 0%;"></div></div>
        <span class="fit-meta-lbl">Matched Competencies (${matched.length})</span>
        <div class="fit-pills">
          ${matched.length ? matched.map((m) => `<span class="fit-pill">${m.label}</span>`).join('') : '<span class="fit-pill">CS &amp; Problem Solving</span>'}
        </div>
        <p class="fit-summary">${verdict}</p>
      `;
      requestAnimationFrame(() => {
        const bar = $('.fit-bar-fill', aiFitResult);
        if (bar) bar.style.width = `${score}%`;
      });
    }
  });

  /* ---------- 17. Optional Web Audio API Micro-Sound Feedback (OFF by Default) ---------- */
  const soundToggle = $('#soundToggle');
  const soundIcon = $('#soundIcon');
  let soundEnabled = false;
  let audioCtx = null;

  function playUiTick(freq = 540, dur = 0.028, gainVal = 0.03) {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  soundToggle?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute('aria-pressed', String(soundEnabled));
    soundToggle.title = soundEnabled ? 'UI Sound Effects (On)' : 'UI Sound Effects (Off)';
    if (soundIcon) soundIcon.className = soundEnabled ? 'fas fa-volume-high' : 'fas fa-volume-xmark';
    if (soundEnabled) playUiTick(660, 0.04, 0.035);
    showToast(`UI sound effects ${soundEnabled ? 'enabled' : 'muted'}`);
  });

  document.addEventListener('click', (e) => {
    if (!soundEnabled) return;
    const interactive = e.target.closest('button, a.btn, .pipe-node, .cli-chip, .radar-pill, .filter-btn');
    if (interactive && interactive !== soundToggle) {
      playUiTick(520, 0.024, 0.025);
    }
  });

  /* ---------- 18. Custom Precision Cursor Ring & Magnetic Buttons (Desktop) ---------- */
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const cursorRing = $('#cursorRing');
  const cursorLabel = $('#cursorLabel');

  if (!prefersReducedMotion && isFinePointer && cursorRing) {
    let cx = -100, cy = -100, tx = -100, ty = -100;
    let ringVisible = false;

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!ringVisible) {
        ringVisible = true;
        cursorRing.classList.add('is-active');
      }
    });

    document.addEventListener('mouseleave', () => {
      ringVisible = false;
      cursorRing.classList.remove('is-active');
    });

    document.addEventListener('mouseover', (e) => {
      const proj = e.target.closest('.project-card-media, .project-featured-media');
      const interactive = e.target.closest('a, button, input, textarea, [role="slider"]');
      if (proj) {
        cursorRing.classList.add('is-view');
        cursorRing.classList.remove('is-hover');
        if (cursorLabel) cursorLabel.textContent = 'VIEW';
      } else if (interactive) {
        cursorRing.classList.add('is-hover');
        cursorRing.classList.remove('is-view');
        if (cursorLabel) cursorLabel.textContent = '';
      } else {
        cursorRing.classList.remove('is-hover', 'is-view');
        if (cursorLabel) cursorLabel.textContent = '';
      }
    });

    function animateCursor() {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      const w = cursorRing.offsetWidth || 28;
      const h = cursorRing.offsetHeight || 28;
      cursorRing.style.transform = `translate3d(${(cx - w / 2).toFixed(1)}px, ${(cy - h / 2).toFixed(1)}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    // Magnetic Pull on Primary Buttons, Social Icons & AI FAB
    $$('.btn-primary, .social-btn, .ai-fab').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const mx = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const my = (e.clientY - rect.top - rect.height / 2) * 0.18;
        el.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });

    // 3D Glassmorphic Tilt on Project Cards
    $$('.project-card, .project-featured').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 19. Floating Section Progress Dots & Scroll Parallax ---------- */
  const sectionDots = $$('.s-dot');
  const dotTargets = sectionDots.map((d) => $(d.getAttribute('href'))).filter(Boolean);
  const portraitWrap = $('#portraitTiltCard');

  function updateDotsAndParallax() {
    const pos = window.scrollY + window.innerHeight * 0.35;
    let activeId = 'home';
    for (const sec of dotTargets) {
      if (pos >= sec.offsetTop) activeId = sec.id;
    }
    sectionDots.forEach((dot) => {
      dot.classList.toggle('active', dot.getAttribute('href') === `#${activeId}`);
    });

    if (!prefersReducedMotion && portraitWrap && window.innerWidth > 980 && window.scrollY < 700) {
      const offset = window.scrollY * 0.04;
      portraitWrap.style.marginTop = `${offset.toFixed(1)}px`;
    }
  }
  window.addEventListener('scroll', updateDotsAndParallax, { passive: true });
  updateDotsAndParallax();

  /* ---------- 20. Kinetic Text Decode / Scramble on Section Eyebrows ---------- */
  const eyebrows = $$('.section-eyebrow');
  const SCRAMBLE_CHARS = '01/#ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function scrambleReveal(el) {
    const finalText = el.dataset.origText || el.textContent;
    el.dataset.origText = finalText;
    let iteration = 0;
    const interval = setInterval(() => {
      el.textContent = finalText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '/' || idx < iteration) return finalText[idx];
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');
      iteration += 0.65;
      if (iteration >= finalText.length) {
        el.textContent = finalText;
        clearInterval(interval);
      }
    }, 24);
  }

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const eyeObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            scrambleReveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    eyebrows.forEach((el) => eyeObserver.observe(el));
  }

  /* ---------- 21. Interactive Animated Skill Radar Chart (<canvas>) ---------- */
  const radarCanvas = $('#skillRadarCanvas');
  const radarDetailText = $('#radarDetailText');
  const radarPills = $$('.radar-pill');

  const RADAR_DATA = [
    { label: 'C# / .NET', val: 0.9, detail: 'C# / .NET (90%): Primary backend stack — built a layered web management system with auth and structured CRUD.' },
    { label: 'SQL & DBMS', val: 0.85, detail: 'SQL & DBMS (85%): Relational schema normalization, SQL Server integration, and parameterized queries.' },
    { label: 'C++ & DSA', val: 0.86, detail: 'C++ & DSA (86%): Strong algorithmic foundations, 2D grid physics, and deterministic game-loop architecture.' },
    { label: 'Java OOP', val: 0.82, detail: 'Java OOP (82%): Encapsulation, polymorphism, and collections applied in the Football Manager System.' },
    { label: 'Web & APIs', val: 0.8, detail: 'Web & APIs (80%): Semantic HTML5, modern CSS design systems, ES6+ JavaScript, and async REST APIs.' },
    { label: 'Leadership', val: 0.92, detail: 'Leadership (92%): 6+ executive roles across MUN, English debating, and Purnota Foundation since 2019.' }
  ];

  let radarProgress = prefersReducedMotion ? 1 : 0;
  let activeRadarAxis = 0;

  function drawRadar() {
    if (!radarCanvas) return;
    const ctx = radarCanvas.getContext('2d');
    const w = radarCanvas.width;
    const h = radarCanvas.height;
    const cx = w / 2;
    const cy = h / 2 + 4;
    const radius = Math.min(w, h) * 0.34;
    const count = RADAR_DATA.length;
    const isDark = rootEl.getAttribute('data-theme') === 'dark';

    ctx.clearRect(0, 0, w, h);

    const gridColor = isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(100, 116, 139, 0.22)';
    const textColor = isDark ? '#cbd5e1' : '#334155';
    const accent = isDark ? '#3b82f6' : '#1d4ed8';
    const fillCol = isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(29, 78, 216, 0.14)';

    // Concentric rings
    for (let ring = 1; ring <= 4; ring++) {
      const r = (radius * ring) / 4;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Spokes & Labels
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.strokeStyle = gridColor;
      ctx.stroke();

      const lx = cx + Math.cos(angle) * (radius + 32);
      const ly = cy + Math.sin(angle) * (radius + 22);
      ctx.fillStyle = i === activeRadarAxis ? accent : textColor;
      ctx.fillText(RADAR_DATA[i].label, lx, ly);
    }

    // Data polygon
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const r = radius * RADAR_DATA[i].val * radarProgress;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Vertices
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
      const r = radius * RADAR_DATA[i].val * radarProgress;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      ctx.beginPath();
      ctx.arc(x, y, i === activeRadarAxis ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = i === activeRadarAxis ? '#38bdf8' : accent;
      ctx.fill();
    }
  }

  function selectRadarAxis(idx) {
    activeRadarAxis = idx;
    radarPills.forEach((p, i) => p.classList.toggle('active', i === idx));
    if (radarDetailText) radarDetailText.textContent = RADAR_DATA[idx].detail;
    drawRadar();
  }

  radarPills.forEach((pill) => {
    const idx = Number(pill.getAttribute('data-axis'));
    pill.addEventListener('click', () => selectRadarAxis(idx));
    pill.addEventListener('mouseenter', () => selectRadarAxis(idx));
  });

  if (radarCanvas) {
    selectRadarAxis(0);
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      const radarObs = new IntersectionObserver(
        (entries, obs) => {
          if (entries[0].isIntersecting) {
            const start = performance.now();
            function grow(now) {
              const t = Math.min(1, (now - start) / 900);
              radarProgress = 1 - Math.pow(1 - t, 3);
              drawRadar();
              if (t < 1) requestAnimationFrame(grow);
            }
            requestAnimationFrame(grow);
            obs.unobserve(radarCanvas);
          }
        },
        { threshold: 0.35 }
      );
      radarObs.observe(radarCanvas);
    } else {
      drawRadar();
    }
    themeToggle?.addEventListener('click', () => setTimeout(drawRadar, 20));
  }

  /* ---------- 22. Interactive Draggable Before/After Code Diff Slider ---------- */
  const diffStage = $('#diffStage');
  const diffBeforePane = $('#diffBeforePane');
  const diffHandle = $('#diffHandle');

  if (diffStage && diffBeforePane && diffHandle) {
    let pct = 48;
    let dragging = false;

    function setDiffSplit(nextPct) {
      pct = Math.min(92, Math.max(8, nextPct));
      diffBeforePane.style.clipPath = `inset(0 ${(100 - pct).toFixed(1)}% 0 0)`;
      diffHandle.style.left = `${pct.toFixed(1)}%`;
      diffHandle.setAttribute('aria-valuenow', String(Math.round(pct)));
    }

    function updateFromClientX(clientX) {
      const rect = diffStage.getBoundingClientRect();
      const ratio = ((clientX - rect.left) / rect.width) * 100;
      setDiffSplit(ratio);
    }

    diffHandle.addEventListener('pointerdown', (e) => {
      dragging = true;
      diffHandle.setPointerCapture(e.pointerId);
    });
    diffStage.addEventListener('pointerdown', (e) => {
      dragging = true;
      updateFromClientX(e.clientX);
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });

    diffHandle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') setDiffSplit(pct - 5);
      if (e.key === 'ArrowRight') setDiffSplit(pct + 5);
    });

    setDiffSplit(48);
  }

  /* ---------- 23. Scroll-Drawing Academic & Leadership Timeline ---------- */
  const journeyTimeline = $('#journeyTimeline');
  const timelineSpineFill = $('#timelineSpineFill');
  const timelineItems = $$('.timeline-item');

  function updateTimeline() {
    if (!journeyTimeline || !timelineSpineFill) return;
    const rect = journeyTimeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / (rect.height || 1)));
    timelineSpineFill.style.height = `${(progress * 100).toFixed(1)}%`;

    timelineItems.forEach((item, idx) => {
      const threshold = (idx + 0.35) / timelineItems.length;
      item.classList.toggle('is-lit', progress >= threshold);
    });
  }

  window.addEventListener('scroll', updateTimeline, { passive: true });
  updateTimeline();
})();
