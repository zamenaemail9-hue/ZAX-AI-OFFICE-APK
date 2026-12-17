import { useMemo } from 'react';
import type { Employee } from '../../lib/types';
import { useUi } from '../../store/uiStore';
import { useStore } from '../../store/useStore';
import { STATUS_META } from '../../lib/types';

const DESK = { w: 120, h: 62 };

function isoToScreen(x: number, y: number): { sx: number; sy: number; scale: number } {
  // depth: y negative = back, positive = front
  const sx = 550 + x;
  const sy = 410 + y * 0.52;
  const scale = 1 + y / 900;
  return { sx, sy, scale };
}

interface Props {
  emp: Employee;
  selected: boolean;
  onSelect: () => void;
}

export function OfficeCharacter({ emp, selected, onSelect }: Props) {
  const { sx, sy, scale } = isoToScreen(emp.x, emp.y);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const title = useStore((s) => {
    const e = s.employees.find((x) => x.slug === emp.slug);
    return e ? s.employeeTitle(e, lang) : emp.name;
  });
  const statusMeta = STATUS_META[emp.status];
  const isCeo = emp.slug === 'ceo';
  const ceoPhoto = useStore((s) => s.settings.ceo_photo_url);
  const ceoName = useStore((s) => s.settings.ceo_name);
  const photo = isCeo ? ceoPhoto : emp.avatar_url;
  const name = isCeo ? ceoName : emp.name;
  const glow = useMemo(() => emp.color, [emp.color]);

  const deskW = DESK.w * scale;
  const deskH = DESK.h * scale;
  const bodyScale = scale;

  return (
    <div
      className="absolute select-none"
      style={{
        left: sx,
        top: sy,
        transform: `translate(-50%, -100%) scale(${bodyScale})`,
        zIndex: Math.round(sy) + (selected ? 500 : 0),
        transition: 'left 0.4s ease, top 0.4s ease',
      }}
    >
      <button
        onClick={onSelect}
        className="group relative flex flex-col items-center focus:outline-none"
        aria-label={name}
      >
        {/* name + status */}
        <div className="mb-1 flex flex-col items-center gap-0.5 whitespace-nowrap">
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide border backdrop-blur-sm transition-all ${selected ? 'scale-105' : ''}`}
            style={{
              background: 'rgba(10,5,18,0.85)',
              color: glow,
              borderColor: `${glow}66`,
              boxShadow: selected ? `0 0 14px ${glow}88` : `0 0 6px ${glow}44`,
            }}
          >
            {name}
          </span>
          <span className="text-[9px] text-slate-400 font-medium tracking-wide opacity-90">{title}</span>
          <span className={`badge ${statusMeta.bg} ${statusMeta.text} !px-1.5 !py-0 !text-[9px]`}>
            <span className={`h-1 w-1 rounded-full ${statusMeta.dot} ${emp.status === 'working' ? 'animate-pulse-glow' : ''}`} />
            {t(statusMeta.key)}
          </span>
        </div>

        {/* avatar head */}
        <div
          className="relative rounded-full overflow-hidden border-2 transition-all duration-300 group-hover:scale-110"
          style={{
            width: 44,
            height: 44,
            borderColor: glow,
            boxShadow: `0 0 18px ${glow}77`,
            background: photo ? '#150f28' : `linear-gradient(135deg, ${glow}44, ${glow}18)`,
          }}
        >
          {photo ? (
            <img src={photo} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="flex items-center justify-center w-full h-full font-display font-bold text-lg" style={{ color: glow }}>
              {name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
            </span>
          )}
        </div>

        {/* body */}
        <div
          className="rounded-t-2xl rounded-b-lg -mt-0.5 transition-all duration-300 group-hover:scale-105"
          style={{
            width: 34,
            height: 38,
            background: `linear-gradient(180deg, ${glow}55, #150f28 85%)`,
            border: `1.5px solid ${glow}55`,
            borderTop: 'none',
          }}
        />

        {/* character glow on ground */}
        <div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full"
          style={{ width: 60, height: 14, background: `radial-gradient(ellipse, ${glow}44, transparent 70%)` }}
        />

        {isCeo && (
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-lg drop-shadow" style={{ filter: 'drop-shadow(0 0 6px #facc15)' }}>
            <svg width="20" height="14" viewBox="0 0 24 24" fill="#facc15" stroke="#b45309" strokeWidth="1">
              <path d="M3 8l4 4 5-6 5 6 4-4v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z" />
            </svg>
          </span>
        )}
      </button>

      {/* desk (drawn below the character, part of same stacking unit) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          top: '100%',
          transform: `translate(-50%, -${deskH * 0.4}px)`,
          zIndex: -1,
        }}
      >
        <svg width={deskW + 30} height={deskH + 40} viewBox={`0 0 ${deskW + 30} ${deskH + 40}`}>
          {/* desk top (isometric parallelogram) */}
          <polygon
            points={`15,${deskH * 0.5 + 10} ${deskW * 0.5 + 15},10 ${deskW + 15},${deskH * 0.5 + 10} ${deskW * 0.5 + 15},${deskH + 10}`}
            fill="url(#deskG)"
            stroke={`${glow}44`}
            strokeWidth="1.5"
          />
          {/* legs */}
          <line x1={deskW * 0.5 + 15} y1={deskH + 10} x2={deskW * 0.5 + 15} y2={deskH + 26} stroke="#3b2a63" strokeWidth="3" />
          <line x1={15} y1={deskH * 0.5 + 10} x2={15} y2={deskH * 0.5 + 26} stroke="#3b2a63" strokeWidth="3" />
          {/* monitor */}
          <g>
            <rect x={deskW * 0.5 - 2} y={deskH * 0.35} width="30" height="20" rx="2" fill="#0a0512" stroke={glow} strokeWidth="1.2" />
            <rect x={deskW * 0.5} y={deskH * 0.35 + 2} width="26" height="16" fill={`${glow}22`} />
            <rect x={deskW * 0.5 + 12} y={deskH * 0.35 + 20} width="4" height="5" fill="#3b2a63" />
            {/* screen glow */}
            <rect x={deskW * 0.5} y={deskH * 0.35 + 2} width="26" height="16" fill={glow} opacity="0.08" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export { isoToScreen };
