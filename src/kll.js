(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const navLinksContainer = document.getElementById('nav-links');
  const navLinks = document.querySelectorAll('.nav-link');
  const projectsGrid = document.getElementById('projects-grid');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const articlesList = document.getElementById('articles-list');
  const modalBackdrop = document.getElementById('article-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalMeta = document.getElementById('modal-meta');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const currentYearSpan = document.getElementById('current-year');
  const langButtons = document.querySelectorAll('.lang-btn');
  const smokeCanvas = document.getElementById('smoke-canvas');

  const data = window.SITE_DATA || { i18n: {}, projects: [], articles: [] };
  let currentLang = localStorage.getItem('gk_lang') || 'pt';
  let currentFilter = 'all';

  let scrollProgress = 0;
  let lastScrollY = window.scrollY;
  let scrollBoost = 0;

  function lerpChannel(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function updateDynamicColors(progress) {
    const rootStyle = document.documentElement.style;
    const colorPhase = Math.max(0, (progress - 0.08) / 0.92);
    const r = lerpChannel(133, 15, colorPhase);
    const g = lerpChannel(206, 240, colorPhase);
    const b = lerpChannel(209, 91, colorPhase);

    // Inversão dinâmica da logo kLL no scroll: k (Aqua -> Verde) e LL (Verde -> Aqua)
    const invR = lerpChannel(15, 133, colorPhase);
    const invG = lerpChannel(240, 206, colorPhase);
    const invB = lerpChannel(91, 209, colorPhase);

    rootStyle.setProperty('--accent-terminal', `rgb(${r}, ${g}, ${b})`);
    rootStyle.setProperty('--logo-k', `rgb(${r}, ${g}, ${b})`);
    rootStyle.setProperty('--logo-ll', `rgb(${invR}, ${invG}, ${invB})`);
    rootStyle.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, 0.32)`);
    rootStyle.setProperty('--accent-glow-strong', `rgba(${r}, ${g}, ${b}, 0.52)`);
    rootStyle.setProperty('--accent-subtle', `rgba(${r}, ${g}, ${b}, 0.22)`);
    rootStyle.setProperty('--border-subtle', `rgba(${r}, ${g}, ${b}, 0.28)`);
    rootStyle.setProperty('--border-blue', `rgba(${r}, ${g}, ${b}, 0.45)`);
    rootStyle.setProperty('--border-blue-strong', `rgba(${r}, ${g}, ${b}, 0.8)`);

    const docHeight = Math.max(1, document.documentElement.scrollHeight);
    const allButtons = document.querySelectorAll('.btn, .filter-btn, .copy-btn');
    allButtons.forEach((btn) => {
      const rect = btn.getBoundingClientRect();
      const absTop = rect.top + window.scrollY;
      const posRatio = Math.min(1, Math.max(0, absTop / docHeight));
      const tBtn = Math.min(1, Math.max(0, progress * 0.7 + posRatio * 0.3));

      const br = lerpChannel(133, 15, tBtn);
      const bg = lerpChannel(206, 240, tBtn);
      const bb = lerpChannel(209, 91, tBtn);

      btn.style.setProperty('--btn-accent', `rgb(${br}, ${bg}, ${bb})`);
      btn.style.setProperty('--btn-glow', `rgba(${br}, ${bg}, ${bb}, 0.3)`);
      btn.style.setProperty('--btn-glow-strong', `rgba(${br}, ${bg}, ${bb}, 0.5)`);
      btn.style.setProperty('--btn-subtle', `rgba(${br}, ${bg}, ${bb}, 0.22)`);
      btn.style.setProperty('--btn-border', `rgba(${br}, ${bg}, ${bb}, 0.5)`);
    });
  }

  function handleScroll() {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = Math.min(1, Math.max(0, y / maxScroll));

    const deltaY = y - lastScrollY;
    lastScrollY = y;
    scrollBoost = Math.max(-6, Math.min(8, deltaY * 0.12));

    updateDynamicColors(scrollProgress);

    if (y > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    const sections = document.querySelectorAll('section[id]');
    const scrollPos = y + 160;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (smokeCanvas && smokeCanvas.getContext) {
    const ctx = smokeCanvas.getContext('2d');
    let width = (smokeCanvas.width = window.innerWidth);
    let height = (smokeCanvas.height = window.innerHeight);

    window.addEventListener(
      'resize',
      () => {
        width = smokeCanvas.width = window.innerWidth;
        height = smokeCanvas.height = window.innerHeight;
      },
      { passive: true }
    );

    // Gerador procedural de plumas orgânicas de fumaça com filamentos e contraste real
    function createSmokeSprite(r, g, b, seedOffset) {
      const size = 320;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      const cx = size / 2;
      const cy = size / 2;

      let s = 2049 + seedOffset * 131;
      function rand() {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      }

      // 16 filamentos alongados e bem visíveis de fumaça
      for (let i = 0; i < 16; i++) {
        const ang = rand() * Math.PI * 2;
        const dist = rand() * size * 0.22;
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist * 0.9;
        const rad = size * (0.11 + rand() * 0.15);
        const sx = 1.0 + rand() * 1.15;
        const sy = 0.42 + rand() * 0.48;
        const rot = rand() * Math.PI;
        const op = 0.15 + rand() * 0.12;

        octx.save();
        octx.translate(px, py);
        octx.rotate(rot);
        octx.scale(sx, sy);

        const grad = octx.createRadialGradient(0, 0, rad * 0.05, 0, 0, rad);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${op})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${op * 0.52})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        octx.fillStyle = grad;
        octx.beginPath();
        octx.arc(0, 0, rad, 0, Math.PI * 2);
        octx.fill();
        octx.restore();
      }

      // Recortes internos suaves para manter textura de dobras sem apagar a cor
      octx.globalCompositeOperation = 'destination-out';
      for (let j = 0; j < 7; j++) {
        const ang = rand() * Math.PI * 2;
        const dist = size * (0.08 + rand() * 0.22);
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;
        const rad = size * (0.07 + rand() * 0.1);
        const cut = octx.createRadialGradient(px, py, 0, px, py, rad);
        cut.addColorStop(0, 'rgba(0, 0, 0, 0.36)');
        cut.addColorStop(1, 'rgba(0, 0, 0, 0)');
        octx.fillStyle = cut;
        octx.beginPath();
        octx.arc(px, py, rad, 0, Math.PI * 2);
        octx.fill();
      }

      return off;
    }

    // Tons puros e luminosos de Aqua Splash (#85CED1) destacando sobre o fundo escuro (#0E2E31)
    const aquaSprites = [
      createSmokeSprite(133, 206, 209, 1),
      createSmokeSprite(168, 228, 230, 2),
      createSmokeSprite(110, 194, 198, 3),
    ];

    // Tons puros em Verde Terminal (#0FF05B)
    const greenSprites = [
      createSmokeSprite(15, 240, 91, 1),
      createSmokeSprite(15, 240, 91, 2),
      createSmokeSprite(15, 240, 91, 3),
    ];

    // Profundidade escura do topo (#0E2E31) combinando com a pegada dark do Verde Terminal embaixo
    const darkAquaSprites = [
      createSmokeSprite(7, 26, 28, 4),
      createSmokeSprite(5, 20, 22, 5),
    ];

    const darkGreenSprites = [
      createSmokeSprite(4, 22, 10, 4),
      createSmokeSprite(3, 16, 8, 5),
    ];

    const PUFF_COUNT = 26;
    const puffs = [];

    function createPuff(index) {
      const size = 300 + Math.random() * 290;
      const isDark = index % 5 === 0;
      return {
        x: Math.random() * (width + 160) - 80,
        y: (index / PUFF_COUNT) * (height + size * 1.2) - size * 0.4,
        size,
        vy: 0.42 + Math.random() * 0.36,
        vxPush: 0,
        vyPush: 0,
        swayAmp: 0.32 + Math.random() * 0.35,
        swayFreq: 0.0045 + Math.random() * 0.004,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.005,
        alpha: isDark ? 0.52 + Math.random() * 0.18 : 0.72 + Math.random() * 0.25,
        toneShift: (Math.random() - 0.5) * 0.14,
        spriteIdx: index % aquaSprites.length,
        darkIdx: index % darkAquaSprites.length,
        isDark,
      };
    }

    for (let i = 0; i < PUFF_COUNT; i++) {
      puffs.push(createPuff(i));
    }

    // Interação de hover e clique das caixas/botões com o fundo de fumaça
    const INTERACTIVE_SEL =
      '.brand, .hero-title, .btn, .nav-link, .lang-btn, .filter-btn, .copy-btn, .social-card, .terminal-card, .timeline-item, .skills-card, .project-card, .article-card, .contact-box, .contact-email-box, .tag, .section-eyebrow, .status-badge, .mobile-menu-btn, .modal-close';

    const bgPointer = {
      x: width * 0.5,
      y: height * 0.5,
      targetStrength: 0,
      strength: 0,
      overBox: false,
    };
    const bgRipples = [];

    document.addEventListener(
      'pointermove',
      (e) => {
        bgPointer.x = e.clientX;
        bgPointer.y = e.clientY;
        const targetEl = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SEL) : null;
        bgPointer.overBox = Boolean(targetEl);
        bgPointer.targetStrength = targetEl ? 1 : 0.28;

        if (targetEl) {
          const rect = targetEl.getBoundingClientRect();
          targetEl.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          targetEl.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      bgPointer.targetStrength = 0;
      bgPointer.overBox = false;
    });

    document.addEventListener(
      'pointerdown',
      (e) => {
        const targetEl = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SEL) : null;
        const isBox = Boolean(targetEl);

        bgPointer.x = e.clientX;
        bgPointer.y = e.clientY;
        bgPointer.strength = Math.max(bgPointer.strength, isBox ? 1.35 : 0.75);

        bgRipples.push({
          x: e.clientX,
          y: e.clientY,
          radius: 16,
          maxRadius: isBox ? 380 : 240,
          speed: isBox ? 7.5 : 5.5,
          alpha: isBox ? 0.65 : 0.36,
          force: isBox ? 4.8 : 2.2,
        });

        if (targetEl) {
          const rect = targetEl.getBoundingClientRect();
          targetEl.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          targetEl.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
          targetEl.classList.add('is-clicked');
          setTimeout(() => targetEl.classList.remove('is-clicked'), 240);
        }
      },
      { passive: true }
    );

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    let tick = 0;
    function renderSmoke() {
      tick += 1;
      scrollBoost *= 0.92;
      bgPointer.strength += (bgPointer.targetStrength - bgPointer.strength) * 0.08;

      // Fundo base escuro Aqua (#0E2E31) no topo -> Verde Terminal escuro (#031C0B) no final
      const colorPhase = Math.max(0, (scrollProgress - 0.08) / 0.92);
      const bgR = Math.round(lerp(14, 3, colorPhase));
      const bgG = Math.round(lerp(46, 28, colorPhase));
      const bgB = Math.round(lerp(49, 11, colorPhase));
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
      ctx.fillRect(0, 0, width, height);

      // Brilho central puro em Aqua Splash (#85CED1) no topo -> Verde Terminal (#0FF05B) embaixo
      const ambR = Math.round(lerp(133, 15, colorPhase));
      const ambG = Math.round(lerp(206, 240, colorPhase));
      const ambB = Math.round(lerp(209, 91, colorPhase));
      const topPresence = lerp(0.52, 0.26, colorPhase);
      const ambGrad = ctx.createRadialGradient(width * 0.5, height * 0.35, 30, width * 0.5, height * 0.45, Math.max(width, height) * 0.82);
      ambGrad.addColorStop(0, `rgba(${ambR}, ${ambG}, ${ambB}, ${topPresence})`);
      ambGrad.addColorStop(0.55, `rgba(${ambR}, ${ambG}, ${ambB}, ${topPresence * 0.42})`);
      ambGrad.addColorStop(1, `rgba(${ambR}, ${ambG}, ${ambB}, 0.04)`);
      ctx.fillStyle = ambGrad;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];

        // Desvio suave da fumaça ao passar o mouse sobre caixas/botões
        if (bgPointer.strength > 0.05) {
          const dx = p.x - bgPointer.x;
          const dy = p.y - bgPointer.y;
          const distSq = dx * dx + dy * dy;
          const interactDist = bgPointer.overBox ? 280 : 190;
          if (distSq > 4 && distSq < interactDist * interactDist) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / interactDist) * 0.55 * bgPointer.strength;
            p.vxPush += (dx / dist) * push;
            p.vyPush += (dy / dist) * push;
          }
        }

        // Sopro da fumaça causado pelas ondas de clique
        for (let rIdx = 0; rIdx < bgRipples.length; rIdx++) {
          const rp = bgRipples[rIdx];
          const dx = p.x - rp.x;
          const dy = p.y - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const band = Math.abs(dist - rp.radius);
          if (band < 110) {
            const impulse = (1 - band / 110) * rp.force * rp.alpha * 0.45;
            p.vxPush += (dx / dist) * impulse;
            p.vyPush += (dy / dist) * impulse;
          }
        }

        p.vxPush *= 0.92;
        p.vyPush *= 0.92;

        p.y -= p.vy + scrollBoost * 0.2 - p.vyPush;
        p.x += Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp + p.vxPush;
        p.angle += p.rotSpeed;

        const half = p.size * 0.6;
        if (p.y < -half) {
          p.y = height + half;
          p.x = Math.random() * (width + 140) - 70;
        } else if (p.y > height + half * 1.2) {
          p.y = -half;
          p.x = Math.random() * (width + 140) - 70;
        }

        const breath = 1 + Math.sin(tick * 0.005 + p.phase) * 0.1;
        const drawSize = p.size * breath;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.isDark) {
          ctx.globalCompositeOperation = 'source-over';
          if (1 - colorPhase > 0.01) {
            ctx.globalAlpha = p.alpha * (1 - colorPhase);
            ctx.drawImage(darkAquaSprites[p.darkIdx], -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          }
          if (colorPhase > 0.01) {
            ctx.globalAlpha = p.alpha * colorPhase;
            ctx.drawImage(darkGreenSprites[p.darkIdx], -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          }
        } else {
          // 100% puro Aqua Splash (#85CED1) no topo sem vazar verde antes de rolar
          const t = colorPhase === 0 ? 0 : Math.min(1, Math.max(0, colorPhase + p.toneShift));
          ctx.globalCompositeOperation = 'source-over';

          if (1 - t > 0.01) {
            ctx.globalAlpha = p.alpha * (1 - t);
            ctx.drawImage(aquaSprites[p.spriteIdx], -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          }
          if (t > 0.01) {
            ctx.globalAlpha = p.alpha * t;
            ctx.drawImage(greenSprites[p.spriteIdx], -drawSize / 2, -drawSize / 2, drawSize, drawSize);
          }
        }

        ctx.restore();
      }

      // Brilho de fundo reagindo diretamente atrás da caixa/botão sob o mouse
      if (bgPointer.strength > 0.02) {
        const glowRadius = bgPointer.overBox ? 270 : 180;
        const glowAlpha = Math.min(0.45, bgPointer.strength * (bgPointer.overBox ? 0.34 : 0.14));
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 1;
        const spot = ctx.createRadialGradient(bgPointer.x, bgPointer.y, 10, bgPointer.x, bgPointer.y, glowRadius);
        spot.addColorStop(0, `rgba(${ambR}, ${ambG}, ${ambB}, ${glowAlpha})`);
        spot.addColorStop(0.5, `rgba(${ambR}, ${ambG}, ${ambB}, ${glowAlpha * 0.38})`);
        spot.addColorStop(1, `rgba(${ambR}, ${ambG}, ${ambB}, 0)`);
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(bgPointer.x, bgPointer.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ondas luminosas no fundo ao clicar em caixas ou botões
      for (let rIdx = bgRipples.length - 1; rIdx >= 0; rIdx--) {
        const rp = bgRipples[rIdx];
        rp.radius += rp.speed;
        rp.alpha *= 0.945;

        if (rp.alpha < 0.015 || rp.radius > rp.maxRadius) {
          bgRipples.splice(rIdx, 1);
          continue;
        }

        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 1;
        const innerR = Math.max(1, rp.radius * 0.55);
        const rGrad = ctx.createRadialGradient(rp.x, rp.y, innerR, rp.x, rp.y, rp.radius);
        rGrad.addColorStop(0, `rgba(${ambR}, ${ambG}, ${ambB}, 0)`);
        rGrad.addColorStop(0.72, `rgba(${ambR}, ${ambG}, ${ambB}, ${rp.alpha * 0.55})`);
        rGrad.addColorStop(1, `rgba(${ambR}, ${ambG}, ${ambB}, 0)`);
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(renderSmoke);
    }

    requestAnimationFrame(renderSmoke);
  }

  if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navLinksContainer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinksContainer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function renderProjects(filterCategory = 'all') {
    if (!projectsGrid) return;

    const filtered =
      filterCategory === 'all'
        ? data.projects
        : data.projects.filter((p) => p.category === filterCategory);

    projectsGrid.innerHTML = filtered
      .map((project) => {
        const catLabel = project.categoryLabel[currentLang] || project.categoryLabel.pt;
        const title = project.title[currentLang] || project.title.pt;
        const desc = project.description[currentLang] || project.description.pt;

        return `
      <article class="project-card" data-category="${project.category}">
        <div>
          <div class="project-top">
            <div class="project-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
            </div>
            <div class="project-links">
              ${
                project.githubUrl
                  ? `<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="project-link-icon" aria-label="github: ${title}" title="github">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                      </svg>
                    </a>`
                  : ''
              }
              ${
                project.liveUrl
                  ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="project-link-icon" aria-label="demo: ${title}" title="demo">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                      </svg>
                    </a>`
                  : ''
              }
            </div>
          </div>
          <div class="project-category">${catLabel}</div>
          <h3 class="project-title">${title}</h3>
          <p class="project-desc">${desc}</p>
        </div>
        <ul class="project-stack" aria-label="stack">
          ${project.stack.map((tech) => `<li class="project-stack-item">${tech}</li>`).join('')}
        </ul>
      </article>
    `;
      })
      .join('');
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter') || 'all';
      renderProjects(currentFilter);
    });
  });

  function openArticleModal(articleId) {
    const article = data.articles.find((a) => a.id === articleId);
    if (!article || !modalBackdrop) return;

    const topic = article.topic[currentLang] || article.topic.pt;
    const date = article.date[currentLang] || article.date.pt;
    const readTime = article.readTime[currentLang] || article.readTime.pt;
    const title = article.title[currentLang] || article.title.pt;
    const content = article.content[currentLang] || article.content.pt;

    modalTitle.textContent = title;
    modalMeta.innerHTML = `<span class="article-topic">${topic}</span> <span>${date}</span> <span>•</span> <span>${readTime}</span>`;
    modalBody.innerHTML = content;

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeArticleModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderArticles() {
    if (!articlesList) return;
    const readMoreLabel =
      (data.i18n[currentLang] && data.i18n[currentLang].articles.readMore) || 'ler texto completo';

    articlesList.innerHTML = data.articles
      .map((article) => {
        const topic = article.topic[currentLang] || article.topic.pt;
        const date = article.date[currentLang] || article.date.pt;
        const readTime = article.readTime[currentLang] || article.readTime.pt;
        const title = article.title[currentLang] || article.title.pt;
        const summary = article.summary[currentLang] || article.summary.pt;

        return `
      <article class="article-card" tabindex="0" role="button" data-article-id="${article.id}" aria-label="${title}">
        <div>
          <div class="article-meta">
            <span class="article-topic">${topic}</span>
            <span>${date}</span>
            <span>•</span>
            <span>${readTime}</span>
          </div>
          <h3 class="article-title">${title}</h3>
          <p class="article-summary">${summary}</p>
        </div>
        <span class="article-readmore">
          ${readMoreLabel}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </span>
      </article>
    `;
      })
      .join('');

    articlesList.querySelectorAll('.article-card').forEach((card) => {
      const id = card.getAttribute('data-article-id');
      card.addEventListener('click', () => openArticleModal(id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openArticleModal(id);
        }
      });
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeArticleModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeArticleModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('open')) {
      closeArticleModal();
    }
  });

  function resolveKey(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function applyLanguage(lang) {
    currentLang = data.i18n[lang] ? lang : 'pt';
    localStorage.setItem('gk_lang', currentLang);
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'pt-BR';

    langButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === currentLang);
    });

    const dict = data.i18n[currentLang];
    if (dict) {
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const val = resolveKey(dict, key);
        if (val !== null) {
          el.innerHTML = val;
        }
      });
    }

    renderProjects(currentFilter);
    renderArticles();
    handleScroll();
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-lang');
      if (selected) applyLanguage(selected);
    });
  });

  applyLanguage(currentLang);

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'kalil@geovanikalil.site';
      const dict = data.i18n[currentLang] || data.i18n.pt;
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = (dict && dict.contact && dict.contact.copied) || 'copiado!';
        setTimeout(() => {
          copyEmailBtn.textContent = (dict && dict.contact && dict.contact.copy) || 'copiar';
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  if (currentYearSpan) {
    currentYearSpan.textContent = String(new Date().getFullYear());
  }
})();
