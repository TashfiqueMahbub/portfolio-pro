/* ==========================================================================
   app.js — Interactive UI Controller for Tashfique Mahbub Jaami Portfolio
   VisionOS Bottom Dock · 4 Chameleon Palettes · Light/Dark · Role Lens
   On-Demand AI/ML Study Vault Drawer · Live 2D OLS & K-Means Lab · AI Matcher
   ========================================================================== */
(function () {
  'use strict';

  var SHAPE_NAMES = [
    '3D Form 01 \u00B7 Harmonic Torus Knot',
    '3D Form 02 \u00B7 Fibonacci Wave Sphere',
    '3D Form 03 \u00B7 Layered Architectural Prism',
    '3D Form 04 \u00B7 Double-Helix Neural Synapse',
    '3D Form 05 \u00B7 Ascending Spiral Crown',
    '3D Form 06 \u00B7 Resonant Water-Ripple Halo'
  ];

  // =========================================================================
  // 1. Toast Feedback Helper
  // =========================================================================
  var toastEl = document.getElementById('hudToast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label || 'Copied to clipboard');
      }).catch(function () {
        fallbackCopy(text, label);
      });
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    showToast(label || 'Copied to clipboard');
  }

  // =========================================================================
  // 2. Theme (Dark / Light) & 4 Chameleon Palettes + 3D Toggle
  // =========================================================================
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeToggleBtn');
  var themeIcon = document.getElementById('themeToggleIcon');
  var palButtons = document.querySelectorAll('.pal-dot[data-set-palette]');
  var toggle3dBtn = document.getElementById('toggle3dBtn');

  function refreshThemeUI() {
    var theme = root.getAttribute('data-theme') || 'dark';
    var palette = root.getAttribute('data-palette') || 'emerald';
    if (themeIcon) {
      themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    palButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-set-palette') === palette;
      btn.classList.toggle('active', active);
    });
    if (window.MorphWorld && window.MorphWorld.syncPalette) {
      window.MorphWorld.syncPalette(theme, palette);
    }
    if (typeof drawMlLabCanvas === 'function') {
      drawMlLabCanvas();
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = (root.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('jaami-theme', next); } catch (e) {}
      refreshThemeUI();
      showToast(next === 'light' ? 'Switched to Day Light Mode' : 'Switched to Deep Dark Mode');
    });
  }

  palButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pal = btn.getAttribute('data-set-palette');
      if (!pal) return;
      root.setAttribute('data-palette', pal);
      try { localStorage.setItem('jaami-palette', pal); } catch (e) {}
      refreshThemeUI();
      showToast('Palette: ' + (btn.getAttribute('title') || pal));
    });
  });

  if (toggle3dBtn) {
    toggle3dBtn.addEventListener('click', function () {
      var hidden = document.body.classList.toggle('hide-3d');
      if (window.MorphWorld && window.MorphWorld.toggle3D) {
        window.MorphWorld.toggle3D();
      }
      showToast(hidden ? '3D Sculpture Paused' : '3D Morphing Sculpture Active');
    });
  }

  refreshThemeUI();

  // =========================================================================
  // 3. Live Dhaka Clock (UTC+6)
  // =========================================================================
  var clockEl = document.getElementById('bdLiveClock');
  function tickClock() {
    if (!clockEl) return;
    try {
      clockEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(new Date());
    } catch (e) {
      var d = new Date();
      clockEl.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  }
  tickClock();
  setInterval(tickClock, 15000);

  // =========================================================================
  // 4. VisionOS Bottom Dock & Scroll-Driven 3D Shape Morphing
  // =========================================================================
  var dockLinks = document.querySelectorAll('.vision-dock .dock-item[data-shape]');
  var chapters = document.querySelectorAll('.chapter[data-shape-index]');
  var shapeBadge = document.getElementById('shapeNameBadge');
  var currentShapeIdx = -1;

  function activateChapterShape(idx) {
    var n = Number(idx);
    if (isNaN(n) || n === currentShapeIdx) return;
    currentShapeIdx = n;

    dockLinks.forEach(function (link) {
      link.classList.toggle('active', Number(link.getAttribute('data-shape')) === n);
    });
    if (shapeBadge && SHAPE_NAMES[n]) {
      shapeBadge.textContent = SHAPE_NAMES[n];
    }
    if (window.MorphWorld && window.MorphWorld.setShape) {
      window.MorphWorld.setShape(n);
    }
  }

  dockLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      activateChapterShape(link.getAttribute('data-shape'));
    });
  });

  var scrollTicking = false;
  function syncScrollChapter() {
    scrollTicking = false;
    var mid = window.innerHeight * 0.44;
    var bestIdx = 0;
    var bestDist = Infinity;

    chapters.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      if (rect.top <= mid && rect.bottom >= mid) {
        bestIdx = Number(sec.getAttribute('data-shape-index')) || 0;
        bestDist = 0;
      } else if (bestDist > 0) {
        var d = Math.min(Math.abs(rect.top - mid), Math.abs(rect.bottom - mid));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = Number(sec.getAttribute('data-shape-index')) || 0;
        }
      }
    });
    activateChapterShape(bestIdx);
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(syncScrollChapter);
    }
  }, { passive: true });
  syncScrollChapter();

  // =========================================================================
  // 5. Inline Copy Email & Recruiter Brief
  // =========================================================================
  document.querySelectorAll('.inline-copy-btn[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      copyText(val, 'Copied ' + val);
    });
  });

  var copyBriefBtn = document.getElementById('copyBriefBtn');
  if (copyBriefBtn) {
    copyBriefBtn.addEventListener('click', function () {
      var summary = [
        'Tashfique Mahbub Jaami — Software & Applied AI/ML Developer',
        'Education: BSc in CSE @ AIUB (Exp. 2028) | HSC GPA 5.00 (BAF Shaheen) | SSC GPA 5.00 (Adamjee)',
        'Core Stack: C# / .NET, SQL Server, Python, C++, Java, JavaScript, REST APIs, 3-Tier OOP',
        'AI/ML Track: Supervised & Unsupervised ML, NLP (TF-IDF), Neural Nets & Transformer Self-Attention',
        'Contact: tashfique187@gmail.com | GitHub: https://github.com/TashfiqueMahbub'
      ].join('\n');
      copyText(summary, 'Recruiter summary copied!');
    });
  }

  // =========================================================================
  // 6. Interactive Recruiter Role-Lens
  // =========================================================================
  var LENS_DATA = {
    dotnet: [
      { title: '3-Tier C# / .NET Architecture', desc: 'Clean separation across Presentation, Domain Services, and Data Access Repositories.' },
      { title: 'SQL Server & Relational Integrity', desc: 'Normalized schemas, parameterized queries, foreign-key constraints, and safe CRUD transactions.' },
      { title: 'DTO Validation & Role Auth', desc: 'Strict input boundary validation and role-scoped authorization workflows.' },
      { title: 'Production Code Discipline', desc: 'Readable naming conventions, modular SOLID classes, and early client delivery.' }
    ],
    aiml: [
      { title: 'Classical ML Foundations', desc: 'Regression, Random Forest, XGBoost, SVM, K-Means, DBSCAN, and PCA dimensionality reduction.' },
      { title: 'NLP & Vector Retrieval', desc: 'Built sub-2ms TF-IDF cosine-similarity Q&A and automated Job-Description skill alignment scoring.' },
      { title: 'Deep Learning & Transformers', desc: 'Strong grasp of backpropagation, ReLU/Softmax, and Q-K-V Scaled Dot-Product Self-Attention.' },
      { title: 'Python & ML.NET Bridge', desc: 'Bridging Python data workflows (NumPy, Scikit-learn) with structured .NET backend systems.' }
    ],
    cs: [
      { title: 'C++ & Java Systems Rigor', desc: 'Deterministic O(1) 2D tile-matrix game loops in C++ and OOP simulation engines in Java.' },
      { title: 'Double GPA 5.00 Academic Record', desc: 'Perfect 5.00/5.00 in both HSC (BAF Shaheen) and SSC (Adamjee), now pursuing BSc CSE at AIUB.' },
      { title: '6+ Civic & MUN Leadership Roles', desc: 'Executive at Purnota Foundation, Founding Member of Adamjee Debating Club, and MUN Director.' },
      { title: 'Trilingual Communication', desc: 'Native Bengali, fluent professional English, and actively learning Japanese.' }
    ]
  };

  var lensContainer = document.getElementById('lensHighlights');
  var lensBtns = document.querySelectorAll('.lens-btn[data-lens]');

  function renderLens(key) {
    if (!lensContainer) return;
    var list = LENS_DATA[key] || LENS_DATA.dotnet;
    lensContainer.innerHTML = list.map(function (item) {
      return (
        '<div class="lens-point">' +
          '<strong>' + item.title + '</strong>' +
          '<p>' + item.desc + '</p>' +
        '</div>'
      );
    }).join('');
    lensBtns.forEach(function (b) {
      var active = b.getAttribute('data-lens') === key;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  lensBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      renderLens(btn.getAttribute('data-lens'));
    });
  });
  renderLens('dotnet');

  // =========================================================================
  // 7. Click-to-Play YouTube Video Facade (Zero Heavy Iframe on Boot)
  // =========================================================================
  var ytPlayBtn = document.getElementById('ytPlayBtn');
  var ytFacadeBox = document.getElementById('ytFacadeBox');
  if (ytPlayBtn && ytFacadeBox) {
    ytPlayBtn.addEventListener('click', function () {
      var vid = ytPlayBtn.getAttribute('data-vid') || 'p5RU6qcqGo8';
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid) + '?autoplay=1&rel=0';
      iframe.title = 'Tashfique Mahbub Jaami Introduction Video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      ytFacadeBox.innerHTML = '';
      ytFacadeBox.appendChild(iframe);
    });
  }

  // =========================================================================
  // 8. Project Category Filtering & Case Study Modals
  // =========================================================================
  var projFilters = document.querySelectorAll('.proj-filter[data-filter]');
  var workCards = document.querySelectorAll('.work-card[data-cat]');

  projFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter') || 'all';
      projFilters.forEach(function (b) { b.classList.toggle('active', b === btn); });
      workCards.forEach(function (card) {
        var match = f === 'all' || card.getAttribute('data-cat') === f;
        card.classList.toggle('is-filtered-out', !match);
      });
    });
  });

  var CASE_STUDIES = {
    dotnet: {
      tag: 'Flagship Architecture \u00B7 C# / .NET & SQL Server',
      title: '.NET Management System',
      html:
        '<p>Designed and built an enterprise-inspired management platform applying strict 3-tier architectural boundaries so UI changes never leak into database logic.</p>' +
        '<ul>' +
          '<li><strong>Presentation &amp; DTO Layer:</strong> Validates user payloads upfront and enforces role-scoped views for administrators and standard operators.</li>' +
          '<li><strong>Domain Service Layer:</strong> Encapsulates business rules, audit status workflows, and clean exception handling in modular C# classes.</li>' +
          '<li><strong>SQL Server Data Layer:</strong> Normalized relational tables queried exclusively via parameterized commands to prevent SQL injection and guarantee transactional consistency.</li>' +
        '</ul>'
    },
    aiml: {
      tag: 'Applied AI / ML \u00B7 Client-Side Inference',
      title: 'NLP Role-Fit & Live ML Engine',
      html:
        '<p>A zero-latency browser ML &amp; NLP toolkit built from scratch to demonstrate mathematical transparency without external API lag.</p>' +
        '<ul>' +
          '<li><strong>TF-IDF Retrieval Assistant:</strong> Tokenizes recruiter questions and scores similarity against curated engineering &amp; ML knowledge chunks in under 2ms.</li>' +
          '<li><strong>Job-Description Matcher:</strong> Parses pasted JD text against weighted technical competencies (.NET, SQL, Python, ML, OOP/DSA) to produce an instant fit breakdown.</li>' +
          '<li><strong>2D Numerical Solvers:</strong> Closed-form Ordinary Least Squares (OLS) regression with live R&sup2; tracking and Lloyd\'s K-Means (k=3) clustering convergence.</li>' +
        '</ul>'
    },
    football: {
      tag: 'Object-Oriented Systems \u00B7 Java',
      title: 'Football Manager System',
      html:
        '<p>Comprehensive Java club simulation modeling squads, contracts, transfer budgets, and player attribute analytics.</p>' +
        '<ul>' +
          '<li><strong>Polymorphic Domain Model:</strong> Clean inheritance and interfaces across players, coaching staff, and club operations.</li>' +
          '<li><strong>Fast Collection Queries:</strong> Utilizes Java Collections &amp; custom comparators for instant multi-criteria roster filtering and wage-cap checks.</li>' +
        '</ul>'
    },
    pacman: {
      tag: 'Real-Time Game Loop \u00B7 C++',
      title: 'Pacman Arcade Engine',
      html:
        '<p>Classic grid-based arcade engine engineered in C++ with deterministic frame timing and autonomous enemy routing.</p>' +
        '<ul>' +
          '<li><strong>O(1) Tile-Matrix Collisions:</strong> Direct 2D grid indexing eliminates bounding-box jitter at corridor intersections.</li>' +
          '<li><strong>State-Driven Ghost AI:</strong> Independent chase, scatter, and frightened state transitions with Manhattan-distance target selection.</li>' +
        '</ul>'
    },
    weather: {
      tag: 'Asynchronous Web \u00B7 REST API',
      title: 'Real-Time Weather Dashboard',
      html:
        '<p>Responsive meteorological web application consuming live REST endpoints for any global city.</p>' +
        '<ul>' +
          '<li><strong>Resilient Async Fetch:</strong> Clean loading states, debounced city queries, and graceful fallback messaging for invalid locations or network drops.</li>' +
          '<li><strong>Metric Telemetry Cards:</strong> Displays temperature, humidity, wind velocity, and atmospheric condition icons cleanly on desktop and mobile.</li>' +
        '</ul>'
    }
  };

  var caseModal = document.getElementById('caseModal');
  var caseModalTag = document.getElementById('caseModalTag');
  var caseModalTitle = document.getElementById('caseModalTitle');
  var caseModalBody = document.getElementById('caseModalBody');
  var closeCaseBtn = document.getElementById('closeCaseModal');

  document.querySelectorAll('.case-btn[data-case]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var info = CASE_STUDIES[btn.getAttribute('data-case')];
      if (!info || !caseModal) return;
      caseModalTag.textContent = info.tag;
      caseModalTitle.textContent = info.title;
      caseModalBody.innerHTML = info.html;
      caseModal.hidden = false;
    });
  });

  // Full-resolution photo lightbox for Leadership & ECA cards
  document.querySelectorAll('[data-lightbox-img]').forEach(function (box) {
    function openPhoto() {
      if (!caseModal) return;
      var src = box.getAttribute('data-lightbox-img');
      var ttl = box.getAttribute('data-lightbox-title') || 'Leadership & ECA';
      caseModalTag.textContent = 'Leadership & Extra-Curricular Gallery';
      caseModalTitle.textContent = ttl;
      caseModalBody.innerHTML = '<div class="lightbox-img-frame"><img src="' + src + '" alt="' + ttl + '"></div>';
      caseModal.hidden = false;
    }
    box.addEventListener('click', openPhoto);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPhoto();
      }
    });
  });

  if (closeCaseBtn) {
    closeCaseBtn.addEventListener('click', function () { caseModal.hidden = true; });
  }
  if (caseModal) {
    caseModal.addEventListener('click', function (e) {
      if (e.target === caseModal) caseModal.hidden = true;
    });
  }

  // =========================================================================
  // 9. Lazy Resume PDF Modal
  // =========================================================================
  var resumeModal = document.getElementById('resumeModal');
  var resumeFrame = document.getElementById('lazyResumeFrame');
  var closeResumeBtn = document.getElementById('closeResumeModal');

  function openResumeModal() {
    if (!resumeModal) return;
    if (resumeFrame && !resumeFrame.getAttribute('src')) {
      resumeFrame.setAttribute('src', resumeFrame.getAttribute('data-src') || 'resume.pdf');
    }
    resumeModal.hidden = false;
  }

  ['openResumeHeroBtn', 'openResumeContactBtn'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', openResumeModal);
  });

  if (closeResumeBtn) {
    closeResumeBtn.addEventListener('click', function () { resumeModal.hidden = true; });
  }
  if (resumeModal) {
    resumeModal.addEventListener('click', function (e) {
      if (e.target === resumeModal) resumeModal.hidden = true;
    });
  }

  // =========================================================================
  // 10. Expandable On-Demand AI & ML Study Vault + Live 2D ML Playground
  // =========================================================================
  var ALGORITHMS = [
    { cat: 'supervised', name: '1. Linear & Logistic Regression', desc: 'Closed-form OLS / gradient descent for continuous targets, and sigmoid cross-entropy for calibrated probabilities.' },
    { cat: 'supervised', name: '2. Random Forest', desc: 'Bagged ensemble of decorrelated decision trees that cuts variance and handles non-linear tabular features reliably.' },
    { cat: 'supervised', name: '3. Support Vector Machine (SVM)', desc: 'Maximizes the margin hyperplane between classes using linear or RBF kernel projections.' },
    { cat: 'supervised', name: '4. Gradient Boosting (XGBoost)', desc: 'Sequentially fits residual trees with L1/L2 regularization — industry gold standard on structured tabular datasets.' },
    { cat: 'supervised', name: '5. k-Nearest Neighbors (k-NN)', desc: 'Non-parametric instance-based learner predicting from the k closest feature vectors in metric space.' },
    { cat: 'unsupervised', name: '6. K-Means Clustering', desc: 'Iteratively partitions unlabeled points into k Voronoi clusters by minimizing within-cluster squared inertia.' },
    { cat: 'unsupervised', name: '7. DBSCAN', desc: 'Density-based spatial clustering that discovers arbitrary cluster shapes and isolates noise outliers without presetting k.' },
    { cat: 'unsupervised', name: '8. Principal Component Analysis (PCA)', desc: 'Orthogonal eigendecomposition projecting high-dimensional data onto maximum-variance principal axes.' },
    { cat: 'rl', name: '9. DQN & PPO (Reinforcement Learning)', desc: 'Deep Q-Networks approximate action-value Q(s,a), while Clipped PPO stabilizes policy-gradient updates in continuous control.' }
  ];

  var NOTE_CHAPTERS = {
    spectrum: {
      tag: 'Vault Note 01 \u00B7 Foundations Hierarchy',
      title: 'Data Science \u2192 AI \u2192 ML \u2192 Deep Learning',
      render: function () {
        return (
          '<div class="study-card">' +
            '<h4>1. Data Science (The Evidence Discipline)</h4>' +
            '<p>Combines statistics, SQL/Python pipelines, Exploratory Data Analysis (EDA), missing-value imputation, and feature engineering to turn noisy raw records into decision-grade signals.</p>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>2. Artificial Intelligence (The Broad Goal)</h4>' +
            '<p>Any system engineered to perceive, reason, plan, or act intelligently — spanning classical heuristic search (like deterministic game-tree/grid routing) all the way to generative models.</p>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>3. Machine Learning (Learning from Data)</h4>' +
            '<p>Instead of hand-coding rules, ML optimizes parameters <code>&theta;</code> on historical data to minimize generalization loss <code>L(y, f(x; &theta;))</code> on unseen inputs.</p>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>4. Deep Learning &amp; Foundation Models</h4>' +
            '<p>Multi-layer neural networks that automatically learn hierarchical representations directly from text, audio, images, and code — powering modern LLMs and multimodal systems.</p>' +
          '</div>'
        );
      }
    },
    paradigms: {
      tag: 'Vault Note 02 \u00B7 Core Theory',
      title: 'The 3 Machine Learning Paradigms',
      render: function () {
        return (
          '<div class="study-card">' +
            '<h4>Supervised Learning &mdash; Labeled Pairs <code>(X, y)</code></h4>' +
            '<ul>' +
              '<li><strong>Regression:</strong> Predicts continuous numbers (housing prices, server latency) evaluated via <code>RMSE</code>, <code>MAE</code>, and <code>R&sup2;</code>.</li>' +
              '<li><strong>Classification:</strong> Predicts discrete classes (fraud detection, churn, medical triage) evaluated via <code>F1-Score</code>, <code>ROC-AUC</code>, and Precision/Recall.</li>' +
            '</ul>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>Unsupervised Learning &mdash; Unlabeled Structure <code>(X)</code></h4>' +
            '<ul>' +
              '<li><strong>Clustering:</strong> Groups similar entities (customer segmentation, anomaly grouping) via K-Means or DBSCAN.</li>' +
              '<li><strong>Dimensionality Reduction:</strong> Compresses correlated features into compact latent axes via PCA, t-SNE, or UMAP.</li>' +
            '</ul>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>Reinforcement Learning &mdash; Sequential Reward <code>(S, A, R, &pi;)</code></h4>' +
            '<ul>' +
              '<li>An agent interacts with an environment, balancing exploration vs. exploitation to learn a policy <code>&pi;(a|s)</code> maximizing discounted cumulative return <code>&Sigma; &gamma;^t r_t</code>.</li>' +
              '<li>Core applications: robotics control, game AI, RLHF alignment in LLMs, and dynamic resource scheduling.</li>' +
            '</ul>' +
          '</div>'
        );
      }
    },
    transformers: {
      tag: 'Vault Note 03 \u00B7 Deep Learning Architecture',
      title: 'Neural Networks & Transformer Self-Attention',
      render: function () {
        return (
          '<div class="study-card">' +
            '<h4>From Perceptrons to Deep Backpropagation</h4>' +
            '<p>Each dense layer computes <code>a = &sigma;(Wx + b)</code> using non-linear activations like <code>ReLU</code> or <code>GELU</code>. During training, Backpropagation applies the chain rule with optimizers like <code>AdamW</code> to update millions of weights.</p>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>Domain Architectures: CNN vs. RNN/LSTM vs. Transformer</h4>' +
            '<ul>' +
              '<li><strong>CNNs:</strong> Spatial convolution filters capturing translation-invariant edges and textures in computer vision.</li>' +
              '<li><strong>RNNs / LSTMs:</strong> Sequential hidden states, historically limited by vanishing gradients and lack of parallel training.</li>' +
              '<li><strong>Transformers:</strong> Process entire token sequences in parallel using positional encodings and global Self-Attention.</li>' +
            '</ul>' +
          '</div>' +
          '<div class="study-card">' +
            '<h4>Scaled Dot-Product Self-Attention (Q &middot; K &middot; V)</h4>' +
            '<p>Every token projects into <strong>Query (Q)</strong>, <strong>Key (K)</strong>, and <strong>Value (V)</strong> vectors: <code>Attention(Q,K,V) = softmax(QK^T / &radic;d_k) V</code>. Dividing by <code>&radic;d_k</code> prevents softmax saturation, while Multi-Head Attention lets the model track syntax, semantics, and long-range references simultaneously.</p>' +
          '</div>'
        );
      }
    },
    algorithms: {
      tag: 'Vault Note 04 \u00B7 Quick Reference Atlas',
      title: '9 Essential Machine Learning Algorithms',
      render: function () {
        return (
          '<div class="algo-filter-bar" id="drawerAlgoFilters">' +
            '<button type="button" class="active" data-af="all">All (9)</button>' +
            '<button type="button" data-af="supervised">Supervised (5)</button>' +
            '<button type="button" data-af="unsupervised">Unsupervised (3)</button>' +
            '<button type="button" data-af="rl">Reinforcement (1)</button>' +
          '</div>' +
          '<div class="drawer-algo-grid" id="drawerAlgoGrid"></div>'
        );
      },
      mount: function () {
        var grid = document.getElementById('drawerAlgoGrid');
        var bar = document.getElementById('drawerAlgoFilters');
        if (!grid || !bar) return;

        function paintAlgos(cat) {
          grid.innerHTML = ALGORITHMS.filter(function (a) {
            return cat === 'all' || a.cat === cat;
          }).map(function (a) {
            return '<div class="study-card"><h4>' + a.name + '</h4><p>' + a.desc + '</p></div>';
          }).join('');
        }
        bar.querySelectorAll('button[data-af]').forEach(function (b) {
          b.addEventListener('click', function () {
            bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
            paintAlgos(b.getAttribute('data-af'));
          });
        });
        paintAlgos('all');
      }
    },
    playground: {
      tag: 'Vault Note 05 \u00B7 Interactive 2D Math Lab',
      title: 'Live OLS Regression & K-Means Clustering',
      render: function () {
        return (
          '<p class="micro-note">Click or tap anywhere inside the coordinate plane to add data points and watch the solver recompute in real time.</p>' +
          '<div class="algo-filter-bar">' +
            '<button type="button" class="active" id="mlModeOls">OLS Linear Regression</button>' +
            '<button type="button" id="mlModeKmeans">K-Means Clustering (k=3)</button>' +
            '<button type="button" id="mlSeedBtn">Random Dataset</button>' +
            '<button type="button" id="mlClearBtn">Clear</button>' +
          '</div>' +
          '<div class="drawer-canvas-wrap">' +
            '<canvas id="drawerMlCanvas" width="600" height="230"></canvas>' +
          '</div>' +
          '<div class="drawer-ml-metrics">' +
            '<div class="study-card"><h4 id="mlStat1Label">Equation</h4><p id="mlStat1Val">--</p></div>' +
            '<div class="study-card"><h4 id="mlStat2Label">R&sup2; Fit</h4><p id="mlStat2Val">--</p></div>' +
            '<div class="study-card"><h4>Samples (n)</h4><p id="mlStat3Val">0</p></div>' +
          '</div>'
        );
      },
      mount: function () {
        mountMlLab();
      }
    }
  };

  // Interactive 2D ML Lab State
  var mlMode = 'ols';
  var mlPoints = [
    { x: 0.14, y: 0.24 }, { x: 0.22, y: 0.31 }, { x: 0.31, y: 0.38 },
    { x: 0.44, y: 0.52 }, { x: 0.55, y: 0.58 }, { x: 0.66, y: 0.69 },
    { x: 0.77, y: 0.76 }, { x: 0.86, y: 0.84 }, { x: 0.28, y: 0.72 },
    { x: 0.33, y: 0.78 }, { x: 0.74, y: 0.25 }, { x: 0.81, y: 0.21 }
  ];

  function seedMlPoints(mode) {
    mlPoints = [];
    if (mode === 'kmeans') {
      var centers = [{ x: 0.24, y: 0.3 }, { x: 0.75, y: 0.32 }, { x: 0.5, y: 0.76 }];
      centers.forEach(function (c) {
        for (var i = 0; i < 7; i++) {
          mlPoints.push({
            x: Math.min(0.94, Math.max(0.06, c.x + (Math.random() - 0.5) * 0.22)),
            y: Math.min(0.92, Math.max(0.08, c.y + (Math.random() - 0.5) * 0.24))
          });
        }
      });
    } else {
      var slope = 0.55 + Math.random() * 0.35;
      var base = 0.12;
      for (var j = 0; j < 14; j++) {
        var px = 0.08 + (j / 13) * 0.84;
        var py = Math.min(0.92, Math.max(0.08, base + slope * px + (Math.random() - 0.5) * 0.16));
        mlPoints.push({ x: px, y: py });
      }
    }
  }

  function drawMlLabCanvas() {
    var cv = document.getElementById('drawerMlCanvas');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    var w = cv.width;
    var h = cv.height;
    var styles = getComputedStyle(document.documentElement);
    var acc = (styles.getPropertyValue('--acc') || '#34d399').trim();
    var acc2 = (styles.getPropertyValue('--acc-2') || '#2dd4bf').trim();

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#071112';
    ctx.fillRect(0, 0, w, h);

    // Subtle coordinate grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (var gx = 60; gx < w; gx += 60) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (var gy = 46; gy < h; gy += 46) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    var s1L = document.getElementById('mlStat1Label');
    var s1V = document.getElementById('mlStat1Val');
    var s2L = document.getElementById('mlStat2Label');
    var s2V = document.getElementById('mlStat2Val');
    var s3V = document.getElementById('mlStat3Val');
    if (s3V) s3V.textContent = String(mlPoints.length);

    if (mlMode === 'ols') {
      if (s1L) s1L.textContent = 'OLS Line';
      if (s2L) s2L.innerHTML = 'R&sup2; Score';

      if (mlPoints.length >= 2) {
        var mx = 0, my = 0;
        mlPoints.forEach(function (p) { mx += p.x; my += p.y; });
        mx /= mlPoints.length;
        my /= mlPoints.length;
        var num = 0, den = 0;
        mlPoints.forEach(function (p) {
          num += (p.x - mx) * (p.y - my);
          den += (p.x - mx) * (p.x - mx);
        });
        var m = den > 1e-8 ? num / den : 0;
        var b = my - m * mx;

        var ssRes = 0, ssTot = 0;
        mlPoints.forEach(function (p) {
          var pred = m * p.x + b;
          ssRes += Math.pow(p.y - pred, 2);
          ssTot += Math.pow(p.y - my, 2);

          // Residual dashed stem
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.beginPath();
          ctx.moveTo(p.x * w, (1 - p.y) * h);
          ctx.lineTo(p.x * w, (1 - pred) * h);
          ctx.stroke();
        });
        var r2 = ssTot > 1e-8 ? Math.max(0, 1 - ssRes / ssTot) : 1;

        ctx.strokeStyle = acc;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, (1 - b) * h);
        ctx.lineTo(w, (1 - (m + b)) * h);
        ctx.stroke();

        if (s1V) s1V.textContent = 'y = ' + m.toFixed(2) + 'x + ' + b.toFixed(2);
        if (s2V) s2V.textContent = r2.toFixed(3);
      } else {
        if (s1V) s1V.textContent = 'Add 2+ pts';
        if (s2V) s2V.textContent = '--';
      }

      mlPoints.forEach(function (p) {
        ctx.fillStyle = acc2;
        ctx.beginPath();
        ctx.arc(p.x * w, (1 - p.y) * h, 5.2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      if (s1L) s1L.textContent = 'Clusters';
      if (s2L) s2L.textContent = 'Inertia';
      var paletteCols = [acc, '#60a5fa', '#fbbf24'];

      if (mlPoints.length >= 3) {
        var cents = [
          { x: mlPoints[0].x, y: mlPoints[0].y },
          { x: mlPoints[Math.floor(mlPoints.length / 2)].x, y: mlPoints[Math.floor(mlPoints.length / 2)].y },
          { x: mlPoints[mlPoints.length - 1].x, y: mlPoints[mlPoints.length - 1].y }
        ];
        var assign = new Array(mlPoints.length).fill(0);

        for (var it = 0; it < 10; it++) {
          for (var pi = 0; pi < mlPoints.length; pi++) {
            var bestK = 0, bestD = Infinity;
            for (var k = 0; k < 3; k++) {
              var dx = mlPoints[pi].x - cents[k].x;
              var dy = mlPoints[pi].y - cents[k].y;
              var d2 = dx * dx + dy * dy;
              if (d2 < bestD) { bestD = d2; bestK = k; }
            }
            assign[pi] = bestK;
          }
          var sums = [{ x: 0, y: 0, c: 0 }, { x: 0, y: 0, c: 0 }, { x: 0, y: 0, c: 0 }];
          for (var pj = 0; pj < mlPoints.length; pj++) {
            var g = assign[pj];
            sums[g].x += mlPoints[pj].x;
            sums[g].y += mlPoints[pj].y;
            sums[g].c += 1;
          }
          for (var kc = 0; kc < 3; kc++) {
            if (sums[kc].c > 0) {
              cents[kc].x = sums[kc].x / sums[kc].c;
              cents[kc].y = sums[kc].y / sums[kc].c;
            }
          }
        }

        var inertia = 0;
        mlPoints.forEach(function (p, idx) {
          var c = cents[assign[idx]];
          inertia += Math.pow(p.x - c.x, 2) + Math.pow(p.y - c.y, 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.beginPath();
          ctx.moveTo(p.x * w, (1 - p.y) * h);
          ctx.lineTo(c.x * w, (1 - c.y) * h);
          ctx.stroke();

          ctx.fillStyle = paletteCols[assign[idx]];
          ctx.beginPath();
          ctx.arc(p.x * w, (1 - p.y) * h, 5.2, 0, Math.PI * 2);
          ctx.fill();
        });

        cents.forEach(function (c, kIdx) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.fillStyle = paletteCols[kIdx];
          ctx.beginPath();
          ctx.arc(c.x * w, (1 - c.y) * h, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        if (s1V) s1V.textContent = 'k = 3 Converged';
        if (s2V) s2V.textContent = inertia.toFixed(3);
      } else {
        if (s1V) s1V.textContent = 'Add 3+ pts';
        if (s2V) s2V.textContent = '--';
      }
    }
  }

  function mountMlLab() {
    var cv = document.getElementById('drawerMlCanvas');
    var bOls = document.getElementById('mlModeOls');
    var bKm = document.getElementById('mlModeKmeans');
    var bSeed = document.getElementById('mlSeedBtn');
    var bClr = document.getElementById('mlClearBtn');
    if (!cv) return;

    function syncBtns() {
      if (bOls) bOls.classList.toggle('active', mlMode === 'ols');
      if (bKm) bKm.classList.toggle('active', mlMode === 'kmeans');
    }

    if (bOls) bOls.addEventListener('click', function () { mlMode = 'ols'; syncBtns(); drawMlLabCanvas(); });
    if (bKm) bKm.addEventListener('click', function () { mlMode = 'kmeans'; syncBtns(); drawMlLabCanvas(); });
    if (bSeed) bSeed.addEventListener('click', function () { seedMlPoints(mlMode); drawMlLabCanvas(); });
    if (bClr) bClr.addEventListener('click', function () { mlPoints = []; drawMlLabCanvas(); });

    cv.addEventListener('pointerdown', function (e) {
      var rect = cv.getBoundingClientRect();
      var nx = Math.min(0.97, Math.max(0.03, (e.clientX - rect.left) / Math.max(1, rect.width)));
      var ny = Math.min(0.96, Math.max(0.04, 1 - (e.clientY - rect.top) / Math.max(1, rect.height)));
      mlPoints.push({ x: nx, y: ny });
      drawMlLabCanvas();
    });

    syncBtns();
    drawMlLabCanvas();
  }

  var noteDrawer = document.getElementById('noteDrawer');
  var noteBackdrop = document.getElementById('noteDrawerBackdrop');
  var closeNoteBtn = document.getElementById('closeNoteDrawer');
  var noteTagEl = document.getElementById('noteDrawerTag');
  var noteTitleEl = document.getElementById('noteDrawerTitle');
  var noteBodyEl = document.getElementById('noteDrawerBody');
  var noteTabBtns = document.querySelectorAll('#readerNavTabs [data-note-switch]');

  function openStudyNote(key) {
    var ch = NOTE_CHAPTERS[key] || NOTE_CHAPTERS.spectrum;
    var activeKey = NOTE_CHAPTERS[key] ? key : 'spectrum';
    if (!noteDrawer || !noteBodyEl) return;

    noteTagEl.textContent = ch.tag;
    noteTitleEl.textContent = ch.title;
    noteBodyEl.innerHTML = ch.render();
    if (ch.mount) ch.mount();

    noteTabBtns.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-note-switch') === activeKey);
    });

    if (noteBackdrop) noteBackdrop.hidden = false;
    noteDrawer.classList.add('open');
    noteDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeStudyNote() {
    if (!noteDrawer) return;
    noteDrawer.classList.remove('open');
    noteDrawer.setAttribute('aria-hidden', 'true');
    if (noteBackdrop) noteBackdrop.hidden = true;
  }

  document.querySelectorAll('.open-note-btn[data-note]').forEach(function (el) {
    el.addEventListener('click', function () {
      openStudyNote(el.getAttribute('data-note'));
    });
    if (el.getAttribute('role') === 'button') {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openStudyNote(el.getAttribute('data-note'));
        }
      });
    }
  });

  noteTabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      openStudyNote(btn.getAttribute('data-note-switch'));
    });
  });

  if (closeNoteBtn) closeNoteBtn.addEventListener('click', closeStudyNote);
  if (noteBackdrop) noteBackdrop.addEventListener('click', closeStudyNote);

  // =========================================================================
  // 11. Dock AI Assistant & Job-Description Role-Fit Matcher
  // =========================================================================
  var aiDrawer = document.getElementById('aiDrawer');
  var aiOrbBtn = document.getElementById('aiOrbBtn');
  var closeAiBtn = document.getElementById('closeAiDrawer');
  var aiLog = document.getElementById('aiLog');
  var aiAskForm = document.getElementById('aiAskForm');
  var aiAskInput = document.getElementById('aiAskInput');
  var aiViewBtns = document.querySelectorAll('.ai-tabs [data-ai-view]');
  var aiChatPane = document.getElementById('aiChatPane');
  var aiJdPane = document.getElementById('aiJdPane');

  var AI_KB = [
    {
      keys: ['hire', 'why', 'strength', 'dotnet', '.net', 'backend', 'jaami', 'summary'],
      ans: 'Jaami combines clean 3-tier C#/.NET & SQL Server engineering with strong C++/Java fundamentals, applied ML/NLP skills, and a double GPA 5.00 academic track at AIUB.'
    },
    {
      keys: ['transformer', 'attention', 'llm', 'qkv', 'deep', 'neural'],
      ans: 'Transformers replace sequential recurrence with Scaled Dot-Product Self-Attention: softmax(QK^T / sqrt(d_k))V, allowing every token to attend globally in parallel.'
    },
    {
      keys: ['paradigm', 'supervised', 'unsupervised', 'reinforcement', 'rl'],
      ans: 'Supervised learns from labeled (X,y) pairs; Unsupervised discovers clusters/axes in unlabeled X (K-Means, PCA); Reinforcement Learning optimizes sequential policy rewards.'
    },
    {
      keys: ['project', 'work', 'built', 'pacman', 'football', 'weather'],
      ans: 'Selected builds: 1) .NET & SQL Server Management System, 2) NLP Role-Fit & Live 2D ML Engine, 3) Java Football Manager, 4) C++ Pacman Engine, and 5) REST Weather App.'
    },
    {
      keys: ['education', 'gpa', 'aiub', 'university', 'college', 'school'],
      ans: 'BSc in CSE at AIUB (2024–Present, Exp. 2028), following perfect GPA 5.00/5.00 results in both HSC (BAF Shaheen College) and SSC (Adamjee Cantonment Public School).'
    },
    {
      keys: ['contact', 'email', 'reach', 'location', 'dhaka', 'internship'],
      ans: 'Jaami is based in Dhaka, Bangladesh and open to .NET, AI/ML & Software Engineering internships. Email him directly at tashfique187@gmail.com.'
    }
  ];

  function pushAiBubble(text, who) {
    if (!aiLog) return;
    var div = document.createElement('div');
    div.className = who === 'usr' ? 'ai-b-usr' : 'ai-b-bot';
    div.textContent = text;
    aiLog.appendChild(div);
    aiLog.scrollTop = aiLog.scrollHeight;
  }

  function answerQuestion(q) {
    var clean = q.toLowerCase();
    var best = null;
    var bestScore = 0;
    AI_KB.forEach(function (item) {
      var s = 0;
      item.keys.forEach(function (k) {
        if (clean.indexOf(k) !== -1) s += 2;
      });
      if (s > bestScore) { bestScore = s; best = item; }
    });
    return best
      ? best.ans
      : 'Jaami specializes in C# / .NET, SQL Server, C++/Java OOP, and Applied AI/ML at AIUB (Dhaka). Try asking about his projects, Transformers, or switch to the JD Fit Scorer tab!';
  }

  if (aiLog && aiLog.children.length === 0) {
    pushAiBubble('Hi! Ask me about Jaami\'s .NET & AI/ML work, ML concepts, or test a Job Description in JD Fit Scorer.', 'bot');
  }

  if (aiOrbBtn && aiDrawer) {
    aiOrbBtn.addEventListener('click', function () {
      aiDrawer.hidden = !aiDrawer.hidden;
    });
  }
  if (closeAiBtn && aiDrawer) {
    closeAiBtn.addEventListener('click', function () { aiDrawer.hidden = true; });
  }

  aiViewBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-ai-view');
      aiViewBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      if (aiChatPane) aiChatPane.hidden = v !== 'chat';
      if (aiJdPane) aiJdPane.hidden = v !== 'jdfit';
    });
  });

  document.querySelectorAll('[data-ask]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var q = chip.getAttribute('data-ask');
      pushAiBubble(q, 'usr');
      pushAiBubble(answerQuestion(q), 'bot');
    });
  });

  if (aiAskForm && aiAskInput) {
    aiAskForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = aiAskInput.value.trim();
      if (!q) return;
      aiAskInput.value = '';
      pushAiBubble(q, 'usr');
      pushAiBubble(answerQuestion(q), 'bot');
    });
  }

  // JD Fit Matcher
  var JD_SAMPLES = {
    dotnet: 'Seeking a Junior .NET Software Engineer proficient in C#, ASP.NET / 3-tier architecture, SQL Server relational schema design, REST APIs, OOP, and Git.',
    aiml: 'Looking for an Applied AI / Machine Learning Intern with Python, supervised & unsupervised ML (regression, clustering, XGBoost), NLP / TF-IDF, Transformers, and strong C++/DSA fundamentals.'
  };

  var jdText = document.getElementById('jdText');
  var scoreJdBtn = document.getElementById('scoreJdBtn');
  var jdScoreOut = document.getElementById('jdScoreOut');

  document.querySelectorAll('[data-jd]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-jd');
      if (jdText && JD_SAMPLES[k]) jdText.value = JD_SAMPLES[k];
    });
  });

  if (scoreJdBtn && jdText && jdScoreOut) {
    scoreJdBtn.addEventListener('click', function () {
      var raw = jdText.value.toLowerCase();
      if (!raw.trim()) {
        jdScoreOut.hidden = false;
        jdScoreOut.textContent = 'Paste a job description or click a sample button first.';
        return;
      }
      var skills = [
        { label: 'C# / .NET', rx: /c#|\.net|asp/ },
        { label: 'SQL Server', rx: /sql|database|relational/ },
        { label: 'AI / ML & NLP', rx: /machine learning|\bml\b|\bai\b|nlp|transformer|python|clustering|regression/ },
        { label: 'OOP & DSA (C++/Java)', rx: /oop|object|c\+\+|java|algorithm|data structure/ },
        { label: 'REST & Git', rx: /rest|api|git|web|javascript/ }
      ];
      var matched = [];
      skills.forEach(function (sk) {
        if (sk.rx.test(raw)) matched.push(sk.label);
      });
      var score = Math.min(98, 66 + matched.length * 6.4);
      jdScoreOut.hidden = false;
      jdScoreOut.innerHTML =
        '<strong>Estimated Role Fit: ' + Math.round(score) + '%</strong><br>' +
        'Matched Strengths: ' + (matched.length ? matched.join(' \u00B7 ') : 'Core Software Engineering & Analytical Problem Solving');
    });
  }

  // =========================================================================
  // 12. Formspree AJAX Contact Submission & Global Escape Handler
  // =========================================================================
  var contactForm = document.getElementById('contactForm');
  var formMsg = document.getElementById('formMsg');
  var submitBtn = document.getElementById('submitFormBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitBtn) submitBtn.disabled = true;
      if (formMsg) formMsg.textContent = 'Sending...';

      fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          contactForm.reset();
          if (formMsg) formMsg.textContent = 'Message delivered! Jaami will reply soon.';
          showToast('Message sent successfully!');
        } else {
          if (formMsg) formMsg.textContent = 'Could not send right now — please email tashfique187@gmail.com.';
        }
      }).catch(function () {
        if (formMsg) formMsg.textContent = 'Network error — please email tashfique187@gmail.com.';
      }).finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeStudyNote();
      if (caseModal) caseModal.hidden = true;
      if (resumeModal) resumeModal.hidden = true;
      if (aiDrawer) aiDrawer.hidden = true;
    }
  });
})();
