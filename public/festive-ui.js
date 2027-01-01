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
        message: 'Wishing the entire IP Team warmth, joy, and cheer! ✨',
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

    if (month === 12 && day >= 24 && day <= 30) return getFestivalConfig('christmas', year, month);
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
      .festive-wish-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .festive-toggle-btn {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(251, 191, 36, 0.35);
        color: var(--text);
        border-radius: 8px;
        padding: 4px 10px;
        height: 28px;
        cursor: pointer;
        font-size: 0.78rem;
        font-weight: 600;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: color 0.15s, border-color 0.15s, background 0.15s;
      }
      .festive-toggle-btn:hover {
        border-color: rgba(251, 191, 36, 0.65);
        background: rgba(251, 191, 36, 0.14);
      }
      .festive-toggle-btn.is-off {
        border-color: rgba(255, 255, 255, 0.16);
        color: var(--muted);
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

  const FIREWORKS_PREF_KEY = 'newyear_fireworks_enabled';
  let activeFireworksController = null;

  function isFireworksEnabled() {
    try {
      const saved = localStorage.getItem(FIREWORKS_PREF_KEY);
      if (saved === '0' || saved === 'false') return false;
      if (saved === '1' || saved === 'true') return true;
    } catch {}
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  }

  function setFireworksEnabled(enabled) {
    try {
      localStorage.setItem(FIREWORKS_PREF_KEY, enabled ? '1' : '0');
    } catch {}
  }

  function stopNewYearFireworks() {
    if (activeFireworksController) {
      activeFireworksController.stop();
      activeFireworksController = null;
    }
    const existing = document.getElementById('festive-fireworks-canvas');
    if (existing) existing.remove();
  }

  function renderNewYearFireworks() {
    stopNewYearFireworks();
    if (!isFireworksEnabled()) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'festive-fireworks-canvas';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stopped = false;
    let rafId = 0;
    const timeouts = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palettes = [
      { core: '#fffbe6', main: '#ffd166', tail: '#f59e0b', glow: 'rgba(255, 200, 80, 0.32)' }, // Classic Golden Willow
      { core: '#fff7ed', main: '#fcd34d', tail: '#ea580c', glow: 'rgba(251, 146, 60, 0.28)' }, // Warm Champagne Amber
      { core: '#f0f9ff', main: '#fde68a', tail: '#38bdf8', glow: 'rgba(56, 189, 248, 0.26)' }, // Gold & Ice Blue
      { core: '#fff1f2', main: '#fda4af', tail: '#f43f5e', glow: 'rgba(244, 63, 94, 0.26)' },  // Rose Gold
      { core: '#faf5ff', main: '#f5d0fe', tail: '#a855f7', glow: 'rgba(168, 85, 247, 0.25)' }, // Amethyst Spark
    ];

    const rockets = [];
    const particles = [];
    const sparks = [];
    const flashes = [];

    function launchRocket(forcedX) {
      if (stopped || document.hidden) return;
      const pal = Math.random() < 0.58
        ? palettes[Math.floor(Math.random() * 2)] // Favor lush golden willows like classic New Year fireworks
        : palettes[Math.floor(Math.random() * palettes.length)];
      const types = ['willow', 'willow', 'chrysanthemum', 'crown', 'dual'];
      const type = types[Math.floor(Math.random() * types.length)];

      // Distribute across full sky, with extra presence along upper sky and left/right sides
      let x = forcedX;
      if (x == null) {
        const lane = Math.random();
        if (lane < 0.38) x = width * (0.08 + Math.random() * 0.24);
        else if (lane < 0.76) x = width * (0.68 + Math.random() * 0.24);
        else x = width * (0.32 + Math.random() * 0.36);
      }

      const targetY = height * (0.12 + Math.random() * 0.28);
      const speed = 9 + Math.random() * 3.8;
      rockets.push({
        x,
        y: height + 16,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -speed,
        targetY,
        pal,
        type,
        trail: [],
      });
    }

    function createParticle(x, y, angle, speed, color, coreColor, opts = {}) {
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: opts.decay ?? (0.0065 + Math.random() * 0.0065),
        drag: opts.drag ?? 0.968,
        gravity: opts.gravity ?? 0.085,
        size: opts.size ?? (2.1 + Math.random() * 1.5),
        color,
        coreColor,
        twinkle: opts.twinkle ?? false,
        flickerPhase: Math.random() * Math.PI * 2,
        trail: [],
        maxTrail: opts.maxTrail ?? 16,
        emitSparks: opts.emitSparks ?? true,
      };
    }

    function explode(x, y, pal, type) {
      const scale = Math.max(0.75, Math.min(1.25, Math.min(width, height) / 760));

      // Sky bloom flash right behind the burst
      flashes.push({
        x,
        y,
        radius: 170 * scale,
        alpha: 0.95,
        decay: 0.032,
        color: pal.glow,
      });

      if (type === 'willow') {
        const count = Math.floor(72 + Math.random() * 24);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
          const speed = (4.2 + Math.random() * 5.8) * scale;
          particles.push(
            createParticle(x, y, angle, speed, pal.main, pal.core, {
              gravity: 0.115,
              drag: 0.962,
              decay: 0.0048 + Math.random() * 0.0038,
              size: 2.2 + Math.random() * 1.4,
              maxTrail: 22,
              twinkle: i % 3 === 0,
              emitSparks: true,
            })
          );
        }
      } else if (type === 'crown') {
        // Outer golden brocade crown
        const outer = 68;
        for (let i = 0; i < outer; i++) {
          const angle = (Math.PI * 2 * i) / outer + (Math.random() - 0.5) * 0.06;
          const speed = (7.2 + Math.random() * 3.4) * scale;
          particles.push(
            createParticle(x, y, angle, speed, '#ffd166', '#fffbe6', {
              gravity: 0.125,
              drag: 0.96,
              decay: 0.0052 + Math.random() * 0.0035,
              size: 2.4 + Math.random() * 1.3,
              maxTrail: 24,
              twinkle: true,
              emitSparks: true,
            })
          );
        }
        // Bright inner star ring
        const inner = 30;
        for (let i = 0; i < inner; i++) {
          const angle = (Math.PI * 2 * i) / inner;
          const speed = (3.4 + Math.random() * 1.2) * scale;
          particles.push(
            createParticle(x, y, angle, speed, pal.tail, pal.core, {
              gravity: 0.075,
              drag: 0.965,
              decay: 0.009 + Math.random() * 0.004,
              size: 2.2,
              maxTrail: 12,
              emitSparks: false,
            })
          );
        }
      } else if (type === 'dual') {
        const secondPal = palettes[(palettes.indexOf(pal) + 2) % palettes.length];
        const count = 84;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.06;
          const isOuter = i % 2 === 0;
          const speed = (isOuter ? 8.2 + Math.random() * 2.2 : 4.6 + Math.random() * 1.6) * scale;
          const pColor = isOuter ? pal.main : secondPal.tail;
          particles.push(
            createParticle(x, y, angle, speed, pColor, pal.core, {
              gravity: isOuter ? 0.105 : 0.085,
              drag: 0.964,
              decay: 0.006 + Math.random() * 0.004,
              size: isOuter ? 2.5 : 2.0,
              maxTrail: isOuter ? 20 : 14,
              twinkle: isOuter,
            })
          );
        }
      } else {
        // Big realistic chrysanthemum
        const count = Math.floor(88 + Math.random() * 26);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.07;
          const ringSpeed = (5.4 + Math.random() * 5.4) * scale;
          particles.push(
            createParticle(x, y, angle, ringSpeed, pal.main, pal.core, {
              gravity: 0.09,
              drag: 0.966,
              decay: 0.0058 + Math.random() * 0.0042,
              size: 2.2 + Math.random() * 1.4,
              maxTrail: 19,
              twinkle: i % 4 === 0,
            })
          );
        }
      }
    }

    // Immediate opening grand bursts framing left, center-top, and right
    launchRocket(width * 0.18);
    timeouts.push(setTimeout(() => launchRocket(width * 0.82), 260));
    timeouts.push(setTimeout(() => launchRocket(width * 0.5), 620));

    let lastLaunch = performance.now();
    function tick(now) {
      if (stopped) return;
      rafId = requestAnimationFrame(tick);

      if (document.hidden) return;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      if (now - lastLaunch > 1100 + Math.random() * 1050) {
        launchRocket();
        if (Math.random() > 0.55) {
          timeouts.push(setTimeout(() => launchRocket(), 220 + Math.random() * 280));
        }
        lastLaunch = now;
      }

      // Soft ambient burst flashes
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.alpha -= f.decay;
        if (f.alpha <= 0) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, f.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.095;

        // Rising comet tail
        for (let t = 1; t < r.trail.length; t++) {
          const prev = r.trail[t - 1];
          const curr = r.trail[t];
          const ratio = t / r.trail.length;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = r.pal.main;
          ctx.globalAlpha = ratio * 0.72;
          ctx.lineWidth = ratio * 2.8;
          ctx.stroke();
        }

        // Bright rocket head
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = r.pal.core;
        ctx.globalAlpha = 1;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.6) {
          explode(r.x, r.y, r.pal, r.type);
          rockets.splice(i, 1);
        }
      }

      // Update lush drooping burst streaks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        // Occasional crackling micro-sparks falling off willow tails
        if (p.emitSparks && p.alpha > 0.25 && Math.random() < 0.075 && sparks.length < 180) {
          sparks.push({
            x: p.x,
            y: p.y,
            vx: p.vx * 0.2 + (Math.random() - 0.5) * 0.8,
            vy: p.vy * 0.2 + Math.random() * 0.6,
            alpha: p.alpha * 0.8,
            decay: 0.032 + Math.random() * 0.025,
            size: 0.9 + Math.random() * 0.9,
            color: p.coreColor,
          });
        }

        const twinkleBoost = p.twinkle
          ? 0.6 + 0.4 * Math.sin(now * 0.028 + p.flickerPhase)
          : 1;
        const effectiveAlpha = Math.max(0, p.alpha * twinkleBoost);

        // Draw silky tapered trail
        if (p.trail.length > 1) {
          for (let t = 1; t < p.trail.length; t++) {
            const prev = p.trail[t - 1];
            const curr = p.trail[t];
            const ratio = t / p.trail.length;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(curr.x, curr.y);
            ctx.strokeStyle = ratio > 0.72 ? p.coreColor : p.color;
            ctx.globalAlpha = effectiveAlpha * ratio * 0.78;
            ctx.lineWidth = Math.max(0.7, ratio * p.size * 1.15);
            ctx.stroke();
          }
        }

        // Glowing tip ember
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = p.coreColor;
        ctx.globalAlpha = effectiveAlpha;
        ctx.fill();
      }

      // Shimmering ember sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.035;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(tick);

    activeFireworksController = {
      stop() {
        stopped = true;
        cancelAnimationFrame(rafId);
        timeouts.forEach(clearTimeout);
        window.removeEventListener('resize', resize);
        ctx.clearRect(0, 0, width, height);
      },
    };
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

    const actions = document.createElement('div');
    actions.className = 'festive-wish-actions';

    if (cfg.id === 'newyear') {
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.id = 'festive-fireworks-toggle';
      toggleBtn.className = 'festive-toggle-btn';

      const syncLabel = () => {
        const enabled = isFireworksEnabled();
        toggleBtn.textContent = enabled ? '🎆 Fireworks: On' : '🎆 Fireworks: Off';
        toggleBtn.title = enabled ? 'Turn off fireworks animation' : 'Turn on fireworks animation';
        toggleBtn.classList.toggle('is-off', !enabled);
      };
      syncLabel();

      toggleBtn.onclick = () => {
        const next = !isFireworksEnabled();
        setFireworksEnabled(next);
        if (next) renderNewYearFireworks();
        else stopNewYearFireworks();
        syncLabel();
      };

      actions.appendChild(toggleBtn);
    }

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

    actions.appendChild(closeBtn);
    banner.append(content, actions);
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
