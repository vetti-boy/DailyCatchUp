(() => {
  const TIME_ZONE = 'Asia/Kolkata';

  function getTodayParts() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    return {
      year: parseInt(map.year, 10),
      month: parseInt(map.month, 10),
      day: parseInt(map.day, 10),
      iso: `${map.year}-${map.month}-${map.day}`,
    };
  }

  function getFestivalConfig(id, year, month) {
    const displayYear = id === 'newyear' ? (month === 12 ? year + 1 : year) : year;

    const configs = {
      christmas: {
        id: 'christmas',
        icon: '🎄',
        title: 'Merry Christmas!',
        message: 'Wishing the entire IP Team warmth, joy, and wonderful holidays! ✨',
        bg: 'radial-gradient(ellipse at top, #132a20 0%, #0b1614 48%, #090b10 100%)',
        accent: '#ef4444',
        accentHover: '#dc2626',
        accentGlow: 'rgba(239, 68, 68, 0.35)',
        accentSubtle: 'rgba(239, 68, 68, 0.14)',
        borderHover: 'rgba(239, 68, 68, 0.45)',
        bannerBorder: 'rgba(239, 68, 68, 0.4)',
        bannerBg: 'linear-gradient(135deg, rgba(185, 28, 28, 0.24), rgba(21, 128, 61, 0.24))',
      },
      newyear: {
        id: 'newyear',
        icon: '🎆',
        title: `Happy New Year ${displayYear}!`,
        message: 'Wishing the IP Team success, good health, and great milestones ahead! 🥂',
        bg: 'radial-gradient(ellipse at top, #1e1b3a 0%, #0f1021 50%, #08090f 100%)',
        accent: '#f59e0b',
        accentHover: '#d97706',
        accentGlow: 'rgba(245, 158, 11, 0.38)',
        accentSubtle: 'rgba(245, 158, 11, 0.14)',
        borderHover: 'rgba(245, 158, 11, 0.45)',
        bannerBorder: 'rgba(251, 191, 36, 0.45)',
        bannerBg: 'linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(99, 102, 241, 0.24))',
      },
    };

    return configs[id] || null;
  }

  function detectFestivalByDate(today) {
    const { month, day, year } = today;
    try {
      const params = new URLSearchParams(window.location.search);
      const forced = String(params.get('festival') || '').trim().toLowerCase();
      if (forced && forced !== 'none' && forced !== 'default') {
        const cfg = getFestivalConfig(forced, year, month);
        if (cfg) return { ...cfg, isPreview: true };
      }
      if (forced === 'none' || forced === 'default') return null;
    } catch {}

    if (month === 12 && day >= 24 && day <= 26) return getFestivalConfig('christmas', year, month);
    if ((month === 12 && day === 31) || (month === 1 && day <= 2)) return getFestivalConfig('newyear', year, month);
    return null;
  }

  function injectFestiveStyles() {
    if (document.getElementById('festive-styles')) return;
    const style = document.createElement('style');
    style.id = 'festive-styles';
    style.textContent = `
      #festive-overlay {
        position: fixed;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: -1;
      }
      #festive-fireworks-canvas {
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
      }
      .festive-snow {
        position: absolute;
        top: -16px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.88);
        box-shadow: 0 0 6px rgba(255, 255, 255, 0.55);
        animation: festiveSnowFall linear infinite;
      }
      .festive-snowball {
        position: absolute;
        top: -28px;
        border-radius: 50%;
        background: radial-gradient(circle at 32% 30%, #ffffff 0%, #e2e8f0 55%, #cbd5e1 100%);
        box-shadow: 0 0 12px rgba(255, 255, 255, 0.45), inset -2px -2px 5px rgba(100, 116, 139, 0.35);
        animation: festiveSnowballFall linear infinite;
      }
      @keyframes festiveSnowFall {
        0% { transform: translateY(-16px) translateX(0); opacity: 0; }
        10% { opacity: 0.9; }
        90% { opacity: 0.72; }
        100% { transform: translateY(105vh) translateX(30px); opacity: 0; }
      }
      @keyframes festiveSnowballFall {
        0% { transform: translateY(-30px) translateX(0) rotate(0deg); opacity: 0; }
        10% { opacity: 0.95; }
        50% { transform: translateY(50vh) translateX(-22px) rotate(180deg); opacity: 0.9; }
        92% { opacity: 0.7; }
        100% { transform: translateY(106vh) translateX(18px) rotate(360deg); opacity: 0; }
      }
      .festive-christmas-decor {
        position: fixed;
        bottom: 0;
        pointer-events: none;
        z-index: 0;
        filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.45));
      }
      .festive-tree {
        left: 16px;
        width: 120px;
        height: 155px;
      }
      .festive-snowman {
        right: 18px;
        width: 112px;
        height: 140px;
        transform-origin: bottom center;
        animation: snowmanSway 4.2s ease-in-out infinite;
      }
      @keyframes snowmanSway {
        0%, 100% { transform: rotate(-2deg); }
        50% { transform: rotate(2deg); }
      }
      .festive-light {
        animation: lightTwinkle 1.6s ease-in-out infinite alternate;
      }
      .festive-light.delay-1 { animation-delay: 0.4s; }
      .festive-light.delay-2 { animation-delay: 0.8s; }
      .festive-light.delay-3 { animation-delay: 1.2s; }
      @keyframes lightTwinkle {
        0% { opacity: 0.35; filter: brightness(0.8); }
        100% { opacity: 1; filter: brightness(1.5) drop-shadow(0 0 6px currentColor); }
      }
      .festive-star {
        transform-origin: 60px 18px;
        animation: starPulse 2s ease-in-out infinite;
      }
      @keyframes starPulse {
        0%, 100% { transform: scale(1); filter: drop-shadow(0 0 6px #fde047); }
        50% { transform: scale(1.12); filter: drop-shadow(0 0 14px #facc15); }
      }
      @media (max-width: 960px) {
        .festive-tree { width: 78px; height: 102px; left: 6px; opacity: 0.85; }
        .festive-snowman { width: 74px; height: 92px; right: 6px; opacity: 0.85; }
      }
      @media (max-width: 560px) {
        .festive-christmas-decor { display: none; }
      }
      .festive-wish-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        max-width: 810px;
        margin: 0 auto 16px;
        padding: 12px 16px;
        border-radius: 12px;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        animation: slideUpFade 0.45s ease;
      }
      .festive-wish-content {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 0.92rem;
        line-height: 1.45;
        color: var(--text);
      }
      .festive-wish-icon {
        font-size: 1.35rem;
        line-height: 1;
      }
      .festive-wish-title {
        font-weight: 700;
        color: var(--accent);
        margin-right: 4px;
      }
      .festive-wish-close {
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: var(--muted);
        border-radius: 8px;
        width: 28px;
        height: 28px;
        flex-shrink: 0;
        cursor: pointer;
        font-size: 1rem;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: color 0.15s, border-color 0.15s, background 0.15s;
      }
      .festive-wish-close:hover {
        color: var(--text);
        border-color: rgba(255, 255, 255, 0.35);
        background: rgba(255, 255, 255, 0.08);
      }
      @media (prefers-reduced-motion: reduce) {
        .festive-snow, .festive-snowball, #festive-fireworks-canvas { display: none; }
        .festive-snowman, .festive-light, .festive-star { animation: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function applyTheme(cfg) {
    const root = document.documentElement;
    root.style.setProperty('--accent', cfg.accent);
    root.style.setProperty('--accent-hover', cfg.accentHover);
    root.style.setProperty('--accent-glow', cfg.accentGlow);
    root.style.setProperty('--accent-subtle', cfg.accentSubtle);
    root.style.setProperty('--border-hover', cfg.borderHover);
    const spaceBg = document.getElementById('space-background');
    if (spaceBg && cfg.bg) {
      spaceBg.style.background = cfg.bg;
    }
  }

  function renderChristmasScene() {
    if (!document.getElementById('festive-overlay')) {
      const overlay = document.createElement('div');
      overlay.id = 'festive-overlay';

      // Falling snowflakes
      for (let i = 0; i < 30; i++) {
        const dot = document.createElement('span');
        dot.className = 'festive-snow';
        const size = 2 + Math.random() * 4;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.animationDuration = `${7 + Math.random() * 9}s`;
        dot.style.animationDelay = `${-Math.random() * 14}s`;
        overlay.appendChild(dot);
      }

      // Larger drifting snowballs
      for (let i = 0; i < 8; i++) {
        const ball = document.createElement('span');
        ball.className = 'festive-snowball';
        const size = 10 + Math.random() * 9;
        ball.style.width = `${size}px`;
        ball.style.height = `${size}px`;
        ball.style.left = `${Math.random() * 96}%`;
        ball.style.animationDuration = `${11 + Math.random() * 10}s`;
        ball.style.animationDelay = `${-Math.random() * 16}s`;
        overlay.appendChild(ball);
      }

      document.body.appendChild(overlay);
    }

    // Christmas Tree (bottom-left)
    if (!document.getElementById('festive-tree')) {
      const tree = document.createElement('div');
      tree.id = 'festive-tree';
      tree.className = 'festive-christmas-decor festive-tree';
      tree.innerHTML = `
        <svg viewBox="0 0 120 155" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <!-- Snow base -->
          <ellipse cx="60" cy="148" rx="48" ry="7" fill="#e2e8f0" opacity="0.85"/>
          <!-- Trunk -->
          <rect x="52" y="126" width="16" height="22" rx="3" fill="#7c4a21"/>
          <!-- Tree layers -->
          <polygon points="60,64 14,128 106,128" fill="#15803d"/>
          <polygon points="60,42 22,96 98,96" fill="#16a34a"/>
          <polygon points="60,22 30,66 90,66" fill="#22c55e"/>
          <!-- Snow tips -->
          <path d="M46,45 Q60,52 74,45 L60,22 Z" fill="#f8fafc" opacity="0.22"/>
          <path d="M36,78 Q60,86 84,78 L98,96 L22,96 Z" fill="#0f5132" opacity="0.25"/>
          <!-- Garland -->
          <path d="M38,54 Q60,64 82,54" stroke="#fde047" stroke-width="2" fill="none" opacity="0.85"/>
          <path d="M29,84 Q60,96 91,84" stroke="#fde047" stroke-width="2.2" fill="none" opacity="0.85"/>
          <path d="M22,114 Q60,127 98,114" stroke="#fde047" stroke-width="2.4" fill="none" opacity="0.85"/>
          <!-- Twinkling ornaments / lights -->
          <circle class="festive-light" cx="46" cy="57" r="4" fill="#ef4444" color="#ef4444"/>
          <circle class="festive-light delay-1" cx="72" cy="55" r="3.8" fill="#38bdf8" color="#38bdf8"/>
          <circle class="festive-light delay-2" cx="40" cy="88" r="4.2" fill="#facc15" color="#facc15"/>
          <circle class="festive-light delay-3" cx="60" cy="82" r="4" fill="#ef4444" color="#ef4444"/>
          <circle class="festive-light" cx="80" cy="87" r="4.2" fill="#ec4899" color="#ec4899"/>
          <circle class="festive-light delay-1" cx="34" cy="118" r="4.5" fill="#38bdf8" color="#38bdf8"/>
          <circle class="festive-light delay-2" cx="56" cy="112" r="4.5" fill="#facc15" color="#facc15"/>
          <circle class="festive-light delay-3" cx="74" cy="120" r="4.3" fill="#ef4444" color="#ef4444"/>
          <circle class="festive-light" cx="88" cy="115" r="3.8" fill="#a855f7" color="#a855f7"/>
          <!-- Star on top -->
          <polygon class="festive-star" points="60,4 64,14 75,14 66,20 69,30 60,24 51,30 54,20 45,14 56,14" fill="#fde047"/>
        </svg>`;
      document.body.appendChild(tree);
    }

    // Snowman (bottom-right)
    if (!document.getElementById('festive-snowman')) {
      const snowman = document.createElement('div');
      snowman.id = 'festive-snowman';
      snowman.className = 'festive-christmas-decor festive-snowman';
      snowman.innerHTML = `
        <svg viewBox="0 0 112 140" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <!-- Snow base -->
          <ellipse cx="56" cy="133" rx="44" ry="7" fill="#e2e8f0" opacity="0.88"/>
          <!-- Arms (twigs) -->
          <path d="M30,82 L10,68 M18,74 L14,62" stroke="#7c4a21" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M82,82 L102,68 M94,74 L98,62" stroke="#7c4a21" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Lower body -->
          <circle cx="56" cy="106" r="26" fill="url(#snowGrad)"/>
          <!-- Middle body -->
          <circle cx="56" cy="74" r="20" fill="url(#snowGrad)"/>
          <!-- Scarf -->
          <rect x="38" y="55" width="36" height="8" rx="4" fill="#ef4444"/>
          <rect x="60" y="58" width="9" height="22" rx="4" fill="#dc2626"/>
          <rect x="60" y="75" width="9" height="4" rx="1" fill="#fde047"/>
          <!-- Head -->
          <circle cx="56" cy="44" r="15" fill="url(#snowGrad)"/>
          <!-- Eyes -->
          <circle cx="51" cy="41" r="2.2" fill="#0f172a"/>
          <circle cx="61" cy="41" r="2.2" fill="#0f172a"/>
          <!-- Carrot nose -->
          <polygon points="56,44 71,47 56,49" fill="#f97316"/>
          <!-- Smile -->
          <circle cx="50" cy="50" r="1.2" fill="#0f172a"/>
          <circle cx="54" cy="52" r="1.2" fill="#0f172a"/>
          <circle cx="58" cy="52" r="1.2" fill="#0f172a"/>
          <circle cx="62" cy="50" r="1.2" fill="#0f172a"/>
          <!-- Buttons -->
          <circle cx="56" cy="71" r="2.4" fill="#1e293b"/>
          <circle cx="56" cy="80" r="2.4" fill="#1e293b"/>
          <circle cx="56" cy="98" r="2.6" fill="#1e293b"/>
          <!-- Top hat -->
          <rect x="37" y="29" width="38" height="5" rx="2.5" fill="#1e293b"/>
          <rect x="43" y="10" width="26" height="20" rx="3" fill="#0f172a"/>
          <rect x="43" y="24" width="26" height="4" fill="#ef4444"/>
          <defs>
            <radialGradient id="snowGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="70%" stop-color="#e2e8f0"/>
              <stop offset="100%" stop-color="#cbd5e1"/>
            </radialGradient>
          </defs>
        </svg>`;
      document.body.appendChild(snowman);
    }
  }

  function renderNewYearFireworks() {
    if (document.getElementById('festive-fireworks-canvas')) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'festive-fireworks-canvas';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['#fbbf24', '#fde047', '#f97316', '#f43f5e', '#38bdf8', '#a855f7', '#34d399', '#ffffff'];
    const rockets = [];
    const particles = [];

    function launchRocket() {
      rockets.push({
        x: width * (0.1 + Math.random() * 0.8),
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(7 + Math.random() * 4.2),
        targetY: height * (0.12 + Math.random() * 0.36),
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      });
    }

    function explode(x, y, baseColor) {
      const count = 42 + Math.floor(Math.random() * 24);
      const useMix = Math.random() > 0.45;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 4.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.016,
          size: 1.8 + Math.random() * 2.2,
          color: useMix ? palette[Math.floor(Math.random() * palette.length)] : baseColor,
        });
      }
    }

    // Immediate opening burst so the effect is visible right away
    launchRocket();
    setTimeout(launchRocket, 350);
    setTimeout(launchRocket, 800);

    let lastLaunch = performance.now();
    function tick(now) {
      ctx.clearRect(0, 0, width, height);

      if (now - lastLaunch > 950 + Math.random() * 900) {
        launchRocket();
        if (Math.random() > 0.65) launchRocket();
        lastLaunch = now;
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.04;

        ctx.beginPath();
        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          if (t === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.95;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.5) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.982;
        p.vy = p.vy * 0.982 + 0.055;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function renderWishBanner(cfg, todayIso) {
    const dismissKey = `festive_dismissed_${cfg.id}_${todayIso}`;
    if (!cfg.isPreview) {
      try {
        if (sessionStorage.getItem(dismissKey) === '1') return;
      } catch {}
    }

    if (document.getElementById('festive-wish-banner')) return;
    const tabs = document.querySelector('.tabs');
    if (!tabs) return;

    const banner = document.createElement('div');
    banner.id = 'festive-wish-banner';
    banner.className = 'festive-wish-banner';
    banner.style.background = cfg.bannerBg;
    banner.style.border = `1px solid ${cfg.bannerBorder}`;

    const content = document.createElement('div');
    content.className = 'festive-wish-content';

    const icon = document.createElement('span');
    icon.className = 'festive-wish-icon';
    icon.textContent = cfg.icon;

    const text = document.createElement('div');
    const title = document.createElement('span');
    title.className = 'festive-wish-title';
    title.textContent = cfg.title;
    const msg = document.createElement('span');
    msg.textContent = cfg.message;
    text.append(title, msg);

    content.append(icon, text);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'festive-wish-close';
    closeBtn.title = 'Dismiss wish';
    closeBtn.setAttribute('aria-label', 'Dismiss wish');
    closeBtn.textContent = '×';
    closeBtn.onclick = () => {
      banner.remove();
      try { sessionStorage.setItem(dismissKey, '1'); } catch {}
    };

    banner.append(content, closeBtn);
    tabs.parentNode.insertBefore(banner, tabs);
  }

  function initFestiveUI() {
    const today = getTodayParts();
    const cfg = detectFestivalByDate(today);
    if (!cfg) return;

    injectFestiveStyles();
    applyTheme(cfg);
    renderWishBanner(cfg, today.iso);

    if (cfg.id === 'christmas') {
      renderChristmasScene();
    } else if (cfg.id === 'newyear') {
      renderNewYearFireworks();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFestiveUI);
  } else {
    initFestiveUI();
  }
})();
