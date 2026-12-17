export function Iso() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 1100 640"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0512" />
          <stop offset="55%" stopColor="#150a2e" />
          <stop offset="100%" stopColor="#2a1052" />
        </linearGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#181030" />
          <stop offset="50%" stopColor="#221540" />
          <stop offset="100%" stopColor="#120a24" />
        </linearGradient>
        <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d0719" />
          <stop offset="100%" stopColor="#1b1036" />
        </linearGradient>
        <linearGradient id="deskG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#241640" />
          <stop offset="100%" stopColor="#150c28" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b1d6e" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id="cityGlow" cx="50%" cy="100%" r="80%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
          <stop offset="45%" stopColor="#7e22ce" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0a0512" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
        </radialGradient>
        <pattern id="floorGrid" width="120" height="69.3" patternUnits="userSpaceOnUse">
          <path d="M0 0 L60 34.65 L120 0 L60 -34.65 Z M0 0 L60 34.65 L60 103.95 L0 69.3 Z M120 0 L60 34.65 L60 103.95 L120 69.3 Z" fill="none" stroke="#a855f7" strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="softer" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* ambient glow */}
      <ellipse cx="550" cy="360" rx="640" ry="330" fill="url(#cityGlow)" opacity="0.5" />

      {/* ============ BACK WALLS ============ */}
      <g>
        <polygon points="60,120 550,330 550,620 60,410" fill="url(#wallG)" />
        <polygon points="550,330 1040,120 1040,410 550,620" fill="#0c0718" />
        <line x1="60" y1="120" x2="550" y2="330" stroke="#3b2a63" strokeWidth="2" />
        <line x1="1040" y1="120" x2="550" y2="330" stroke="#2a1c4a" strokeWidth="2" />
      </g>

      {/* ============ PANORAMIC WINDOWS + CITY ============ */}
      <g>
        {/* left window */}
        <polygon points="90,140 470,300 470,420 90,260" fill="url(#sky)" stroke="#4c2a85" strokeWidth="2.5" />
        <g clipPath="url(#winL)">
          <clipPath id="winL">
            <polygon points="90,140 470,300 470,420 90,260" />
          </clipPath>
          {/* skyline left */}
          <g opacity="0.92">
            {[
              [110, 0.55, 34, 90], [150, 0.4, 26, 70], [185, 0.7, 40, 110], [230, 0.5, 30, 84],
              [268, 0.62, 34, 96], [310, 0.45, 24, 66], [340, 0.72, 42, 118], [392, 0.5, 30, 80],
              [430, 0.6, 32, 92],
            ].map(([bx, h, w, bh], i) => (
              <g key={i}>
                <rect x={bx} y={440 - (bh as number)} width={w} height={bh} fill="#120a26" stroke="#2a1c4a" strokeWidth="0.6" />
                {Array.from({ length: Math.floor((bh as number) / 14) }).map((_, r) =>
                  Array.from({ length: Math.max(1, Math.floor((w as number) / 12)) }).map((_, c) => (
                    ((i * 7 + r * 3 + c * 5) % 7) < 3 ? (
                      <rect
                        key={`${r}-${c}`}
                        x={(bx as number) + 4 + c * 12}
                        y={440 - (bh as number) + 6 + r * 14}
                        width="3.5"
                        height="5"
                        fill={((i + r + c) % 4) === 0 ? '#d8b4fe' : '#c084fc'}
                        opacity={0.55 + ((i * r + c) % 4) * 0.12}
                      />
                    ) : null
                  ))
                )}
              </g>
            ))}
          </g>
          {/* moon */}
          <circle cx="140" cy="180" r="17" fill="#e9d5ff" opacity="0.85" filter="url(#soft)" />
          <circle cx="140" cy="180" r="9" fill="#f5f0ff" />
        </g>
        {/* window frame dividers */}
        <line x1="185" y1="180" x2="185" y2="300" stroke="#4c2a85" strokeWidth="2.5" />
        <line x1="280" y1="220" x2="280" y2="340" stroke="#4c2a85" strokeWidth="2.5" />
        <line x1="375" y1="260" x2="375" y2="360" stroke="#4c2a85" strokeWidth="2.5" />
        <polygon points="90,140 470,300 470,420 90,260" fill="url(#glass)" opacity="0.35" />

        {/* right window */}
        <clipPath id="winR">
          <polygon points="630,300 1010,140 1010,260 630,420" />
        </clipPath>
        <polygon points="630,300 1010,140 1010,260 630,420" fill="url(#sky)" stroke="#4c2a85" strokeWidth="2.5" />
        <g clipPath="url(#winR)">
          <g opacity="0.92">
            {[
              [650, 0.6, 32, 95], [690, 0.48, 26, 76], [726, 0.7, 40, 112], [774, 0.55, 30, 86],
              [812, 0.66, 36, 102], [858, 0.44, 24, 68], [890, 0.75, 44, 120], [942, 0.52, 30, 82],
            ].map(([bx, h, w, bh], i) => (
              <g key={i}>
                <rect x={bx} y={440 - (bh as number)} width={w} height={bh} fill="#120a26" stroke="#2a1c4a" strokeWidth="0.6" />
                {Array.from({ length: Math.floor((bh as number) / 14) }).map((_, r) =>
                  Array.from({ length: Math.max(1, Math.floor((w as number) / 12)) }).map((_, c) => (
                    ((i * 5 + r * 7 + c * 3) % 7) < 3 ? (
                      <rect
                        key={`${r}-${c}`}
                        x={(bx as number) + 4 + c * 12}
                        y={440 - (bh as number) + 6 + r * 14}
                        width="3.5"
                        height="5"
                        fill={((i + r + c) % 4) === 0 ? '#f0abfc' : '#c084fc'}
                        opacity={0.5 + ((i * r + c) % 4) * 0.12}
                      />
                    ) : null
                  ))
                )}
              </g>
            ))}
          </g>
          <circle cx="960" cy="195" r="15" fill="#e9d5ff" opacity="0.8" filter="url(#soft)" />
          <circle cx="960" cy="195" r="8" fill="#f5f0ff" />
        </g>
        <line x1="725" y1="262" x2="725" y2="378" stroke="#4c2a85" strokeWidth="2.5" />
        <line x1="820" y1="224" x2="820" y2="340" stroke="#4c2a85" strokeWidth="2.5" />
        <line x1="915" y1="186" x2="915" y2="302" stroke="#4c2a85" strokeWidth="2.5" />
        <polygon points="630,300 1010,140 1010,260 630,420" fill="url(#glass)" opacity="0.35" />
      </g>

      {/* ============ CEILING LIGHTS ============ */}
      <g>
        {[330, 550, 770].map((cx, i) => {
          const y = 250 + i * 10;
          return (
            <g key={cx}>
              <line x1={cx - 46} y1={y - 20} x2={cx + 46} y2={y - 4} stroke="#3b2a63" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx={cx} cy={y} rx="40" ry="8" fill="url(#lampGlow)" opacity="0.75" />
              <ellipse cx={cx} cy={y + 60} rx="70" ry="26" fill="url(#lampGlow)" opacity="0.28" filter="url(#softer)" />
            </g>
          );
        })}
      </g>

      {/* ============ FLOOR ============ */}
      <polygon points="60,410 550,620 1040,410 550,200" fill="url(#floorG)" />
      <polygon points="60,410 550,620 1040,410 550,200" fill="url(#floorGrid)" />
      <polygon points="60,410 550,620 1040,410 550,200" fill="none" stroke="#7e22ce" strokeOpacity="0.4" strokeWidth="1.5" />
      {/* glossy reflections */}
      <g opacity="0.1" filter="url(#softer)">
        <ellipse cx="300" cy="440" rx="150" ry="50" fill="#a855f7" />
        <ellipse cx="800" cy="440" rx="150" ry="50" fill="#a855f7" />
        <ellipse cx="550" cy="520" rx="200" ry="60" fill="#7e22ce" />
      </g>
      {/* neon floor edge */}
      <line x1="60" y1="410" x2="550" y2="620" stroke="#c084fc" strokeOpacity="0.5" strokeWidth="2" />
      <line x1="1040" y1="410" x2="550" y2="620" stroke="#c084fc" strokeOpacity="0.5" strokeWidth="2" />

      {/* ============ SERVER RACKS (back right corner) ============ */}
      <g>
        <polygon points="930,270 1010,238 1010,330 930,362" fill="#17102c" stroke="#3b2a63" strokeWidth="1.5" />
        <polygon points="930,270 930,362 880,340 880,250" fill="#0f0a1d" stroke="#3b2a63" strokeWidth="1.5" />
        {Array.from({ length: 5 }).map((_, r) => (
          <g key={r}>
            <polygon
              points={`886,${258 + r * 20} 924,${244 + r * 20} 924,${254 + r * 20} 886,${268 + r * 20}`}
              fill="#1e1535"
            />
            <circle cx={896 + ((r * 13) % 20)} cy={260 + r * 20} r="2.2" fill="#4ade80" opacity="0.9" />
            <circle cx={906 + ((r * 7) % 12)} cy={258 + r * 20} r="1.6" fill="#c084fc" opacity="0.8" />
          </g>
        ))}
        <ellipse cx="955" cy="380" rx="70" ry="18" fill="#a855f7" opacity="0.12" filter="url(#softer)" />
      </g>

      {/* ============ BOOKSHELF (back left) ============ */}
      <g>
        <polygon points="120,230 190,202 190,290 120,318" fill="#1b1036" stroke="#3b2a63" strokeWidth="1.5" />
        <polygon points="120,230 120,318 100,310 100,224" fill="#120a24" stroke="#3b2a63" strokeWidth="1.5" />
        {[0, 1, 2].map((shelf) => (
          <g key={shelf}>
            {['#7e22ce', '#a855f7', '#c084fc', '#38bdf8', '#f472b6'].map((c, b) => (
              <polygon
                key={b}
                points={`126,${278 - shelf * 28 - 0} 126,${252 - shelf * 28} 132,${250 - shelf * 28} 132,${276 - shelf * 28}`}
                fill={c}
                opacity="0.75"
                transform={`translate(${b * 9},0)`}
              />
            ))}
          </g>
        ))}
      </g>

      {/* ============ INDICATOR: entrance mat ============ */}
      <g opacity="0.9">
        <ellipse cx="550" cy="585" rx="120" ry="30" fill="none" stroke="#c084fc" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="6 6" />
        <text x="550" y="592" textAnchor="middle" fill="#c084fc" opacity="0.6" fontSize="11" fontFamily="Space Grotesk" letterSpacing="4">ZAX AI OFFICE</text>
      </g>
    </svg>
  );
}

export const ISO_CENTER = { x: 550, y: 410 };
