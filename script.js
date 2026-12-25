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
      { threshold: 0.01, rootMargin: '0px 0px 90px 0px' }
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

  let navTicking = false;
  window.addEventListener('scroll', () => {
    if (!navTicking) {
      navTicking = true;
      requestAnimationFrame(() => {
        updateActiveNav();
        navTicking = false;
      });
    }
  }, { passive: true });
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
    'ai-ml-engine': {
      year: 'AI & ML Case Study · 2026',
      title: 'NLP Role-Fit & Live ML Inference Engine',
      image: 'assets/net.jpg',
      stack: ['Python / ES6+', 'NLP & TF-IDF', 'Linear Regression', 'K-Means Clustering'],
      problem:
        'Recruiters evaluating engineering portfolios need instant, verifiable insight into role alignment and tangible proof of applied machine learning math without waiting on external LLM API roundtrips.',
      architecture: [
        'Input / 2D Feature Space',
        'Tokenizer & Vectorizer',
        'TF-IDF / Gradient Engine',
        'MSE & R² Evaluator',
        '60fps Canvas & Stream UI'
      ],
      decisions: [
        'Implemented zero-dependency client-side NLP retrieval and skill-matching over verified resume data with sub-5ms latency.',
        'Engineered real-time Ordinary Least Squares / Gradient Descent regression with live residual visualization and R² telemetry.',
        'Added interactive K-Means (k=3) unsupervised clustering with iterative centroid updates directly on an HTML5 Canvas.'
      ],
      repoUrl: 'https://github.com/TashfiqueMahbub/portfolio-pro',
      repoLabel: 'View Source on GitHub'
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
    caseDrawer.dataset.deepHash = `#case=${id}`;
    try { history.replaceState(null, '', `#case=${id}`); } catch {}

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
    if (location.hash.startsWith('#case=') || location.hash.startsWith('#note=')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
  }

  $$('.case-study-trigger').forEach((btn) => {
    btn.addEventListener('click', () => openCaseStudy(btn.getAttribute('data-project')));
  });
  closeCaseDrawerBtn?.addEventListener('click', closeCaseStudy);
  caseBackdrop?.addEventListener('click', closeCaseStudy);

  /* ---------- 7. Resume Preview Modal & Lazy YouTube Facade ---------- */
  const resumeModal = $('#resumeModal');
  const resumeIframe = $('#resumeIframe');
  const openResumeBtn = $('#openResumeBtn');
  const mobileResumeBtn = $('#mobileResumeBtn');
  const closeResumeModalBtn = $('#closeResumeModal');

  function openResumeModal() {
    if (!resumeModal) return;
    closeMobileDrawer();
    if (resumeIframe && !resumeIframe.getAttribute('src')) {
      resumeIframe.setAttribute('src', resumeIframe.getAttribute('data-src') || 'resume.pdf');
    }
    resumeModal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeResumeModalBtn?.focus();
  }

  const ytLiteBtn = $('#ytLiteBtn');
  const ytWrapper = $('#ytWrapper');
  ytLiteBtn?.addEventListener('click', () => {
    const vid = ytLiteBtn.getAttribute('data-yt-id');
    if (!vid || !ytWrapper) return;
    ytWrapper.innerHTML = `<iframe src="https://www.youtube.com/embed/${vid}?autoplay=1&rel=0" title="Tashfique Mahbub Jaami — Introduction Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  });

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
    { label: 'Go to Interactive Architecture & ML Workbench', tag: 'Section', icon: 'fas fa-terminal', run: () => navigateTo('#lab') },
    { label: 'Go to Engineering Notes (Technical Articles)', tag: 'Section', icon: 'fas fa-book-open', run: () => navigateTo('#notes') },
    { label: 'Go to Education', tag: 'Section', icon: 'fas fa-graduation-cap', run: () => navigateTo('#education') },
    { label: 'Go to Leadership & Extra-Curriculars', tag: 'Section', icon: 'fas fa-users', run: () => navigateTo('#leadership') },
    { label: 'Go to Contact', tag: 'Section', icon: 'fas fa-envelope', run: () => navigateTo('#contact') },
    { label: 'Open Neural Network (MLP) Visualizer', tag: 'Workbench', icon: 'fas fa-network-wired', run: () => { navigateTo('#mlPlayground'); switchWorkbenchTab('mlp'); } },
    { label: 'Open SQL Server Schema & Query Runner', tag: 'Workbench', icon: 'fas fa-database', run: () => { navigateTo('#mlPlayground'); switchWorkbenchTab('sql'); } },
    { label: 'Open A* vs. BFS Ghost Pathfinding Grid', tag: 'Workbench', icon: 'fas fa-ghost', run: () => { navigateTo('#mlPlayground'); switchWorkbenchTab('path'); } },
    { label: 'Open AI Portfolio Assistant & JD Fit Analyzer', tag: 'AI', icon: 'fas fa-wand-magic-sparkles', run: () => openAiPanel() },
    { label: 'Open .NET Management System Case Study', tag: 'Case Study', icon: 'fas fa-diagram-project', run: () => openCaseStudy('dotnet-system') },
    { label: 'Copy One-Click Recruiter Brief (ATS / Slack)', tag: 'Recruiter', icon: 'fas fa-clipboard-check', run: () => copyRecruiterBrief() },
    { label: 'Preview Resume (PDF)', tag: 'Action', icon: 'fas fa-file-pdf', run: () => openResumeModal() },
    { label: 'Copy Email (tashfique187@gmail.com)', tag: 'Action', icon: 'far fa-copy', run: () => copyText('tashfique187@gmail.com') },
    { label: 'Toggle Light / Dark Theme', tag: 'Preference', icon: 'fas fa-circle-half-stroke', run: () => toggleTheme() },
    { label: 'Switch Accent Palette (Cobalt / Violet / Emerald / Amber)', tag: 'Preference', icon: 'fas fa-palette', run: () => cycleAccentPalette() },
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

  // A. Top Scroll Progress Bar (rAF-throttled)
  const scrollProgress = $('#scrollProgress');
  let progTicking = false;
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', () => {
    if (!progTicking) {
      progTicking = true;
      requestAnimationFrame(() => {
        updateScrollProgress();
        progTicking = false;
      });
    }
  }, { passive: true });
  updateScrollProgress();

  // B. Smooth Role Subtitle Rotator
  const roleRotator = $('#roleRotator');
  if (roleRotator && !prefersReducedMotion) {
    const roles = [
      '.NET & AI/ML Developer',
      'Python & NLP Builder',
      'C++ & Algorithms Engineer',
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
      el.style.setProperty('--stagger', `${idx * 55}ms`);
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
      { threshold: 0.01, rootMargin: '0px 0px 75px 0px' }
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

      const count = width < 680 ? 20 : 34;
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
    help: 'Available commands:\n  whoami      - Profile summary\n  ai          - AI & Machine Learning capabilities\n  stack       - Core languages & architecture\n  projects    - Selected repositories\n  education   - Academic track & GPA\n  contact     - Direct email & GitHub\n  clear       - Reset console',
    whoami: 'Tashfique Mahbub Jaami\nRole:      BSc CSE Student (AIUB) · .NET & AI/ML Developer\nFocus:     C#, .NET, Python, Applied AI/ML, SQL Server, C++/DSA\nStatus:    Open to .NET, AI/ML & SWE Internships',
    ai: 'Domains:   Supervised & Unsupervised ML, NLP Information Retrieval\nModels:    Linear Regression (OLS/GD), K-Means Clustering, TF-IDF\nTooling:   Python, Scikit-learn, NumPy, ML.NET Foundations\nLive Lab:  Scroll down inside #lab to test the 2D ML Sandbox!',
    stack: 'Primary:   C#, .NET, Python, SQL Server, Layered Architecture\nAI / ML:   NLP (TF-IDF), Regression, K-Means, Scikit-learn, NumPy\nSystems:   C++, Java, OOP, Data Structures & Algorithms, REST APIs',
    projects: '[1] .NET Management System (2026) — C#, .NET, SQL Server\n[2] NLP Role-Fit & Live ML Engine (2026) — NLP, Regression, K-Means\n[3] Football Manager System (2025) — Java OOP\n[4] Pacman Arcade Engine (2024) — C++ Grid Physics\n[5] Weather Dashboard (2024) — JS + Live REST API',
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
      keywords: ['ai', 'ml', 'machine', 'learning', 'nlp', 'python', 'regression', 'kmeans', 'clustering', 'scikit', 'numpy', 'data', 'model'],
      source: 'Resume · AI & Machine Learning',
      answer:
        'Jaami combines software engineering with Applied AI/ML: Python, Scikit-learn, NumPy, ML.NET foundations, NLP retrieval (tokenization & TF-IDF), Linear Regression, and K-Means clustering. You can test his live 2D ML Inference Sandbox right inside the Engineering Lab section!'
    },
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
    aiml:
      'AI / Machine Learning Intern: Python, machine learning fundamentals (regression, clustering, classification), NLP text retrieval, NumPy/Scikit-learn, strong algorithms (DSA), SQL, and clean software engineering.',
    swe:
      'Junior Software Engineer Intern: proficiency in C++, Java, Python, or C#, solid Data Structures & Algorithms (DSA), REST API integration, JavaScript, Agile teamwork, and strong English communication.'
  };

  const SKILL_CATALOG = [
    { label: 'C# / .NET', terms: ['c#', '.net', 'dotnet', 'asp.net'] },
    { label: 'Python & AI/ML', terms: ['python', 'ai', 'ml', 'machine learning', 'regression', 'clustering', 'scikit', 'numpy'] },
    { label: 'NLP & Retrieval', terms: ['nlp', 'natural language', 'text', 'tf-idf', 'retrieval'] },
    { label: 'SQL / DBMS', terms: ['sql', 'database', 'dbms', 'relational', 'crud'] },
    { label: 'C++ & DSA', terms: ['c++', 'dsa', 'algorithms', 'data structures'] },
    { label: 'Java & OOP', terms: ['java', 'oop', 'object-oriented', 'layered', 'architecture'] },
    { label: 'Web & REST APIs', terms: ['javascript', 'html', 'css', 'api', 'rest', 'web', 'frontend'] },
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
    let ringW = 28, ringH = 28;
    let ringVisible = false;
    let cursorRaf = null;

    function animateCursor() {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      cursorRing.style.transform = `translate3d(${(cx - ringW / 2).toFixed(1)}px, ${(cy - ringH / 2).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.25 || Math.abs(ty - cy) > 0.25) {
        cursorRaf = requestAnimationFrame(animateCursor);
      } else {
        cursorRaf = null;
      }
    }

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!ringVisible) {
        ringVisible = true;
        cursorRing.classList.add('is-active');
      }
      if (!cursorRaf) cursorRaf = requestAnimationFrame(animateCursor);
    }, { passive: true });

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
        ringW = 64; ringH = 30;
        if (cursorLabel) cursorLabel.textContent = 'VIEW';
      } else if (interactive) {
        cursorRing.classList.add('is-hover');
        cursorRing.classList.remove('is-view');
        ringW = 42; ringH = 42;
        if (cursorLabel) cursorLabel.textContent = '';
      } else {
        cursorRing.classList.remove('is-hover', 'is-view');
        ringW = 28; ringH = 28;
        if (cursorLabel) cursorLabel.textContent = '';
      }
    });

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
        card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 19. Floating Section Progress Dots (rAF-throttled, zero layout thrash) ---------- */
  const sectionDots = $$('.s-dot');
  const dotTargets = sectionDots.map((d) => $(d.getAttribute('href'))).filter(Boolean);
  let dotsTicking = false;

  function updateDotsAndParallax() {
    const pos = window.scrollY + window.innerHeight * 0.35;
    let activeId = 'home';
    for (const sec of dotTargets) {
      if (pos >= sec.offsetTop) activeId = sec.id;
    }
    sectionDots.forEach((dot) => {
      dot.classList.toggle('active', dot.getAttribute('href') === `#${activeId}`);
    });
  }
  window.addEventListener('scroll', () => {
    if (!dotsTicking) {
      dotsTicking = true;
      requestAnimationFrame(() => {
        updateDotsAndParallax();
        dotsTicking = false;
      });
    }
  }, { passive: true });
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
    { label: 'AI / ML', val: 0.84, detail: 'AI / ML & NLP (84%): Python, NLP TF-IDF retrieval, Linear Regression, K-Means clustering, Scikit-learn/NumPy & ML.NET.' },
    { label: 'SQL & DBMS', val: 0.85, detail: 'SQL & DBMS (85%): Relational schema normalization, SQL Server integration, and parameterized queries.' },
    { label: 'C++ & DSA', val: 0.86, detail: 'C++ & DSA (86%): Strong algorithmic foundations, 2D grid physics, and deterministic game-loop architecture.' },
    { label: 'Java & Web', val: 0.82, detail: 'Java OOP & Web (82%): Object-oriented simulation engines, ES6+ JavaScript, and asynchronous REST APIs.' },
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

  let timelineTicking = false;
  window.addEventListener('scroll', () => {
    if (!timelineTicking) {
      timelineTicking = true;
      requestAnimationFrame(() => {
        updateTimeline();
        timelineTicking = false;
      });
    }
  }, { passive: true });
  updateTimeline();

  /* ---------- 24. Interactive Live Machine Learning Sandbox (<canvas>) ---------- */
  const mlCanvas = $('#mlSandboxCanvas');
  if (mlCanvas) {
    const mctx = mlCanvas.getContext('2d');
    const modeBtns = $$('.ml-mode-btn');
    const seedBtn = $('#mlSeedBtn');
    const clearBtn = $('#mlClearBtn');
    const algoTag = $('#mlAlgoTag');
    const modelTitle = $('#mlModelTitle');
    const modelDesc = $('#mlModelDesc');
    const m1Lbl = $('#mlMetric1Lbl');
    const m1Val = $('#mlMetric1Val');
    const m2Lbl = $('#mlMetric2Lbl');
    const m2Val = $('#mlMetric2Val');
    const m3Lbl = $('#mlMetric3Lbl');
    const m3Val = $('#mlMetric3Val');
    const sampleCountEl = $('#mlSampleCount');

    let mlMode = 'regression'; // 'regression' | 'kmeans'
    let points = []; // normalized [0..1, 0..1]
    let centroids = [];
    const CLUSTER_COLORS = ['#38bdf8', '#22c55e', '#f59e0b'];

    function seedData() {
      points = [];
      if (mlMode === 'regression') {
        const slope = 0.55 + (Math.random() - 0.5) * 0.35;
        const intercept = 0.22;
        for (let i = 0; i < 22; i++) {
          const x = 0.08 + (i / 22) * 0.84 + (Math.random() - 0.5) * 0.04;
          const y = Math.min(0.92, Math.max(0.08, intercept + slope * x + (Math.random() - 0.5) * 0.18));
          points.push({ x, y, cluster: 0 });
        }
      } else {
        const centers = [
          { x: 0.24, y: 0.3 },
          { x: 0.74, y: 0.34 },
          { x: 0.5, y: 0.76 }
        ];
        centers.forEach((c, idx) => {
          for (let i = 0; i < 10; i++) {
            points.push({
              x: Math.min(0.94, Math.max(0.06, c.x + (Math.random() - 0.5) * 0.22)),
              y: Math.min(0.92, Math.max(0.08, c.y + (Math.random() - 0.5) * 0.24)),
              cluster: idx
            });
          }
        });
      }
      runInference();
    }

    function solveRegression() {
      const n = points.length;
      if (n < 2) return { w: 0, b: 0.5, r2: 0, mse: 0 };
      let sx = 0, sy = 0;
      for (const p of points) { sx += p.x; sy += p.y; }
      const mx = sx / n, my = sy / n;
      let num = 0, den = 0;
      for (const p of points) {
        num += (p.x - mx) * (p.y - my);
        den += (p.x - mx) ** 2;
      }
      const w = den > 1e-8 ? num / den : 0;
      const b = my - w * mx;

      let ssRes = 0, ssTot = 0;
      for (const p of points) {
        const pred = w * p.x + b;
        ssRes += (p.y - pred) ** 2;
        ssTot += (p.y - my) ** 2;
      }
      const mse = ssRes / n;
      const r2 = ssTot > 1e-8 ? Math.max(0, 1 - ssRes / ssTot) : 1;
      return { w, b, r2, mse };
    }

    function solveKMeans() {
      const k = 3;
      if (points.length < k) {
        centroids = points.map((p) => ({ x: p.x, y: p.y }));
        return { inertia: 0, iters: 0 };
      }
      centroids = [
        { x: 0.2, y: 0.25 },
        { x: 0.8, y: 0.3 },
        { x: 0.5, y: 0.8 }
      ];

      let iters = 0;
      for (let step = 0; step < 12; step++) {
        iters++;
        let changed = false;
        for (const p of points) {
          let best = 0, bestDist = Infinity;
          for (let c = 0; c < k; c++) {
            const d = (p.x - centroids[c].x) ** 2 + (p.y - centroids[c].y) ** 2;
            if (d < bestDist) { bestDist = d; best = c; }
          }
          if (p.cluster !== best) { p.cluster = best; changed = true; }
        }
        const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, count: 0 }));
        for (const p of points) {
          sums[p.cluster].x += p.x;
          sums[p.cluster].y += p.y;
          sums[p.cluster].count++;
        }
        for (let c = 0; c < k; c++) {
          if (sums[c].count > 0) {
            centroids[c].x = sums[c].x / sums[c].count;
            centroids[c].y = sums[c].y / sums[c].count;
          }
        }
        if (!changed) break;
      }

      let inertia = 0;
      for (const p of points) {
        const c = centroids[p.cluster] || centroids[0];
        inertia += (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
      }
      return { inertia: inertia / points.length, iters };
    }

    function renderMlCanvas(regStats) {
      const rect = mlCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width || 600;
      const h = rect.height || 310;
      mlCanvas.width = Math.floor(w * dpr);
      mlCanvas.height = Math.floor(h * dpr);
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      mctx.clearRect(0, 0, w, h);

      // Subtle coordinate grid
      mctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      mctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 48) {
        mctx.beginPath(); mctx.moveTo(gx, 0); mctx.lineTo(gx, h); mctx.stroke();
      }
      for (let gy = 36; gy < h; gy += 48) {
        mctx.beginPath(); mctx.moveTo(0, gy); mctx.lineTo(w, gy); mctx.stroke();
      }

      const toPx = (nx, ny) => ({ px: nx * w, py: (1 - ny) * h });

      if (mlMode === 'regression') {
        if (points.length >= 2 && regStats) {
          // Residual error lines
          mctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
          mctx.setLineDash([4, 4]);
          for (const p of points) {
            const predY = regStats.w * p.x + regStats.b;
            const a = toPx(p.x, p.y);
            const b = toPx(p.x, predY);
            mctx.beginPath(); mctx.moveTo(a.px, a.py); mctx.lineTo(b.px, b.py); mctx.stroke();
          }
          mctx.setLineDash([]);

          // Regression line
          const p0 = toPx(0, regStats.b);
          const p1 = toPx(1, regStats.w + regStats.b);
          mctx.beginPath();
          mctx.moveTo(p0.px, p0.py);
          mctx.lineTo(p1.px, p1.py);
          mctx.strokeStyle = '#38bdf8';
          mctx.lineWidth = 2.5;
          mctx.stroke();
        }

        for (const p of points) {
          const { px, py } = toPx(p.x, p.y);
          mctx.beginPath();
          mctx.arc(px, py, 5, 0, Math.PI * 2);
          mctx.fillStyle = '#60a5fa';
          mctx.fill();
          mctx.strokeStyle = '#0b1120';
          mctx.lineWidth = 1.5;
          mctx.stroke();
        }
      } else {
        // K-Means links & points
        for (const p of points) {
          const c = centroids[p.cluster];
          const pt = toPx(p.x, p.y);
          if (c) {
            const ct = toPx(c.x, c.y);
            mctx.beginPath();
            mctx.moveTo(pt.px, pt.py);
            mctx.lineTo(ct.px, ct.py);
            mctx.strokeStyle = `${CLUSTER_COLORS[p.cluster % 3]}33`;
            mctx.lineWidth = 1.2;
            mctx.stroke();
          }
          mctx.beginPath();
          mctx.arc(pt.px, pt.py, 5, 0, Math.PI * 2);
          mctx.fillStyle = CLUSTER_COLORS[p.cluster % 3];
          mctx.fill();
        }

        // Centroid markers
        centroids.forEach((c, idx) => {
          const { px, py } = toPx(c.x, c.y);
          mctx.beginPath();
          mctx.arc(px, py, 9, 0, Math.PI * 2);
          mctx.fillStyle = CLUSTER_COLORS[idx % 3];
          mctx.fill();
          mctx.strokeStyle = '#ffffff';
          mctx.lineWidth = 2.5;
          mctx.stroke();
        });
      }
    }

    function runInference() {
      if (sampleCountEl) sampleCountEl.textContent = String(points.length);
      if (mlMode === 'regression') {
        const stats = solveRegression();
        const sign = stats.b >= 0 ? '+' : '-';
        if (m1Lbl) m1Lbl.textContent = 'Model Equation';
        if (m1Val) m1Val.textContent = `y = ${stats.w.toFixed(2)}x ${sign} ${Math.abs(stats.b).toFixed(2)}`;
        if (m2Lbl) m2Lbl.textContent = 'R² Fit Score';
        if (m2Val) m2Val.textContent = stats.r2.toFixed(3);
        if (m3Lbl) m3Lbl.textContent = 'MSE Loss';
        if (m3Val) m3Val.textContent = stats.mse.toFixed(4);
        renderMlCanvas(stats);
      } else {
        const km = solveKMeans();
        if (m1Lbl) m1Lbl.textContent = 'Clusters (k)';
        if (m1Val) m1Val.textContent = 'k = 3 Centroids';
        if (m2Lbl) m2Lbl.textContent = 'Iterations';
        if (m2Val) m2Val.textContent = `${km.iters} steps (Converged)`;
        if (m3Lbl) m3Lbl.textContent = 'Mean Inertia';
        if (m3Val) m3Val.textContent = km.inertia.toFixed(4);
        renderMlCanvas(null);
      }
    }

    mlCanvas.addEventListener('pointerdown', (e) => {
      const rect = mlCanvas.getBoundingClientRect();
      const nx = Math.min(0.97, Math.max(0.03, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(0.96, Math.max(0.04, 1 - (e.clientY - rect.top) / rect.height));
      points.push({ x: nx, y: ny, cluster: 0 });
      playUiTick(620, 0.02, 0.025);
      runInference();
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        mlMode = btn.getAttribute('data-ml-mode') || 'regression';
        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        if (mlMode === 'regression') {
          if (algoTag) algoTag.textContent = 'Supervised · Linear Regression';
          if (modelTitle) modelTitle.textContent = 'Real-Time Ordinary Least Squares & Residuals';
          if (modelDesc) modelDesc.textContent = 'Fits a continuous predictive line y = wx + b across your 2D feature space, rendering dashed residual errors and live R² goodness-of-fit.';
        } else {
          if (algoTag) algoTag.textContent = 'Unsupervised · K-Means Clustering';
          if (modelTitle) modelTitle.textContent = 'Iterative Centroid Partitioning (k = 3)';
          if (modelDesc) modelDesc.textContent = 'Partitions unlabeled 2D observations into 3 clusters by minimizing within-cluster Euclidean inertia until convergence.';
        }
        seedData();
      });
    });

    seedBtn?.addEventListener('click', seedData);
    clearBtn?.addEventListener('click', () => {
      points = [];
      centroids = [];
      runInference();
    });

    window.addEventListener('resize', () => requestAnimationFrame(runInference));
    seedData();
    window.__redrawMlSandbox = runInference;
  }

  /* ---------- 25. Multi-Accent Executive Palette Switcher ---------- */
  const ACCENTS = ['cobalt', 'violet', 'emerald', 'amber'];
  const accentToggleBtn = $('#accentToggleBtn');
  const accentPopover = $('#accentPopover');
  const accentOpts = $$('[data-set-accent]');

  function applyAccent(name, announce = false) {
    const valid = ACCENTS.includes(name) ? name : 'cobalt';
    if (valid === 'cobalt') rootEl.removeAttribute('data-accent');
    else rootEl.setAttribute('data-accent', valid);
    try { localStorage.setItem('tmj-accent', valid); } catch {}
    accentOpts.forEach((opt) => {
      opt.classList.toggle('active', opt.getAttribute('data-set-accent') === valid);
    });
    setTimeout(drawRadar, 20);
    if (announce) showToast(`Accent palette: ${valid.charAt(0).toUpperCase() + valid.slice(1)}`);
  }

  function cycleAccentPalette() {
    const cur = rootEl.getAttribute('data-accent') || 'cobalt';
    const next = ACCENTS[(ACCENTS.indexOf(cur) + 1) % ACCENTS.length];
    applyAccent(next, true);
  }

  applyAccent(rootEl.getAttribute('data-accent') || 'cobalt', false);

  accentToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!accentPopover) return;
    const opening = accentPopover.hidden;
    accentPopover.hidden = !opening;
    accentToggleBtn.setAttribute('aria-expanded', String(opening));
  });

  accentOpts.forEach((opt) => {
    opt.addEventListener('click', () => {
      applyAccent(opt.getAttribute('data-set-accent') || 'cobalt', true);
      if (accentPopover) accentPopover.hidden = true;
      accentToggleBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (e) => {
    if (accentPopover && !accentPopover.hidden && !e.target.closest('.accent-picker-wrap')) {
      accentPopover.hidden = true;
      accentToggleBtn?.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- 26. 5-Tab Engineering Workbench Controller ---------- */
  const wbTabs = $$('[data-wb-tab]');
  const wbPanes = $$('[data-wb-pane]');

  function switchWorkbenchTab(key) {
    wbTabs.forEach((tab) => {
      const active = tab.getAttribute('data-wb-tab') === key;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    wbPanes.forEach((pane) => {
      pane.hidden = pane.getAttribute('data-wb-pane') !== key;
    });
    requestAnimationFrame(() => {
      if (key === 'ml' && window.__redrawMlSandbox) window.__redrawMlSandbox();
      if (key === 'mlp' && window.__redrawMlp) window.__redrawMlp();
    });
  }

  wbTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchWorkbenchTab(tab.getAttribute('data-wb-tab') || 'ml');
    });
  });

  /* ---------- 27. Neural Network Forward-Pass Visualizer (MLP [3 -> 4 -> 1]) ---------- */
  const mlpCanvas = $('#mlpCanvas');
  if (mlpCanvas) {
    const nctx = mlpCanvas.getContext('2d');
    const in1 = $('#mlpIn1');
    const in2 = $('#mlpIn2');
    const in3 = $('#mlpIn3');
    const val1 = $('#mlpVal1');
    const val2 = $('#mlpVal2');
    const val3 = $('#mlpVal3');
    const outProbEl = $('#mlpOutProb');
    const outClassEl = $('#mlpOutClass');
    const randWBtn = $('#mlpRandomWeightsBtn');

    let W1 = [
      [0.85, 0.45, -0.6],
      [0.35, 0.9, -0.3],
      [-0.5, 0.65, 0.75],
      [0.7, -0.4, -0.55]
    ];
    let B1 = [0.15, 0.1, -0.05, 0.2];
    let W2 = [0.9, 0.85, -0.65, 0.7];
    let B2 = -0.25;

    const relu = (z) => Math.max(0, z);
    const sigmoid = (z) => 1 / (1 + Math.exp(-z));

    function randomizeMlpWeights() {
      W1 = W1.map((row) => row.map(() => +(Math.random() * 1.8 - 0.9).toFixed(2)));
      W2 = W2.map(() => +(Math.random() * 1.8 - 0.9).toFixed(2));
      B2 = +(Math.random() * 0.6 - 0.3).toFixed(2);
      drawMlp();
    }

    function drawMlp() {
      const x = [
        parseFloat(in1?.value || '0.8'),
        parseFloat(in2?.value || '0.65'),
        parseFloat(in3?.value || '-0.25')
      ];
      if (val1) val1.textContent = x[0].toFixed(2);
      if (val2) val2.textContent = x[1].toFixed(2);
      if (val3) val3.textContent = x[2].toFixed(2);

      const h = W1.map((row, i) => relu(row[0] * x[0] + row[1] * x[1] + row[2] * x[2] + B1[i]));
      const zOut = h.reduce((acc, hi, i) => acc + hi * W2[i], B2);
      const yHat = sigmoid(zOut);

      if (outProbEl) outProbEl.textContent = yHat.toFixed(3);
      if (outClassEl) outClassEl.textContent = yHat >= 0.5 ? `Positive (${(yHat * 100).toFixed(0)}%)` : `Negative (${(yHat * 100).toFixed(0)}%)`;

      const rect = mlpCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = rect.width || 600;
      const ht = rect.height || 310;
      mlpCanvas.width = Math.floor(w * dpr);
      mlpCanvas.height = Math.floor(ht * dpr);
      nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nctx.clearRect(0, 0, w, ht);

      const colX = [w * 0.16, w * 0.52, w * 0.85];
      const inNodes = [0, 1, 2].map((i) => ({ x: colX[0], y: ht * (0.24 + i * 0.26), val: x[i], lbl: `x${i + 1}` }));
      const hidNodes = [0, 1, 2, 3].map((i) => ({ x: colX[1], y: ht * (0.16 + i * 0.225), val: h[i], lbl: `h${i + 1}` }));
      const outNode = { x: colX[2], y: ht * 0.5, val: yHat, lbl: 'ŷ' };

      // Draw Input -> Hidden synapses
      hidNodes.forEach((hn, hi) => {
        inNodes.forEach((inn, ii) => {
          const signal = W1[hi][ii] * inn.val;
          const mag = Math.min(1, Math.abs(signal));
          nctx.beginPath();
          nctx.moveTo(inn.x, inn.y);
          nctx.lineTo(hn.x, hn.y);
          nctx.strokeStyle = signal >= 0 ? `rgba(56, 189, 248, ${(0.12 + mag * 0.7).toFixed(2)})` : `rgba(248, 113, 113, ${(0.12 + mag * 0.65).toFixed(2)})`;
          nctx.lineWidth = 1 + mag * 2.6;
          nctx.stroke();
        });
      });

      // Draw Hidden -> Output synapses
      hidNodes.forEach((hn, hi) => {
        const signal = W2[hi] * hn.val;
        const mag = Math.min(1, Math.abs(signal));
        nctx.beginPath();
        nctx.moveTo(hn.x, hn.y);
        nctx.lineTo(outNode.x, outNode.y);
        nctx.strokeStyle = signal >= 0 ? `rgba(34, 197, 94, ${(0.15 + mag * 0.75).toFixed(2)})` : `rgba(248, 113, 113, ${(0.15 + mag * 0.65).toFixed(2)})`;
        nctx.lineWidth = 1.2 + mag * 3;
        nctx.stroke();
      });

      function drawNeuron(node, color) {
        nctx.beginPath();
        nctx.arc(node.x, node.y, 20, 0, Math.PI * 2);
        nctx.fillStyle = '#0f172a';
        nctx.fill();
        nctx.strokeStyle = color;
        nctx.lineWidth = 2.2;
        nctx.stroke();

        nctx.fillStyle = '#f8fafc';
        nctx.font = '600 11px "JetBrains Mono", monospace';
        nctx.textAlign = 'center';
        nctx.textBaseline = 'middle';
        nctx.fillText(node.val.toFixed(2), node.x, node.y);
      }

      inNodes.forEach((n) => drawNeuron(n, '#38bdf8'));
      hidNodes.forEach((n) => drawNeuron(n, n.val > 0 ? '#a78bfa' : '#475569'));
      drawNeuron(outNode, yHat >= 0.5 ? '#22c55e' : '#f59e0b');
    }

    [in1, in2, in3].forEach((el) => el?.addEventListener('input', drawMlp));
    randWBtn?.addEventListener('click', randomizeMlpWeights);
    window.addEventListener('resize', () => requestAnimationFrame(drawMlp));
    window.__redrawMlp = drawMlp;
    drawMlp();
  }

  /* ---------- 28. Interactive SQL Server Schema & Query Runner ---------- */
  const SQL_PRESETS = {
    join: {
      title: 'JoinRecordsWithRoles.sql',
      plan: 'Clustered Index Seek · 1.2ms',
      sql: `SELECT TOP 4 r.RecordId, r.Title, r.Status,\n       u.Email AS OwnerEmail, rl.Name AS RoleName\nFROM dbo.Records AS r\nINNER JOIN dbo.Users AS u ON u.UserId = r.OwnerId\nINNER JOIN dbo.Roles AS rl ON rl.RoleId = u.RoleId\nORDER BY r.CreatedUtc DESC;`,
      cols: ['RecordId', 'Title', 'Status', 'OwnerEmail', 'RoleName'],
      rows: [
        ['1042', 'Q4 Audit Ledger', 'Active', 'tashfique@org.bd', 'Admin'],
        ['1041', 'Supplier Access Sync', 'Verified', 'ops.lead@org.bd', 'Manager'],
        ['1039', 'Inventory Batch #18', 'Active', 'warehouse@org.bd', 'Operator'],
        ['1036', 'Archive Snapshot', 'Closed', 'tashfique@org.bd', 'Admin']
      ]
    },
    agg: {
      title: 'StatusKpiAggregation.sql',
      plan: 'Hash Match Aggregate · 1.8ms',
      sql: `SELECT r.Status,\n       COUNT(*) AS TotalRecords,\n       CAST(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() AS DECIMAL(5,1)) AS SharePct\nFROM dbo.Records AS r\nGROUP BY r.Status\nORDER BY TotalRecords DESC;`,
      cols: ['Status', 'TotalRecords', 'SharePct'],
      rows: [
        ['Active', '128', '58.2%'],
        ['Verified', '64', '29.1%'],
        ['Closed', '28', '12.7%']
      ]
    },
    param: {
      title: 'ParameterizedRepositoryFilter.sql',
      plan: 'NonClustered Index Seek · 0.9ms',
      sql: `-- Executed via Dapper / ADO.NET SqlParameter (Injection-Safe)\nDECLARE @Status NVARCHAR(20) = N'Active';\nDECLARE @Role   NVARCHAR(20) = N'Admin';\n\nSELECT r.RecordId, r.Title, r.CreatedUtc\nFROM dbo.Records r\nJOIN dbo.Users u ON u.UserId = r.OwnerId\nJOIN dbo.Roles rl ON rl.RoleId = u.RoleId\nWHERE r.Status = @Status AND rl.Name = @Role;`,
      cols: ['RecordId', 'Title', 'CreatedUtc'],
      rows: [
        ['1042', 'Q4 Audit Ledger', '2026-11-18 14:22:09'],
        ['1031', 'Security Policy Update', '2026-11-04 09:15:44']
      ]
    }
  };

  const sqlBtns = $$('.sql-preset-btn');
  const sqlCodeDisplay = $('#sqlCodeDisplay');
  const sqlQueryTitle = $('#sqlQueryTitle');
  const sqlPlanMeta = $('#sqlPlanMeta');
  const sqlRowCount = $('#sqlRowCount');
  const sqlTableWrap = $('#sqlTableWrap');

  function runSqlPreset(key) {
    const item = SQL_PRESETS[key];
    if (!item) return;
    sqlBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-sql') === key));
    if (sqlQueryTitle) sqlQueryTitle.textContent = item.title;
    if (sqlPlanMeta) sqlPlanMeta.textContent = item.plan;
    if (sqlCodeDisplay) sqlCodeDisplay.textContent = item.sql;
    if (sqlRowCount) sqlRowCount.textContent = `${item.rows.length} rows`;
    if (sqlTableWrap) {
      const ths = item.cols.map((c) => `<th>${c}</th>`).join('');
      const trs = item.rows
        .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
        .join('');
      sqlTableWrap.innerHTML = `<table class="sql-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
    }
  }

  sqlBtns.forEach((btn) => {
    btn.addEventListener('click', () => runSqlPreset(btn.getAttribute('data-sql') || 'join'));
  });
  runSqlPreset('join');

  /* ---------- 29. A* vs. BFS Ghost Pathfinding Grid (9 x 19) ---------- */
  const pathGridEl = $('#pathGrid');
  if (pathGridEl) {
    const ROWS = 9;
    const COLS = 19;
    const START = { r: 4, c: 2 };
    const END = { r: 4, c: 16 };
    let walls = new Set();
    let algo = 'astar';
    let pathDrawing = false;
    let drawModeWall = true;
    let animTimers = [];

    const keyOf = (r, c) => `${r},${c}`;
    const isEndpoint = (r, c) => (r === START.r && c === START.c) || (r === END.r && c === END.c);

    function clearAnim() {
      animTimers.forEach((t) => clearTimeout(t));
      animTimers = [];
      $$('.path-cell', pathGridEl).forEach((cell) => cell.classList.remove('is-visited', 'is-path'));
    }

    function buildGrid() {
      pathGridEl.innerHTML = '';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = document.createElement('div');
          cell.className = 'path-cell';
          cell.dataset.rc = keyOf(r, c);
          if (r === START.r && c === START.c) cell.classList.add('is-start');
          else if (r === END.r && c === END.c) cell.classList.add('is-end');
          else if (walls.has(keyOf(r, c))) cell.classList.add('is-wall');

          cell.addEventListener('pointerdown', (e) => {
            if (isEndpoint(r, c)) return;
            e.preventDefault();
            clearAnim();
            pathDrawing = true;
            const k = keyOf(r, c);
            drawModeWall = !walls.has(k);
            toggleWall(r, c, drawModeWall);
          });
          cell.addEventListener('pointerenter', () => {
            if (!pathDrawing || isEndpoint(r, c)) return;
            toggleWall(r, c, drawModeWall);
          });
          pathGridEl.appendChild(cell);
        }
      }
    }

    window.addEventListener('pointerup', () => { pathDrawing = false; });

    function toggleWall(r, c, makeWall) {
      const k = keyOf(r, c);
      const el = $(`[data-rc="${k}"]`, pathGridEl);
      if (!el) return;
      if (makeWall) { walls.add(k); el.classList.add('is-wall'); }
      else { walls.delete(k); el.classList.remove('is-wall'); }
    }

    function seedMaze(animate = true) {
      clearAnim();
      walls.clear();
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (isEndpoint(r, c)) continue;
          if (Math.random() < 0.24) walls.add(keyOf(r, c));
        }
      }
      // Guarantee immediate neighbors of start/end are open
      [[4, 3], [3, 2], [5, 2], [4, 15], [3, 16], [5, 16]].forEach(([r, c]) => walls.delete(keyOf(r, c)));
      buildGrid();
      runPathfinding(animate);
    }

    function runPathfinding(animate = true) {
      clearAnim();
      const startKey = keyOf(START.r, START.c);
      const endKey = keyOf(END.r, END.c);
      const cameFrom = new Map();
      const gScore = new Map([[startKey, 0]]);
      const visitedOrder = [];
      const closed = new Set();
      const open = [{ r: START.r, c: START.c, f: 0 }];

      const hDist = (r, c) => Math.abs(r - END.r) + Math.abs(c - END.c);
      let found = false;

      while (open.length > 0) {
        if (algo === 'astar') open.sort((a, b) => a.f - b.f);
        const cur = open.shift();
        const ck = keyOf(cur.r, cur.c);
        if (closed.has(ck)) continue;
        closed.add(ck);
        if (ck !== startKey && ck !== endKey) visitedOrder.push(ck);
        if (ck === endKey) { found = true; break; }

        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (const [dr, dc] of dirs) {
          const nr = cur.r + dr, nc = cur.c + dc;
          const nk = keyOf(nr, nc);
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || walls.has(nk) || closed.has(nk)) continue;
          const tentativeG = (gScore.get(ck) ?? Infinity) + 1;
          if (tentativeG < (gScore.get(nk) ?? Infinity)) {
            cameFrom.set(nk, ck);
            gScore.set(nk, tentativeG);
            const f = algo === 'astar' ? tentativeG + hDist(nr, nc) : tentativeG;
            open.push({ r: nr, c: nc, f });
          }
        }
      }

      const path = [];
      if (found) {
        let cur = endKey;
        while (cameFrom.has(cur)) {
          if (cur !== endKey && cur !== startKey) path.unshift(cur);
          cur = cameFrom.get(cur);
        }
      }

      const lenEl = $('#pathLenVal');
      const visEl = $('#pathVisitedVal');
      if (visEl) visEl.textContent = String(visitedOrder.length);
      if (lenEl) lenEl.textContent = found ? `${path.length + 1} steps` : 'Blocked';

      if (!animate || prefersReducedMotion) {
        visitedOrder.forEach((k) => $(`[data-rc="${k}"]`, pathGridEl)?.classList.add('is-visited'));
        path.forEach((k) => $(`[data-rc="${k}"]`, pathGridEl)?.classList.add('is-path'));
        return;
      }

      visitedOrder.forEach((k, idx) => {
        animTimers.push(setTimeout(() => {
          $(`[data-rc="${k}"]`, pathGridEl)?.classList.add('is-visited');
        }, idx * 14));
      });

      const offset = visitedOrder.length * 14 + 40;
      path.forEach((k, idx) => {
        animTimers.push(setTimeout(() => {
          $(`[data-rc="${k}"]`, pathGridEl)?.classList.add('is-path');
        }, offset + idx * 26));
      });
    }

    $$('.path-algo-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        algo = btn.getAttribute('data-path-algo') || 'astar';
        $$('.path-algo-btn').forEach((b) => b.classList.toggle('active', b === btn));
        runPathfinding(true);
      });
    });

    $('#runPathBtn')?.addEventListener('click', () => runPathfinding(true));
    $('#mazePathBtn')?.addEventListener('click', () => seedMaze(true));
    $('#clearPathBtn')?.addEventListener('click', () => {
      clearAnim();
      walls.clear();
      buildGrid();
      runPathfinding(true);
    });

    seedMaze(false);
  }

  /* ---------- 30. Engineering Notes Reader, Recruiter Brief & URL Deep Links ---------- */
  const ENGINEERING_NOTES = {
    'dotnet-arch': {
      eyebrow: 'Engineering Note · .NET & SQL Server',
      title: 'Why Layered Repositories & Parameterized SQL Matter in .NET',
      html: `
        <div class="article-prose">
          <p>In early student projects, it is tempting to place SQL queries directly inside button-click handlers or controller actions. As soon as authentication rules, audit logging, or schema changes arrive, tightly coupled code becomes brittle and unsafe.</p>
          <h4>1. Strict Layer Boundaries</h4>
          <p>In my 2026 <strong>.NET Management System</strong>, every request passes through three decoupled boundaries: thin Controllers for HTTP/DTO validation, Domain Services for business invariants, and Repositories for persistence.</p>
          <pre><code>public interface IRecordRepository {
    Task&lt;int&gt; CreateAsync(Record entity, CancellationToken ct);
    Task&lt;IReadOnlyList&lt;RecordDto&gt;&gt; ListByRoleAsync(string role);
}</code></pre>
          <h4>2. Eliminating SQL Injection by Construction</h4>
          <p>Concatenating user input into raw SQL strings exposes the database to injection attacks and forces SQL Server to recompile execution plans. Parameterized queries bind values safely as typed scalars while allowing index seeks and plan caching.</p>
        </div>`
    },
    'client-ml': {
      eyebrow: 'Engineering Note · Applied AI / ML',
      title: 'Client-Side TF-IDF Retrieval & Zero-Latency ML Inference',
      html: `
        <div class="article-prose">
          <p>Not every intelligent interface requires a multi-second roundtrip to a hosted LLM or a paid API key. For bounded domain corpora—such as an engineering resume and project catalog—classical Information Retrieval and compact numerical solvers deliver instant, deterministic results.</p>
          <h4>1. Lightweight Tokenization &amp; Term Weighting</h4>
          <p>By normalizing queries into alphanumeric tokens and scoring candidate passages over domain-weighted terms, our client-side brief resolves technical recruiter questions in under 2 milliseconds—completely offline.</p>
          <pre><code>// Closed-form OLS slope & intercept in O(N) time
const w = covXY / varX;
const b = meanY - w * meanX;
const r2 = 1 - (ssResidual / ssTotal);</code></pre>
          <h4>2. Interactive Model Explainability</h4>
          <p>Rendering live residuals (y<sub>i</sub> &minus; &ycirc;<sub>i</sub>) and K-Means centroid convergence at 60fps turns abstract ML metrics like R&sup2; and inertia into immediate visual intuition.</p>
        </div>`
    },
    'cpp-astar': {
      eyebrow: 'Engineering Note · C++ & Algorithms',
      title: 'Deterministic Grid Collision & A* Ghost Routing in C++',
      html: `
        <div class="article-prose">
          <p>Arcade games feel crisp only when collision detection and entity routing run deterministically on a fixed timestep. In my C++ Pacman implementation, representing the maze as a contiguous 2D tile matrix reduces wall and pellet checks to O(1) array lookups.</p>
          <h4>Why Manhattan A* Beats Blind BFS</h4>
          <p>While Breadth-First Search guarantees the shortest path on an unweighted grid, it floods radially in every direction. Adding an admissible Manhattan heuristic h(n) = |r&#8321; &minus; r&#8322;| + |c&#8321; &minus; c&#8322;| focuses expansion toward the target:</p>
          <pre><code>int manhattan(Node a, Node b) {
    return std::abs(a.row - b.row) + std::abs(a.col - b.col);
}
// Priority f(n) = g(n) + manhattan(n, target)</code></pre>
          <p>You can test this exact trade-off live in the <strong>A* vs BFS Pathfinding</strong> tab inside the Engineering Lab above.</p>
        </div>`
    }
  };

  function openEngineeringNote(id) {
    const note = ENGINEERING_NOTES[id];
    if (!note || !caseDrawer || !caseBackdrop || !drawerBody) return;
    drawerYear.textContent = note.eyebrow;
    drawerTitle.textContent = note.title;
    drawerBody.innerHTML = note.html;
    caseDrawer.dataset.deepHash = `#note=${id}`;
    try { history.replaceState(null, '', `#note=${id}`); } catch {}

    caseBackdrop.hidden = false;
    caseDrawer.classList.add('open');
    caseDrawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeCaseDrawerBtn?.focus();
  }

  $$('.note-open-btn').forEach((btn) => {
    btn.addEventListener('click', () => openEngineeringNote(btn.getAttribute('data-note')));
  });

  $('#copyDeepLinkBtn')?.addEventListener('click', () => {
    const hash = caseDrawer?.dataset.deepHash || '';
    const base = window.location.href.split('#')[0];
    copyText(`${base}${hash}`);
  });

  function copyRecruiterBrief() {
    const brief = [
      'Candidate Brief — Tashfique Mahbub Jaami',
      'Role Focus: .NET & AI/ML Software Developer (Open to Internships)',
      'Education: BSc CSE @ AIUB (Expected 2028) | HSC & SSC GPA: 5.00 / 5.00',
      'Core Stack: C#, .NET, Python, SQL Server, Applied AI/ML (NLP, Regression, K-Means), C++, Java, DSA',
      'Key Projects: Layered .NET Management System (2026), NLP Role-Fit & Live ML Engine (2026), Java Football Manager (2025), C++ Pacman (2024)',
      'Portfolio: https://tashfiquemahbub.github.io/portfolio-pro/',
      'Contact: tashfique187@gmail.com | GitHub: https://github.com/MightyMahbub'
    ].join('\n');
    copyText(brief);
  }

  $('#copyRecruiterBriefBtn')?.addEventListener('click', copyRecruiterBrief);

  // Handle incoming shareable URL deep links (#case=..., #note=..., #wb=...)
  function handleInitialDeepLink() {
    const h = window.location.hash;
    if (!h) return;
    if (h.startsWith('#case=')) {
      const id = h.replace('#case=', '');
      if (CASE_STUDIES[id]) setTimeout(() => openCaseStudy(id), 150);
    } else if (h.startsWith('#note=')) {
      const id = h.replace('#note=', '');
      if (ENGINEERING_NOTES[id]) setTimeout(() => openEngineeringNote(id), 150);
    } else if (h.startsWith('#wb=')) {
      const tab = h.replace('#wb=', '');
      navigateTo('#mlPlayground');
      switchWorkbenchTab(tab);
    }
  }
  handleInitialDeepLink();
})();
