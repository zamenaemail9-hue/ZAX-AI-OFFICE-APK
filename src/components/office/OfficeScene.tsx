import { useMemo, useState } from 'react';
import { Building2, Maximize2, Minus, Plus } from 'lucide-react';
import { Iso } from './Iso';
import { OfficeCharacter } from './OfficeCharacter';
import { useStore } from '../../store/useStore';
import { useUi } from '../../store/uiStore';

export function OfficeScene() {
  const employees = useStore((s) => s.employees);
  const openProfile = useUi((s) => s.openProfile);
  const profileEmployee = useUi((s) => s.profileEmployee);
  const t = useUi((s) => s.t);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const sorted = useMemo(() => [...employees].sort((a, b) => a.y - b.y), [employees]);

  return (
    <div className="relative panel overflow-hidden" style={{ height: 'calc(100vh - 220px)', minHeight: 480 }}>
      {/* scene viewport */}
      <div
        className={`absolute inset-0 ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={(e) => {
          setDragging(true);
          setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
        onMouseMove={(e) => {
          if (dragging) setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
        }}
      >
        <div
          className="absolute inset-0 origin-center transition-transform duration-200"
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
        >
          <Iso />
          {sorted.map((emp) => (
            <OfficeCharacter
              key={emp.slug}
              emp={emp}
              selected={profileEmployee === emp.slug}
              onSelect={() => openProfile(emp.slug)}
            />
          ))}

          {/* decorative props: sofa, coffee table, plants — SVG overlays */}
          <Sofa x={-40} y={330} />
          <CoffeeTable x={110} y={365} />
          <Plant x={-330} y={210} />
          <Plant x={330} y={470} />
          <Plant x={880} y={330} />
        </div>
      </div>

      {/* HUD top */}
      <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-strong border border-neon/25">
          <Building2 size={14} className="text-neon-bright" />
          <span className="text-xs font-display font-semibold text-white tracking-wider">{t('office.floor')}</span>
        </div>
        <div className="px-3 py-1.5 rounded-xl glass-strong border border-neon/15 text-xs text-neon-soft">
          {t('office.city')}
        </div>
      </div>

      {/* HUD zoom controls */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))}
          className="p-2.5 rounded-xl glass-strong border border-neon/25 text-neon-soft hover:text-white hover:border-neon/60 transition-colors"
          aria-label={t('office.zoomIn')}
          title={t('office.zoomIn')}
        >
          <Plus size={16} />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
          className="p-2.5 rounded-xl glass-strong border border-neon/25 text-neon-soft hover:text-white hover:border-neon/60 transition-colors"
          aria-label={t('office.zoomOut')}
          title={t('office.zoomOut')}
        >
          <Minus size={16} />
        </button>
        <button
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="p-2.5 rounded-xl glass-strong border border-neon/25 text-neon-soft hover:text-white hover:border-neon/60 transition-colors"
          aria-label={t('office.reset')}
          title={t('office.reset')}
        >
          <Maximize2 size={16} />
        </button>
      </div>

      {/* hint */}
      <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-xl glass-strong border border-neon/15 text-[11px] text-slate-400">
        {t('office.subtitle')}
      </div>
    </div>
  );
}

function Sofa({ x, y }: { x: number; y: number }) {
  return (
    <div className="absolute pointer-events-none" style={{ left: 550 + x, top: 410 + y * 0.52, transform: 'translate(-50%,-50%)' }}>
      <svg width="170" height="90" viewBox="0 0 170 90">
        <ellipse cx="85" cy="80" rx="80" ry="14" fill="#a855f7" opacity="0.08" filter="blur(6px)" />
        {/* base */}
        <polygon points="20,50 85,22 150,50 85,78" fill="#2a1045" stroke="#7e22ce" strokeWidth="1.5" />
        {/* backrest */}
        <polygon points="20,50 20,30 85,4 85,22" fill="#3b1258" stroke="#a855f7" strokeWidth="1.2" />
        <polygon points="150,50 150,30 85,4 85,22" fill="#241040" stroke="#7e22ce" strokeWidth="1.2" />
        {/* seat cushions */}
        <polygon points="42,52 85,32 128,52 85,72" fill="#43196b" stroke="#a855f7" strokeWidth="1" />
        {/* pillows */}
        <polygon points="55,45 68,39 76,46 63,52" fill="#7e22ce" opacity="0.8" />
        <polygon points="100,42 113,36 121,43 108,49" fill="#9333ea" opacity="0.7" />
        {/* neon underline */}
        <line x1="20" y1="52" x2="85" y2="80" stroke="#c084fc" strokeWidth="1.5" opacity="0.5" />
        <line x1="150" y1="52" x2="85" y2="80" stroke="#c084fc" strokeWidth="1.5" opacity="0.5" />
      </svg>
    </div>
  );
}

function CoffeeTable({ x, y }: { x: number; y: number }) {
  return (
    <div className="absolute pointer-events-none" style={{ left: 550 + x, top: 410 + y * 0.52, transform: 'translate(-50%,-50%)' }}>
      <svg width="90" height="55" viewBox="0 0 90 55">
        <ellipse cx="45" cy="48" rx="40" ry="8" fill="#a855f7" opacity="0.08" filter="blur(4px)" />
        <polygon points="8,26 45,10 82,26 45,42" fill="#1e1535" stroke="#a855f7" strokeWidth="1.2" />
        <line x1="45" y1="42" x2="45" y2="50" stroke="#3b2a63" strokeWidth="3" />
        {/* cup */}
        <rect x="40" y="4" width="9" height="7" rx="1.5" fill="#d8b4fe" opacity="0.85" />
        <ellipse cx="49.5" cy="6" rx="3" ry="1.4" fill="none" stroke="#d8b4fe" strokeWidth="0.8" />
        {/* laptop-ish tablet */}
        <rect x="56" y="12" width="14" height="9" rx="1" fill="#0a0512" stroke="#c084fc" strokeWidth="0.8" transform="rotate(-12 63 16)" />
      </svg>
    </div>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <div className="absolute pointer-events-none" style={{ left: 550 + x, top: 410 + y * 0.52, transform: 'translate(-50%,-50%)' }}>
      <svg width="46" height="76" viewBox="0 0 46 76">
        <ellipse cx="23" cy="70" rx="18" ry="5" fill="#a855f7" opacity="0.1" filter="blur(4px)" />
        {/* pot */}
        <polygon points="12,48 34,48 31,68 15,68" fill="#241040" stroke="#7e22ce" strokeWidth="1" />
        <ellipse cx="23" cy="48" rx="11" ry="3.5" fill="#3b1258" />
        {/* leaves */}
        {[
          [-14, -18, 30], [-6, -26, 55], [2, -30, 80], [10, -24, 105], [16, -16, 135],
        ].map(([dx, dy, rot], i) => (
          <ellipse
            key={i}
            cx={23 + (dx as number) * 0.5}
            cy={46 + (dy as number) * 0.6}
            rx="4"
            ry="13"
            fill={i % 2 ? '#2f9e5c' : '#3fc471'}
            opacity="0.85"
            transform={`rotate(${rot} ${23 + (dx as number) * 0.5} ${46 + (dy as number) * 0.6})`}
          />
        ))}
      </svg>
    </div>
  );
}
