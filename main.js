/* =============================================================
   CREATIX — main.js
   Technology & Engineering Academy Website
   ============================================================= */

'use strict';

/* ----- CONFIGURATION -----------------------------------------
   Fill these in before going live.
   ------------------------------------------------------------ */
const CONFIG = {
  // TODO: Replace with your deployed Google Apps Script Web App URL.
  APPS_SCRIPT_URL: 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE',

  // Egypt: 01554182017 → international format (country code 20, drop leading 0)
  WHATSAPP_NUMBER: '201554182017',

  WHATSAPP_MESSAGE_GENERAL: 'Hello CREATIX! I would like to find out more about your courses and services.',
  WHATSAPP_MESSAGE_PROJECT:  'Hello CREATIX! I have a project idea I would like to discuss.',
};

/* ----- HELPERS ----------------------------------------------- */
function getWhatsAppUrl(message) {
  const number = CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message || CONFIG.WHATSAPP_MESSAGE_GENERAL)}`;
}

/* ----- WHATSAPP LINKS ---------------------------------------- */
document.querySelectorAll('[data-whatsapp]').forEach(function(link) {
  const key = link.dataset.whatsapp;
  const message = key === 'project'
    ? CONFIG.WHATSAPP_MESSAGE_PROJECT
    : CONFIG.WHATSAPP_MESSAGE_GENERAL;
  link.href   = getWhatsAppUrl(message);
  link.target = '_blank';
  link.rel    = 'noopener noreferrer';
});

/* ----- NAVIGATION SCROLL EFFECT (rAF throttled) ------------- */
const navbar = document.getElementById('navbar');
var navScrollTicking = false;

window.addEventListener('scroll', function() {
  if (!navScrollTicking) {
    window.requestAnimationFrame(function() {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
      navScrollTicking = false;
    });
    navScrollTicking = true;
  }
}, { passive: true });

/* ----- MOBILE NAVIGATION ------------------------------------ */
const hamburger  = document.getElementById('nav-hamburger');
const mobileNav  = document.getElementById('nav-mobile');

function openMobileNav() {
  mobileNav.classList.add('open');
  hamburger.classList.add('active');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
  mobileNav.classList.remove('open');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', function() {
  mobileNav.classList.contains('open') ? closeMobileNav() : openMobileNav();
});

mobileNav.querySelectorAll('a').forEach(function(link) {
  link.addEventListener('click', closeMobileNav);
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
    closeMobileNav();
  }
});

/* ----- SCROLL REVEAL ---------------------------------------- */
const revealObserver = new IntersectionObserver(
  function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
);

document.querySelectorAll('.reveal').forEach(function(el) {
  revealObserver.observe(el);
});

/* ----- SMOOTH SCROLL ---------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
  anchor.addEventListener('click', function(e) {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ----- TAGLINE WORD-BY-WORD REVEAL -------------------------- */
var taglineEl = document.getElementById('tagline-reveal-text');
if (taglineEl) {
  var words = taglineEl.textContent.trim().split(/\s+/);
  taglineEl.innerHTML = words.map(function(w) {
    return '<span class="tagline-word">' + w + '</span>';
  }).join('');

  var wordEls = taglineEl.querySelectorAll('.tagline-word');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    wordEls.forEach(function(w) { w.classList.add('active'); });
  } else {
    var updateTaglineWords = function() {
      var rect = taglineEl.getBoundingClientRect();
      var vh = window.innerHeight;
      var progress = Math.min(1, Math.max(0, (vh * 0.78 - rect.top) / (rect.height + vh * 0.25)));
      var activeCount = Math.floor(progress * wordEls.length);
      wordEls.forEach(function(el, idx) {
        el.classList.toggle('active', idx <= activeCount);
      });
    };

    var taglineTicking = false;
    window.addEventListener('scroll', function() {
      if (!taglineTicking) {
        window.requestAnimationFrame(function() {
          updateTaglineWords();
          taglineTicking = false;
        });
        taglineTicking = true;
      }
    }, { passive: true });
    updateTaglineWords();
  }
}

/* ----- APPLICATION FORM ------------------------------------- */
var form        = document.getElementById('apply-form');
var formInner   = document.getElementById('form-inner');
var formSuccess = document.getElementById('form-success');
var formErrBox  = document.getElementById('form-submit-error');
var submitBtn   = document.getElementById('form-submit');
var isSubmitting = false;

function validateField(field) {
  var group   = field.closest('.form-group');
  var errorEl = group ? group.querySelector('.form-error') : null;
  var value   = field.value.trim();

  field.classList.remove('error');
  if (errorEl) errorEl.classList.remove('visible');

  if (field.required && !value) {
    field.classList.add('error');
    if (errorEl) {
      errorEl.textContent = 'This field is required.';
      errorEl.classList.add('visible');
    }
    return false;
  }

  if (field.type === 'tel' && value) {
    var phonePattern = /^[\+\d][\d\s\-\(\)]{6,19}$/;
    if (!phonePattern.test(value)) {
      field.classList.add('error');
      if (errorEl) {
        errorEl.textContent = 'Please enter a valid phone number.';
        errorEl.classList.add('visible');
      }
      return false;
    }
  }

  return true;
}

if (form) {
  form.querySelectorAll('input, select, textarea').forEach(function(field) {
    field.addEventListener('blur', function() { validateField(field); });
    field.addEventListener('input', function() {
      field.classList.remove('error');
      var group   = field.closest('.form-group');
      var errorEl = group ? group.querySelector('.form-error') : null;
      if (errorEl) errorEl.classList.remove('visible');
    });
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    if (isSubmitting) return;

    var valid = true;
    form.querySelectorAll('input[required], select[required]').forEach(function(field) {
      if (!validateField(field)) valid = false;
    });
    if (!valid) return;

    isSubmitting = true;
    submitBtn.disabled    = true;
    submitBtn.textContent = 'Submitting\u2026';
    if (formErrBox) formErrBox.classList.remove('visible');

    var payload = {
      timestamp:     new Date().toISOString(),
      fullName:      document.getElementById('full-name').value.trim(),
      phone:         document.getElementById('phone').value.trim(),
      course:        document.getElementById('course').value,
      experience:    document.getElementById('experience').value,
      contactMethod: document.getElementById('contact-method').value,
      message:       document.getElementById('message').value.trim(),
      status:        'New Application',
    };

    if (CONFIG.APPS_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
      // Demo mode — no endpoint configured yet
      setTimeout(function() { showSuccess(); }, 1200);
      return;
    }

    fetch(CONFIG.APPS_SCRIPT_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })
    .then(function(response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      showSuccess();
    })
    .catch(function(err) {
      console.error('Submission error:', err);
      isSubmitting = false;
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Submit Application';
      if (formErrBox) formErrBox.classList.add('visible');
    });
  });
}

function showSuccess() {
  if (formInner)   formInner.style.display = 'none';
  if (formSuccess) {
    formSuccess.classList.add('visible');
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/* ----- HERO WORKSPACE TABS ---------------------------------- */
var trackPreviews = {
  python: {
    file: 'student_project.py',
    level: 'Beginner Friendly',
    img: './images/python-visual.png',
    code: '<span class="c-kw">def</span> <span class="c-fn">build_skill</span>(student, track=<span class="c-str">"Python"</span>):\n    steps = [<span class="c-str">"Syntax &amp; Logic"</span>, <span class="c-str">"Data Structures"</span>, <span class="c-str">"Real Project"</span>]\n    <span class="c-kw">for</span> step <span class="c-kw">in</span> steps:\n        student.practice(step)\n    <span class="c-kw">return</span> <span class="c-str">f"{student.name} is ready to build!"</span>'
  },
  backend: {
    file: 'server_api.py',
    level: 'Web &amp; APIs',
    img: './images/backend-visual.png',
    code: '<span class="c-kw">from</span> fastapi <span class="c-kw">import</span> FastAPI\napp = FastAPI()\n\n<span class="c-kw">@app.get</span>(<span class="c-str">"/api/courses"</span>)\n<span class="c-kw">def</span> <span class="c-fn">list_courses</span>():\n    <span class="c-kw">return</span> {<span class="c-str">"academy"</span>: <span class="c-str">"CREATIX"</span>, <span class="c-str">"status"</span>: <span class="c-str">"open"</span>}'
  },
  cpp: {
    file: 'fundamentals.cpp',
    level: 'Core Logic',
    img: './images/cpp-visual.png',
    code: '<span class="c-kw">#include</span> <span class="c-str">&lt;iostream&gt;</span>\n<span class="c-kw">int</span> <span class="c-fn">main</span>() {\n    std::cout &lt;&lt; <span class="c-str">"Problem Solving + OOP"</span>;\n    <span class="c-kw">return</span> 0;\n}'
  },
  frontend: {
    file: 'App.jsx',
    level: 'Interactive UI',
    img: './images/frontend-visual.png',
    code: '<span class="c-kw">export function</span> <span class="c-fn">HeroCard</span>() {\n  <span class="c-kw">return</span> (\n    &lt;div className=<span class="c-str">"ui-card"</span>&gt;\n      HTML • CSS • JS • React\n    &lt;/div&gt;\n  );\n}'
  },
  autocad: {
    file: 'floor_plan.dwg',
    level: 'Engineering CAD',
    img: './images/autocad-visual.png',
    code: '<span class="c-cmt">// AutoCAD &amp; Technical Drawing</span>\nLAYER: <span class="c-str">"A-WALL-STRUCT"</span>   | PRECISION: <span class="c-str">0.01mm</span>\nTOOLS: <span class="c-fn">2D Drafting</span> • <span class="c-fn">Dimensions</span> • <span class="c-fn">Layouts</span>\nOUTPUT: <span class="c-str">"Print-Ready Engineering Sheet"</span>'
  },
  scratch: {
    file: 'first_game.sb3',
    level: 'Visual Logic',
    img: './images/scratch-visual.png',
    code: '<span class="c-kw">when</span> [green flag] clicked\n  <span class="c-fn">forever</span>:\n    <span class="c-kw">if</span> touching [Goal] <span class="c-kw">then</span>:\n      change [Score] by <span class="c-str">1</span>\n      say <span class="c-str">"Level Complete!"</span>'
  }
};

var hwFileEl   = document.getElementById('hw-file-name');
var hwLevelEl  = document.getElementById('hw-track-level');
var hwCodeEl   = document.getElementById('hw-code-content');
var hwImgEl    = document.getElementById('hw-course-img');
var fragLabelEl  = document.getElementById('hero-frag-label');
var fragMetricEl = document.getElementById('hero-frag-metric');

var trackFragMeta = {
  python:   { label: 'TRACK 04 / PYTHON',    metric: 'OUTCOME: AUTOMATION' },
  cpp:      { label: 'TRACK 01 / C++',       metric: 'OUTCOME: CORE LOGIC' },
  frontend: { label: 'TRACK 02 / FRONT END', metric: 'OUTCOME: REACT UI' },
  backend:  { label: 'TRACK 05 / BACKEND',   metric: 'OUTCOME: REST APIS' },
  autocad:  { label: 'TRACK 03 / AUTOCAD',   metric: 'PRECISION: 0.01MM' },
  scratch:  { label: 'TRACK 06 / SCRATCH',   metric: 'OUTCOME: 2D GAMES' }
};

document.querySelectorAll('.hw-tab').forEach(function(tab) {
  tab.addEventListener('click', function() {
    var key = tab.dataset.track;
    var data = trackPreviews[key];
    if (!data) return;

    document.querySelectorAll('.hw-tab').forEach(function(t) {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');

    if (hwFileEl)  hwFileEl.textContent = data.file;
    if (hwLevelEl) hwLevelEl.innerHTML = data.level;
    if (fragLabelEl && trackFragMeta[key])  fragLabelEl.textContent  = trackFragMeta[key].label;
    if (fragMetricEl && trackFragMeta[key]) fragMetricEl.textContent = trackFragMeta[key].metric;

    if (hwCodeEl) {
      hwCodeEl.classList.add('is-switching');
      setTimeout(function() {
        hwCodeEl.innerHTML = '<code>' + data.code + '</code>';
        hwCodeEl.classList.remove('is-switching');
      }, 150);
    }
    if (hwImgEl) {
      hwImgEl.style.opacity = '0';
      hwImgEl.src = data.img;
      hwImgEl.onload = function() { hwImgEl.style.opacity = '1'; };
    }
  });
});

/* ----- HERO CHOREOGRAPHED ENTRANCE & POINTER DEPTH ---------- */
var heroSection = document.getElementById('hero');
window.requestAnimationFrame(function() {
  if (navbar) navbar.classList.add('is-loaded');
  if (heroSection) heroSection.classList.add('is-entered');
});

var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var heroVisualEl = document.querySelector('.hero-visual');
var fragTopEl    = document.getElementById('hero-frag-top');
var fragBotEl    = document.getElementById('hero-frag-bottom');

if (!prefersReducedMotion && heroVisualEl && (fragTopEl || fragBotEl)) {
  var pointerTicking = false;
  heroVisualEl.addEventListener('mousemove', function(e) {
    if (pointerTicking || window.innerWidth <= 768) return;
    pointerTicking = true;
    window.requestAnimationFrame(function() {
      var rect = heroVisualEl.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width - 0.5;
      var ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (fragTopEl) fragTopEl.style.transform = 'translate3d(' + (nx * -12).toFixed(1) + 'px, ' + (ny * -10).toFixed(1) + 'px, 0)';
      if (fragBotEl) fragBotEl.style.transform = 'translate3d(' + (nx * 14).toFixed(1) + 'px, ' + (ny * 10).toFixed(1) + 'px, 0)';
      pointerTicking = false;
    });
  });
  heroVisualEl.addEventListener('mouseleave', function() {
    if (fragTopEl) fragTopEl.style.transform = 'translate3d(0, 0, 0)';
    if (fragBotEl) fragBotEl.style.transform = 'translate3d(0, 0, 0)';
  });
}

/* ----- SIGNATURE LEARN -> DESIGN -> BUILD STAGE ------------- */
var sigCanvas = document.getElementById('sig-canvas');
var sigTagEl  = document.getElementById('sig-stage-tag');
var sigStatEl = document.getElementById('sig-stage-status');
var sigSteps  = document.querySelectorAll('.sig-step');
var sigMeta = {
  learn:  { tag: 'STAGE 01 / FOUNDATIONS',  status: 'Initializing logic' },
  design: { tag: 'STAGE 02 / ARCHITECTURE', status: 'Aligning blueprint' },
  build:  { tag: 'STAGE 03 / EXECUTION',    status: 'System ready' }
};
var sigOrder = ['learn', 'design', 'build'];
var sigTimer = null;
var sigUserInteracted = false;

function setSignatureStage(stage) {
  if (!sigCanvas || !sigMeta[stage]) return;
  sigCanvas.setAttribute('data-active-stage', stage);
  if (sigTagEl)  sigTagEl.textContent  = sigMeta[stage].tag;
  if (sigStatEl) sigStatEl.textContent = sigMeta[stage].status;
  sigSteps.forEach(function(btn) {
    var active = btn.dataset.stage === stage;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

sigSteps.forEach(function(btn) {
  btn.addEventListener('click', function() {
    sigUserInteracted = true;
    if (sigTimer) clearInterval(sigTimer);
    setSignatureStage(btn.dataset.stage);
  });
});

var sigSection = document.getElementById('signature-process');
if (sigSection && !prefersReducedMotion) {
  var sigObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !sigUserInteracted && !sigTimer) {
        var idx = 0;
        sigTimer = setInterval(function() {
          if (sigUserInteracted) {
            clearInterval(sigTimer);
            return;
          }
          idx = (idx + 1) % sigOrder.length;
          setSignatureStage(sigOrder[idx]);
        }, 3200);
      } else if (!entry.isIntersecting && sigTimer) {
        clearInterval(sigTimer);
        sigTimer = null;
      }
    });
  }, { threshold: 0.35 });
  sigObserver.observe(sigSection);
}

/* ----- INTERACTIVE COURSE CARDS (TOUCH & DESKTOP) ----------- */
document.querySelectorAll('.course-card').forEach(function(card) {
  card.addEventListener('click', function(e) {
    if (e.target.closest('a')) return;
    var wasSelected = card.classList.contains('is-selected');
    document.querySelectorAll('.course-card.is-selected').forEach(function(c) {
      c.classList.remove('is-selected');
    });
    if (!wasSelected) {
      card.classList.add('is-selected');
      var cta = card.querySelector('.btn-course-pill');
      if (cta && courseSelect && courseCtaMap[cta.id]) {
        courseSelect.value = courseCtaMap[cta.id];
      }
    }
  });
});

/* ----- STAGGERED SECTION HEADING WORD REVEALS --------------- */
document.querySelectorAll('.section-title').forEach(function(heading) {
  if (prefersReducedMotion) {
    heading.classList.add('is-revealed');
    return;
  }
  var wordIndex = 0;
  var newNodes = [];
  heading.childNodes.forEach(function(node) {
    if (node.nodeType === 3) {
      var parts = node.textContent.split(/(\s+)/);
      parts.forEach(function(part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          newNodes.push(document.createTextNode(part));
        } else {
          var span = document.createElement('span');
          span.className = 'heading-word';
          span.style.transitionDelay = Math.min(wordIndex * 45, 320) + 'ms';
          span.textContent = part;
          newNodes.push(span);
          wordIndex++;
        }
      });
    } else {
      newNodes.push(node.cloneNode(true));
    }
  });
  heading.innerHTML = '';
  newNodes.forEach(function(n) { heading.appendChild(n); });
});

var headingObserver = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-revealed');
      headingObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.section-title').forEach(function(h) {
  headingObserver.observe(h);
});

/* ----- COURSE CATEGORY FILTER ------------------------------- */
var filterBtns  = document.querySelectorAll('.course-filter-btn');
var courseCards = document.querySelectorAll('.course-card[data-category]');

filterBtns.forEach(function(btn) {
  btn.addEventListener('click', function() {
    var filter = btn.dataset.filter;

    filterBtns.forEach(function(b) {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    courseCards.forEach(function(card) {
      var show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !show);
    });
  });
});

/* ----- FAQ ACCORDION ---------------------------------------- */
document.querySelectorAll('.faq-question').forEach(function(btn) {
  btn.addEventListener('click', function() {
    var item = btn.closest('.faq-item');
    var isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach(function(openItem) {
      openItem.classList.remove('open');
      var openBtn = openItem.querySelector('.faq-question');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ----- ACTIVE NAV LINK -------------------------------------- */
var sections = document.querySelectorAll('section[id]');
var navLinks  = document.querySelectorAll('.nav-links a[href^="#"]');

var sectionObserver = new IntersectionObserver(
  function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        var id = entry.target.getAttribute('id');
        navLinks.forEach(function(link) {
          link.classList.toggle('nav-active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  },
  { threshold: 0.35 }
);

sections.forEach(function(section) { sectionObserver.observe(section); });

/* ----- COURSE CTA PRE-SELECTION ----------------------------- */
var courseSelect = document.getElementById('course');
var courseCtaMap = {
  'course-cpp-cta':     'Fundamentals of C++',
  'course-fe-cta':      'Front End Development',
  'course-cad-cta':     'AutoCAD & Engineering Tools',
  'course-py-cta':      'Python Programming',
  'course-be-cta':      'Backend Development',
  'course-scratch-cta': 'Scratch Programming'
};

Object.keys(courseCtaMap).forEach(function(ctaId) {
  var btn = document.getElementById(ctaId);
  if (btn && courseSelect) {
    btn.addEventListener('click', function() {
      courseSelect.value = courseCtaMap[ctaId];
    });
  }
});

/* ----- LEGAL MODAL (Privacy & Terms) ------------------------ */
var legalModal = document.getElementById('legal-modal');
var legalTitle = document.getElementById('legal-title');
var legalBody  = document.getElementById('legal-body');
var legalClose = document.getElementById('legal-close');

var legalContent = {
  privacy: {
    title: 'Privacy policy',
    paragraphs: [
      'CREATIX Technology & Engineering Academy respects your privacy. Information submitted through our application form (name, phone number, and course interest) is used strictly to contact you regarding enrollment, schedules, and services.',
      'We do not sell, rent, or share your personal information with third parties. If you would like your enquiry details removed, message us on WhatsApp at 01554182017.'
    ]
  },
  terms: {
    title: 'Terms of use',
    paragraphs: [
      'Submitting an application form on this website is an expression of interest and does not constitute a paid enrollment or guaranteed seat until confirmed by the CREATIX team.',
      'Course outlines, schedules, and project requirements may be updated to keep training aligned with current industry tools.'
    ]
  }
};

function openLegalModal(type) {
  var data = legalContent[type];
  if (!data || !legalModal) return;
  legalTitle.textContent = data.title;
  legalBody.innerHTML = data.paragraphs.map(function(p) { return '<p>' + p + '</p>'; }).join('');
  legalModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLegalModal() {
  if (!legalModal) return;
  legalModal.classList.remove('open');
  document.body.style.overflow = '';
}

var openPrivacyBtn = document.getElementById('open-privacy');
var openTermsBtn   = document.getElementById('open-terms');
if (openPrivacyBtn) openPrivacyBtn.addEventListener('click', function() { openLegalModal('privacy'); });
if (openTermsBtn)   openTermsBtn.addEventListener('click', function() { openLegalModal('terms'); });
if (legalClose)     legalClose.addEventListener('click', closeLegalModal);
if (legalModal) {
  legalModal.addEventListener('click', function(e) {
    if (e.target === legalModal) closeLegalModal();
  });
}
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && legalModal && legalModal.classList.contains('open')) {
    closeLegalModal();
  }
});


/* ============================================================
   MOTION JS — Hero Particle Constellation Canvas
   ============================================================ */
(function() {
  var cCanvas = document.getElementById('hero-constellation');
  if (!cCanvas || prefersReducedMotion) return;

  var ctx = cCanvas.getContext('2d');
  var cNodes = [];
  var NODE_COUNT = 52;
  var CONNECT_DIST = 115;
  var animId;

  function resizeCanvas() {
    cCanvas.width = cCanvas.offsetWidth;
    cCanvas.height = cCanvas.offsetHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  for (var n = 0; n < NODE_COUNT; n++) {
    cNodes.push({
      x: Math.random() * cCanvas.width,
      y: Math.random() * cCanvas.height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.8 + 0.8
    });
  }

  function drawConstellation() {
    ctx.clearRect(0, 0, cCanvas.width, cCanvas.height);

    for (var i = 0; i < cNodes.length; i++) {
      var node = cNodes[i];
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > cCanvas.width)  node.vx *= -1;
      if (node.y < 0 || node.y > cCanvas.height) node.vy *= -1;

      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(155,77,255,0.55)';
      ctx.fill();
    }

    for (var a = 0; a < cNodes.length; a++) {
      for (var b = a + 1; b < cNodes.length; b++) {
        var dx = cNodes[a].x - cNodes[b].x;
        var dy = cNodes[a].y - cNodes[b].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECT_DIST) {
          ctx.beginPath();
          ctx.moveTo(cNodes[a].x, cNodes[a].y);
          ctx.lineTo(cNodes[b].x, cNodes[b].y);
          ctx.strokeStyle = 'rgba(155,77,255,' + ((1 - dist / CONNECT_DIST) * 0.22).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    animId = requestAnimationFrame(drawConstellation);
  }

  drawConstellation();

  /* pause when hero leaves viewport for perf */
  if ('IntersectionObserver' in window) {
    var heroEl = document.querySelector('.hero');
    new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting) {
        if (!animId) drawConstellation();
      } else {
        cancelAnimationFrame(animId);
        animId = null;
      }
    }, { threshold: 0 }).observe(heroEl || cCanvas);
  }
}());

/* ============================================================
   MOTION JS — Cursor Spotlight
   ============================================================ */
(function() {
  var spotEl = document.getElementById('hero-spotlight');
  if (!spotEl || prefersReducedMotion) return;

  var ticking = false;
  var heroRect = null;

  function updateHeroRect() {
    var hero = document.querySelector('.hero');
    if (hero) heroRect = hero.getBoundingClientRect();
  }
  updateHeroRect();
  window.addEventListener('resize', updateHeroRect, { passive: true });

  document.addEventListener('mousemove', function(e) {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function() {
      spotEl.style.setProperty('--mx', e.clientX + 'px');
      spotEl.style.setProperty('--my', e.clientY + 'px');
      ticking = false;
    });
  }, { passive: true });
}());

/* ============================================================
   MOTION JS — Course Spotlight Panel
   ============================================================ */
(function() {
  var csImgEl   = document.getElementById('cs-img');
  var csBadgeEl = document.getElementById('cs-badge');
  var csLevelEl = document.getElementById('cs-level');
  var csTitleEl = document.getElementById('cs-title');
  var csDescEl  = document.getElementById('cs-desc');
  var csChipsEl = document.getElementById('cs-chips');
  var csApplyEl = document.getElementById('cs-apply-btn');
  var courseSelectEl = document.getElementById('course');

  if (!csTitleEl) return; /* panel not in DOM (small mobile) */

  var csData = {
    'course-cpp-title': {
      img: './images/cpp-visual.png',
      badge: '01 / Programming',
      level: 'Beginner friendly',
      title: 'Fundamentals of C++',
      desc: 'Build a strong programming foundation, develop logical thinking, and learn core problem-solving skills through hands-on C++ projects.',
      chips: ['Beginner-friendly path', 'Programming fundamentals', 'Logical thinking', 'OOP concepts', 'Practical projects'],
      applyLabel: 'Apply for C++ \u2192',
      applyTarget: 'Fundamentals of C++'
    },
    'course-fe-title': {
      img: './images/frontend-visual.png',
      badge: '02 / Web Development',
      level: 'Web track',
      title: 'Front-End Development',
      desc: 'Turn designs into responsive, interactive websites using HTML, CSS, JavaScript, Bootstrap, and React.',
      chips: ['HTML & CSS', 'JavaScript', 'Bootstrap', 'React', 'Final project'],
      applyLabel: 'Apply for Front End \u2192',
      applyTarget: 'Front End Development'
    },
    'course-cad-title': {
      img: './images/autocad-visual.png',
      badge: '03 / Engineering',
      level: 'CAD track',
      title: 'AutoCAD & Engineering Tools',
      desc: 'Develop precise technical drawing skills and learn digital drafting workflows for real engineering projects.',
      chips: ['Technical drawing', 'AutoCAD fundamentals', 'Engineering software', 'Practical exercises', 'Project output'],
      applyLabel: 'Apply for AutoCAD \u2192',
      applyTarget: 'AutoCAD & Engineering Tools'
    },
    'course-py-title': {
      img: './images/python-visual.png',
      badge: '04 / Programming',
      level: 'Beginner friendly',
      title: 'Python Programming',
      desc: 'Start coding with clean, readable Python syntax and build practical scripts, automations, and beginner projects.',
      chips: ['Python syntax & basics', 'Data types & structures', 'Functions & modules', 'File handling', 'Beginner projects'],
      applyLabel: 'Apply for Python \u2192',
      applyTarget: 'Python Programming'
    },
    'course-be-title': {
      img: './images/backend-visual.png',
      badge: '05 / Web Development',
      level: 'Web track',
      title: 'Back-End Development',
      desc: 'Learn how servers, databases, and APIs work behind the scenes to power modern web applications.',
      chips: ['Server-side programming', 'Databases & SQL', 'REST APIs', 'Authentication', 'Full-stack project'],
      applyLabel: 'Apply for Back End \u2192',
      applyTarget: 'Backend Development'
    },
    'course-scratch-title': {
      img: './images/scratch-visual.png',
      badge: '06 / Programming',
      level: 'First step',
      title: 'Scratch Programming',
      desc: 'Master coding logic through visual block programming. Ideal for young learners building interactive games and animations.',
      chips: ['Visual block coding', 'Loops, events & conditions', 'Animations & stories', 'Game building', 'Final showcase'],
      applyLabel: 'Apply for Scratch \u2192',
      applyTarget: 'Scratch Programming'
    }
  };

  var currentTitleId = null;

  function populateSpotlight(titleId) {
    if (titleId === currentTitleId) return;
    currentTitleId = titleId;
    var d = csData[titleId];
    if (!d) return;

    /* switch out */
    if (csTitleEl) csTitleEl.classList.add('is-switching');
    if (csDescEl)  csDescEl.classList.add('is-switching');
    if (csImgEl)   csImgEl.classList.add('is-switching');

    setTimeout(function() {
      if (csTitleEl) { csTitleEl.textContent = d.title; csTitleEl.classList.remove('is-switching'); }
      if (csDescEl)  { csDescEl.textContent  = d.desc;  csDescEl.classList.remove('is-switching'); }
      if (csBadgeEl) csBadgeEl.textContent = d.badge;
      if (csLevelEl) csLevelEl.textContent = d.level;
      if (csApplyEl) {
        csApplyEl.textContent = d.applyLabel;
        if (courseSelectEl) courseSelectEl.value = d.applyTarget;
      }

      if (csImgEl) {
        csImgEl.alt = d.title + ' preview';
        var newSrc = d.img;
        csImgEl.onload = function() { csImgEl.classList.remove('is-switching'); };
        csImgEl.onerror = function() { csImgEl.classList.remove('is-switching'); };
        csImgEl.src = newSrc;
      }

      if (csChipsEl) {
        csChipsEl.innerHTML = d.chips.map(function(chip) {
          return '<span class="cs-chip">' + chip + '</span>';
        }).join('');
        var chipEls = csChipsEl.querySelectorAll('.cs-chip');
        chipEls.forEach(function(el, i) {
          setTimeout(function() { el.classList.add('visible'); }, i * 60);
        });
      }
    }, 185);
  }

  /* wire up course cards */
  document.querySelectorAll('.course-card').forEach(function(card) {
    var h3 = card.querySelector('h3[id]');
    if (!h3) return;
    card.addEventListener('mouseenter', function() { populateSpotlight(h3.id); });
    card.addEventListener('focus', function() { populateSpotlight(h3.id); }, true);
  });

  /* initial population — C++ card */
  populateSpotlight('course-cpp-title');
  /* stagger initial chips after page entrance */
  setTimeout(function() {
    if (!csChipsEl) return;
    csChipsEl.querySelectorAll('.cs-chip').forEach(function(el, i) {
      setTimeout(function() { el.classList.add('visible'); }, 900 + i * 60);
    });
  }, 100);
}());

/* ============================================================
   MOTION JS — Cinematic Pipeline Scroll Controller
   ============================================================ */
(function() {
  var section = document.getElementById('cinematic-pipeline');
  if (!section) return;

  var fillEl      = document.getElementById('cine-progress-fill');
  var nodeEls     = document.querySelectorAll('.cine-node');
  var svgLine     = document.getElementById('cine-svg-line');
  var stageCode   = document.getElementById('cine-stage-code');
  var stageCaption= document.getElementById('cine-stage-caption');
  var groupEls    = [0,1,2,3,4].map(function(i){ return document.getElementById('cine-g-'+i); });

  var TOTAL_LINE_LENGTH = 640; /* matches stroke-dasharray in HTML */

  var stageMeta = [
    { code: '01 // SPARK \u0026 LOGIC',      caption: 'Raw ideas enter structured problem solving' },
    { code: '02 // CODE \u0026 SYNTAX',       caption: 'Concepts become working programs and scripts' },
    { code: '03 // DESIGN \u0026 STRUCTURE',  caption: 'Systems designed for clarity and precision' },
    { code: '04 // ENGINEERING TOOLS',       caption: 'Technical deliverables drafted with CAD workflows' },
    { code: '05 // REAL PROJECT OUTPUT',     caption: 'Portfolio-ready work you can show and demonstrate' }
  ];

  var activeStep = -1;
  var rafPending = false;

  function update() {
    var rect = section.getBoundingClientRect();
    var scrollable = section.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    var progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    if (fillEl) fillEl.style.width = (progress * 100).toFixed(1) + '%';

    var step = Math.min(4, Math.floor(progress * 5));
    if (step !== activeStep) {
      activeStep = step;

      nodeEls.forEach(function(n, i) {
        n.classList.toggle('active', i <= step);
      });

      if (svgLine) {
        var offset = (TOTAL_LINE_LENGTH - (step / 4) * TOTAL_LINE_LENGTH).toFixed(0);
        svgLine.setAttribute('stroke-dashoffset', offset);
      }

      groupEls.forEach(function(g, i) {
        if (g) g.classList.toggle('active', i <= step);
      });

      var meta = stageMeta[step];
      if (meta) {
        if (stageCode)    stageCode.innerHTML  = meta.code;
        if (stageCaption) stageCaption.textContent = meta.caption;
      }
    }
  }

  window.addEventListener('scroll', function() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function() { update(); rafPending = false; });
  }, { passive: true });

  update(); /* run once on load */
}());

/* ============================================================
   MOTION JS — Brand Statement Reveal (scroll)
   ============================================================ */
(function() {
  if (prefersReducedMotion) return;

  /* add stagger custom props to brand statement items */
  var bsItems = document.querySelectorAll('.bs-item');
  bsItems.forEach(function(el, i) {
    el.style.setProperty('--stagger', (i * 0.08) + 's');
  });
  /* update bs-item transition to use stagger */
  bsItems.forEach(function(el) {
    el.style.transition = 'clip-path 0.65s cubic-bezier(0.22,1,0.36,1) var(--stagger, 0s), border-color 0.2s, transform 0.15s';
  });
}());
