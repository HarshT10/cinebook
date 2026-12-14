// Illustrated SVG artwork for the demo films (no stock photos, no licensing issues).
// Every scene is drawn in a 400×600 "one-sheet" viewBox. The poster variant adds title type;
// the banner variant crops the same scene to any aspect ratio (preserveAspectRatio slice).
// Randomised details use a seeded PRNG so server and client render identical markup.

type Variant = 'poster' | 'banner';

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10; // keep attributes short and deterministic

/* ---------- Neon Horizon: synthwave sun over a flooded megacity ---------- */
function NeonHorizon({ id }: { id: string }) {
  const rand = rng(11);
  const stars = Array.from({ length: 55 }, () => ({ x: r1(rand() * 400), y: r1(rand() * 260), r: r1(0.4 + rand() * 1.1), o: r1(0.3 + rand() * 0.7) }));
  const buildings: { x: number; w: number; h: number; windows: { x: number; y: number; c: string }[] }[] = [];
  for (let x = -10; x < 410; ) {
    const w = 16 + Math.floor(rand() * 30);
    const tall = rand() > 0.82;
    const h = tall ? 150 + rand() * 70 : 45 + rand() * 95;
    const windows = [];
    for (let wy = 400 - h + 8; wy < 392; wy += 9) {
      for (let wx = x + 4; wx < x + w - 4; wx += 6) {
        if (rand() < 0.16) windows.push({ x: r1(wx), y: r1(wy), c: rand() > 0.5 ? '#5ef2ff' : '#ff4fd8' });
      }
    }
    buildings.push({ x, w, h: r1(h), windows });
    x += w + Math.floor(rand() * 4);
  }
  const shimmer = Array.from({ length: 26 }, () => ({ x: r1(rand() * 380), y: r1(406 + rand() * 120), w: r1(12 + rand() * 90) }));
  const city = (
    <g>
      {buildings.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={400 - b.h} width={b.w} height={b.h} fill="#0a0520" />
          {b.h > 150 && <line x1={b.x + b.w / 2} x2={b.x + b.w / 2} y1={400 - b.h} y2={400 - b.h - 18} stroke="#0a0520" strokeWidth="2" />}
          {b.windows.map((w, j) => <rect key={j} x={w.x} y={w.y} width="2.2" height="3.2" fill={w.c} opacity="0.75" />)}
        </g>
      ))}
    </g>
  );
  const sun = <circle cx="200" cy="352" r="112" fill={`url(#${id}-sun)`} mask={`url(#${id}-stripes)`} />;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07021a" />
          <stop offset="0.42" stopColor="#2b0a52" />
          <stop offset="0.6" stopColor="#a3176a" />
          <stop offset="0.67" stopColor="#ff5f6d" />
        </linearGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe29a" />
          <stop offset="0.55" stopColor="#ff8a5c" />
          <stop offset="1" stopColor="#ff2e88" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0838" />
          <stop offset="1" stopColor="#04010b" />
        </linearGradient>
        <mask id={`${id}-stripes`}>
          <rect width="400" height="600" fill="#fff" />
          {[[338, 2], [354, 3], [369, 4], [383, 5], [395, 6]].map(([y, h]) => <rect key={y} x="0" y={y} width="400" height={h} fill="#000" />)}
        </mask>
        <clipPath id={`${id}-below`}><rect x="0" y="400" width="400" height="200" /></clipPath>
      </defs>
      <rect width="400" height="600" fill={`url(#${id}-sky)`} />
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />)}
      {sun}
      {city}
      <rect y="400" width="400" height="200" fill={`url(#${id}-water)`} />
      <g clipPath={`url(#${id}-below)`} opacity="0.3">
        <g transform="translate(0 800) scale(1 -1)">{sun}{city}</g>
      </g>
      {Array.from({ length: 13 }, (_, i) => {
        const x = -260 + i * 60;
        return <line key={i} x1="200" y1="400" x2={x + 60} y2="600" stroke="#ff4fd8" strokeWidth="0.6" opacity="0.18" />;
      })}
      {[412, 428, 450, 480, 520, 570].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="#ff4fd8" strokeWidth="0.6" opacity="0.14" />)}
      {shimmer.map((s, i) => <rect key={i} x={s.x} y={s.y} width={s.w} height="1.4" fill="#ff7ad9" opacity="0.22" />)}
      <rect x="168" y="466" width="64" height="4" fill="#05010d" />
      <g fill="#05010d">
        <circle cx="200" cy="437" r="5.5" />
        <path d="M193 445 h14 l2 21 h-5 l-1 -9 h-6 l-1 9 h-5 z" />
      </g>
    </>
  );
}

/* ---------- Monsoon Letters: dusk rain over the Kerala backwaters ---------- */
function MonsoonLetters({ id }: { id: string }) {
  const rand = rng(23);
  const rain = Array.from({ length: 170 }, () => ({ x: r1(rand() * 430), y: r1(rand() * 600), l: r1(12 + rand() * 16), o: r1(0.12 + rand() * 0.25) }));
  const bokeh = Array.from({ length: 16 }, () => ({ x: r1(rand() * 400), y: r1(330 + rand() * 120), r: r1(5 + rand() * 14), o: r1(0.08 + rand() * 0.18) }));
  const letters = [[78, 150, -18], [300, 120, 14], [330, 250, -8], [110, 280, 22], [220, 190, -4]];
  const palm = (x: number, base: number, h: number, lean: number, s: number) => {
    const topX = x + lean;
    const topY = base - h;
    return (
      <g fill="#061716" stroke="#061716">
        <path d={`M${x} ${base} Q${x + lean * 0.2} ${base - h * 0.5} ${topX} ${topY}`} strokeWidth={5 * s} fill="none" strokeLinecap="round" />
        {[-150, -115, -70, -30, 10, 45, 80].map((a) => {
          const rad = (a * Math.PI) / 180;
          const len = 58 * s;
          const ex = r1(topX + Math.cos(rad) * len);
          const ey = r1(topY + Math.sin(rad) * len * 0.55 + 18 * s);
          const cx = r1(topX + Math.cos(rad) * len * 0.5);
          const cy = r1(topY - 14 * s);
          return <path key={a} d={`M${topX} ${topY} Q${cx} ${cy} ${ex} ${ey} Q${cx} ${r1(cy + 10 * s)} ${topX} ${topY}`} strokeWidth="1" />;
        })}
      </g>
    );
  };
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a2124" />
          <stop offset="0.5" stopColor="#1d4a48" />
          <stop offset="0.72" stopColor="#c98b5a" />
          <stop offset="0.78" stopColor="#f2c27e" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ffd59a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a4d48" />
          <stop offset="1" stopColor="#061414" />
        </linearGradient>
      </defs>
      <rect width="400" height="600" fill={`url(#${id}-sky)`} />
      <circle cx="250" cy="430" r="170" fill={`url(#${id}-glow)`} />
      <path d="M0 420 Q60 380 120 402 T250 392 T400 404 V600 H0Z" fill="#163a39" />
      <path d="M0 440 Q90 418 170 436 T330 430 T400 438 V600 H0Z" fill="#0e2a2a" />
      <rect y="452" width="400" height="148" fill={`url(#${id}-water)`} />
      {[466, 482, 503, 530].map((y, i) => <line key={y} x1={60 + i * 20} x2={330 - i * 15} y1={y} y2={y} stroke="#f2c27e" strokeWidth="1" opacity={0.25 - i * 0.05} />)}
      {bokeh.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#ffcf8a" opacity={b.o} />)}
      {palm(52, 460, 230, 26, 1.1)}
      {palm(352, 462, 200, -30, 1)}
      {palm(300, 455, 120, -12, 0.6)}
      <g>
        <path d="M150 405 Q200 352 250 405 Q241 398 233 405 Q225 398 217 405 Q208 398 200 405 Q192 398 183 405 Q175 398 167 405 Q158 398 150 405Z" fill="#c2412d" />
        <line x1="200" y1="366" x2="200" y2="438" stroke="#2a0d07" strokeWidth="2" />
        <g fill="#061313">
          <circle cx="187" cy="420" r="6" />
          <path d="M179 428 h16 l3 34 h-22z" />
          <circle cx="213" cy="418" r="6" />
          <path d="M205 426 h16 l2 36 h-20z" />
        </g>
        <ellipse cx="200" cy="470" rx="46" ry="3" fill="#000" opacity="0.35" />
      </g>
      {letters.map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} opacity="0.92">
          <rect x="-14" y="-9" width="28" height="18" rx="1.5" fill="#f3e6c8" />
          <path d="M-14 -9 L0 2 L14 -9" fill="none" stroke="#b8a074" strokeWidth="1.2" />
        </g>
      ))}
      {rain.map((d, i) => <line key={i} x1={d.x} y1={d.y} x2={r1(d.x - 4)} y2={r1(d.y + d.l)} stroke="#d7f0ec" strokeWidth="0.8" opacity={d.o} />)}
    </>
  );
}

/* ---------- The Last Chai Stall: golden-hour street, a stall vs. the new café ---------- */
function ChaiStall({ id }: { id: string }) {
  const rand = rng(37);
  const bulbs = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    const x = r1(t * 400);
    const y = r1(150 + 40 * t + 70 * 4 * t * (1 - t));
    return { x, y };
  });
  const dust = Array.from({ length: 30 }, () => ({ x: r1(rand() * 400), y: r1(120 + rand() * 330), r: r1(0.6 + rand() * 1.4), o: r1(0.2 + rand() * 0.5) }));
  const stripes = Array.from({ length: 9 }, (_, i) => i);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9f43" />
          <stop offset="0.5" stopColor="#ff6b3d" />
          <stop offset="0.85" stopColor="#b2283f" />
        </linearGradient>
        <linearGradient id={`${id}-chai`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0a060" />
          <stop offset="1" stopColor="#9a5523" />
        </linearGradient>
      </defs>
      <rect width="400" height="600" fill={`url(#${id}-sky)`} />
      <circle cx="295" cy="205" r="78" fill="#ffe2a1" opacity="0.85" />
      <g>
        <rect x="14" y="250" width="140" height="220" fill="#6a1d34" />
        <rect x="28" y="300" width="112" height="90" fill="#ffe7b0" opacity="0.22" />
        <rect x="40" y="262" width="88" height="22" rx="3" fill="#2a0b16" />
        <text x="84" y="278" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="2" fill="#ffd9a0" fontFamily="var(--font-sans), system-ui">BREW CO.</text>
        <rect x="70" y="400" width="30" height="70" fill="#2a0b16" />
      </g>
      <path d={`M0 150 ${bulbs.map((b) => `L${b.x} ${b.y}`).join(' ')}`} fill="none" stroke="#2a0b16" strokeWidth="1" />
      {bulbs.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y + 4} r="8" fill="#ffe8a3" opacity="0.22" />
          <circle cx={b.x} cy={b.y + 4} r="2.8" fill="#fff1c2" />
        </g>
      ))}
      <rect y="468" width="400" height="132" fill="#3a1224" />
      <g>
        <line x1="212" y1="330" x2="212" y2="470" stroke="#2b120b" strokeWidth="4" />
        <line x1="368" y1="330" x2="368" y2="470" stroke="#2b120b" strokeWidth="4" />
        {stripes.map((i) => (
          <rect key={i} x={200 + i * 20} y="318" width="20" height="34" fill={i % 2 ? '#f6e7c8' : '#d8432c'} />
        ))}
        {stripes.map((i) => (
          <circle key={i} cx={210 + i * 20} cy="352" r="10" fill={i % 2 ? '#f6e7c8' : '#d8432c'} />
        ))}
        <rect x="236" y="290" width="108" height="26" rx="4" fill="#2b120b" />
        <text x="290" y="309" textAnchor="middle" fontSize="16" fontWeight="800" letterSpacing="4" fill="#ffd36b" fontFamily="var(--font-sans), system-ui">CHAI</text>
        <rect x="200" y="400" width="180" height="70" rx="3" fill="#4a2014" />
        <rect x="200" y="396" width="180" height="8" fill="#6b2f1c" />
        <path d="M300 396 q-4 -26 14 -26 q18 0 14 26z" fill="#1f0d07" />
        <path d="M326 380 q12 -2 12 -12" stroke="#1f0d07" strokeWidth="3" fill="none" />
        <circle cx="230" cy="478" r="12" fill="#1f0d07" />
        <circle cx="352" cy="478" r="12" fill="#1f0d07" />
      </g>
      {dust.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff3d0" opacity={d.o} />)}
      <g>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${88 + i * 16} 318 q-12 -22 0 -40 q12 -18 0 -40`} stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity={0.45 - i * 0.08} />
        ))}
        <path d="M60 326 L150 326 L138 446 L72 446 Z" fill="#2a0b16" opacity="0.7" />
        <path d="M60 326 L150 326 L138 446 L72 446 Z" fill="#fff" opacity="0.22" />
        <path d="M64 350 L146 350 L138 446 L72 446 Z" fill={`url(#${id}-chai)`} />
        <path d="M64 350 L146 350" stroke="#f3d3a6" strokeWidth="5" />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={74 + i * 15} y1="330" x2={78 + i * 13} y2="442" stroke="#fff" strokeWidth="1" opacity="0.18" />)}
        <path d="M68 330 L76 440" stroke="#fff" strokeWidth="3" opacity="0.4" strokeLinecap="round" />
      </g>
    </>
  );
}

/* ---------- Dragon Ridge: a stalled cable car above a spine of jagged peaks ---------- */
function DragonRidge({ id }: { id: string }) {
  const rand = rng(53);
  const embers = Array.from({ length: 55 }, () => ({ x: r1(rand() * 400), y: r1(130 + rand() * 380), r: r1(0.6 + rand() * 1.8), o: r1(0.35 + rand() * 0.6), c: rand() > 0.5 ? '#ffb067' : '#ff5a1f' }));
  const ridge = (base: number, peakMin: number, peakVar: number, step: number, seed: number) => {
    const rr = rng(seed);
    let d = `M0 ${base}`;
    for (let x = 0; x <= 400; x += step) {
      const peak = r1(peakMin + rr() * peakVar);
      d += ` L${x + step / 2} ${peak} L${x + step} ${r1(base - rr() * 40)}`;
    }
    return `${d} L400 600 L0 600Z`;
  };
  const cableY = (x: number) => 140 + (190 / 400) * x;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120303" />
          <stop offset="0.45" stopColor="#4a0b0b" />
          <stop offset="0.7" stopColor="#c2410c" />
          <stop offset="0.8" stopColor="#ff8f3a" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#ffd2a0" />
          <stop offset="0.6" stopColor="#ff9a4d" />
          <stop offset="1" stopColor="#ff9a4d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="600" fill={`url(#${id}-sky)`} />
      <circle cx="262" cy="318" r="120" fill={`url(#${id}-sun)`} opacity="0.9" />
      <path d={ridge(400, 236, 90, 34, 5)} fill="#5a0f0f" />
      <path d={ridge(440, 320, 70, 46, 9)} fill="#2a0606" />
      <path d={ridge(480, 400, 50, 62, 13)} fill="#0c0202" />
      <line x1="0" y1="140" x2="400" y2="330" stroke="#140404" strokeWidth="1.6" />
      <line x1="0" y1="152" x2="400" y2="342" stroke="#140404" strokeWidth="1" opacity="0.7" />
      <g transform={`translate(230 ${r1(cableY(230))}) rotate(4)`}>
        <line x1="0" y1="0" x2="0" y2="18" stroke="#140404" strokeWidth="2" />
        <rect x="-18" y="18" width="36" height="28" rx="4" fill="#140404" />
        <rect x="-13" y="23" width="26" height="10" rx="1.5" fill="#ffb067" opacity="0.9" />
      </g>
      {embers.map((e, i) => <circle key={i} cx={e.x} cy={e.y} r={e.r} fill={e.c} opacity={e.o} />)}
    </>
  );
}

// focus: the part of the 400×600 scene a wide banner should show.
const SCENES: Record<string, { Scene: (p: { id: string }) => React.ReactNode; title: string[]; size: number; tagColor: string; focus: string }> = {
  m1: { Scene: NeonHorizon, title: ['NEON', 'HORIZON'], size: 54, tagColor: '#ff9bd6', focus: '0 170 400 300' },
  m2: { Scene: MonsoonLetters, title: ['MONSOON', 'LETTERS'], size: 50, tagColor: '#f2c27e', focus: '0 250 400 250' },
  m3: { Scene: ChaiStall, title: ['THE LAST', 'CHAI STALL'], size: 46, tagColor: '#ffd36b', focus: '0 160 400 320' },
  m4: { Scene: DragonRidge, title: ['DRAGON', 'RIDGE'], size: 58, tagColor: '#ffb067', focus: '0 130 400 330' },
};

export function PosterArt({ movieId, variant = 'poster', tagline, className }: {
  movieId: string; variant?: Variant; tagline?: string; className?: string;
}) {
  const art = SCENES[movieId] ?? SCENES.m1;
  const id = `art-${movieId}-${variant}`;
  const { Scene } = art;
  return (
    <svg
      viewBox={variant === 'banner' ? art.focus : '0 0 400 600'}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={`${art.title.join(' ')} artwork`}
    >
      <defs>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <radialGradient id={`${id}-vignette`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.62" stopColor="#000" stopOpacity="0" />
          <stop offset="0.86" stopColor="#000" stopOpacity="0.85" />
          <stop offset="1" stopColor="#000" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <Scene id={id} />
      <rect width="400" height="600" fill={`url(#${id}-vignette)`} />
      {variant === 'poster' && (
        <g fontFamily="var(--font-sans), system-ui, sans-serif" textAnchor="middle">
          <rect width="400" height="600" fill={`url(#${id}-fade)`} />
          {tagline && (
            <text x="200" y="456" fontSize="12" letterSpacing="2.5" fill={art.tagColor} opacity="0.95">
              {tagline.toUpperCase()}
            </text>
          )}
          {art.title.map((line, i) => (
            <text key={line} x="200" y={506 + i * (art.size * 0.92)} fontSize={art.size} fontWeight="800" letterSpacing="1" fill="#fff">
              {line}
            </text>
          ))}
          <text x="200" y="589" fontSize="8" letterSpacing="3" fill="#fff" opacity="0.55">CINEBOOK PICTURES · IN CINEMAS NOW</text>
        </g>
      )}
      <rect width="400" height="600" filter={`url(#${id}-grain)`} opacity="0.09" style={{ mixBlendMode: 'overlay' }} />
    </svg>
  );
}
