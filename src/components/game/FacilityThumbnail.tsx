import { useState } from 'react';
import { FACILITY_IMAGE_SRC } from '../../data/visualAssets';
import type { FacilityId } from '../../types/game';

interface FacilityThumbnailProps {
  facilityId: FacilityId;
  size?: number;
  className?: string;
}

export function FacilityThumbnail({
  facilityId,
  size = 52,
  className = '',
}: FacilityThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const idPrefix = `fac_${facilityId}`;
  const imageSrc = FACILITY_IMAGE_SRC[facilityId];

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border border-[#4c3a2c] bg-[#16100c] shadow-[inset_0_1px_0_rgba(255,235,205,0.08)] ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {imageSrc && !imgFailed ? (
        <img
          src={imageSrc}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
        {facilityId === 'smithy' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#23130f" />
                <stop offset="65%" stopColor="#461e12" />
                <stop offset="100%" stopColor="#1b110d" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_glow`} cx="50%" cy="62%" r="48%">
                <stop offset="0%" stopColor="#ffae42" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#d94e1f" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#2b120c" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="32" cy="40" r="24" fill={`url(#${idPrefix}_glow)`} />
            {/* Stone chimney & hearth */}
            <path d="M18 10h16v14H18z" fill="#3b312c" />
            <path d="M12 24h28v26H12z" fill="#4b3f39" stroke="#231a15" strokeWidth="1.5" />
            <path d="M18 46V35a8 8 0 0 1 16 0v11z" fill="#1c0d09" />
            {/* Hearth fire */}
            <path d="M22 46c0-5 2-8 4-10 1 3 3 3 3 7 1-2 2-3 2-5 2 3 2 6 1 8z" fill="#ff9e2c" />
            <path d="M24 46c0-3 1.5-5 2.5-6 .8 2 2 2 2.2 6z" fill="#fff0a6" />
            {/* Roof eaves */}
            <path d="M6 25L26 11l20 14" fill="none" stroke="#6c513d" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Anvil foreground */}
            <path d="M36 45h21l-3 5h-5v5h5v3H37v-3h5v-5h-3z" fill="#2c2a2c" stroke="#151212" strokeWidth="1" />
            <path d="M38 45h16" stroke="#a8a29e" strokeWidth="1.2" opacity="0.7" />
            {/* Hammer resting */}
            <path d="M44 31l8 11" stroke="#8b5e3c" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="40" y="28" width="9" height="5" rx="1" transform="rotate(-36 44 30)" fill="#78716c" stroke="#292524" strokeWidth="1" />
            {/* Embers */}
            <circle cx="15" cy="18" r="1" fill="#fbbf24" opacity="0.85" />
            <circle cx="48" cy="20" r="1.2" fill="#f97316" opacity="0.8" />
            <circle cx="38" cy="15" r="0.9" fill="#fde68a" opacity="0.75" />
            <rect y="54" width="64" height="10" fill="#17100c" />
          </>
        )}

        {facilityId === 'armory' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#171b24" />
                <stop offset="70%" stopColor="#262c38" />
                <stop offset="100%" stopColor="#151314" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_torch`} cx="22%" cy="38%" r="42%">
                <stop offset="0%" stopColor="#f5b357" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#171b24" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="16" cy="26" r="24" fill={`url(#${idPrefix}_torch)`} />
            {/* Stone keep masonry */}
            <rect x="8" y="14" width="48" height="40" fill="#3a3d45" stroke="#1b1c20" strokeWidth="1.5" />
            <path d="M6 16l26-10 26 10" fill="#2c2420" stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M18 14v40M46 14v40" stroke="#262930" strokeWidth="1" opacity="0.6" />
            {/* Wall torch */}
            <rect x="14" y="29" width="3" height="8" fill="#5b3d28" />
            <path d="M13 28c0-3 2.5-5 2.5-5s2.5 2 2.5 5a2.5 2.5 0 0 1-5 0z" fill="#fbbf24" />
            {/* Large displayed steel shield */}
            <path d="M32 20l13 5v12c0 8-5.5 13-13 17-7.5-4-13-9-13-17V25z" fill="#57606f" stroke="#cbd5e1" strokeWidth="1.8" />
            <path d="M32 23l9.5 3.6v9.8c0 6-4 10-9.5 13.2-5.5-3.2-9.5-7.2-9.5-13.2v-9.8z" fill="#2d3440" />
            <path d="M32 23v26.6M22.5 34h19" stroke="#d4a359" strokeWidth="2.2" />
            <circle cx="32" cy="34" r="3" fill="#f6c46d" stroke="#78350f" strokeWidth="1" />
            {/* Helm accent */}
            <circle cx="50" cy="31" r="4.5" fill="#737c8c" stroke="#1e293b" strokeWidth="1" />
            <rect x="47" y="30" width="6" height="1.8" fill="#0f172a" />
            <rect y="53" width="64" height="11" fill="#171412" />
          </>
        )}

        {facilityId === 'training' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1b2620" />
                <stop offset="55%" stopColor="#354231" />
                <stop offset="100%" stopColor="#2b2117" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_sun`} cx="75%" cy="22%" r="40%">
                <stop offset="0%" stopColor="#f8cf76" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#354231" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="48" cy="14" r="24" fill={`url(#${idPrefix}_sun)`} />
            {/* Palisade fence */}
            <path d="M4 28h56v16H4z" fill="#4f3724" />
            <path d="M10 24l4-4 4 4v20h-8zM20 25l4-4 4 4v19h-8zM36 25l4-4 4 4v19h-8zM46 24l4-4 4 4v20h-8z" fill="#63452d" stroke="#2f1f14" strokeWidth="1" />
            {/* Ground sand */}
            <rect y="40" width="64" height="24" fill="#6f5336" />
            <path d="M0 44c16-3 38 3 64-2v22H0z" fill="#594028" />
            {/* Pennant banner */}
            <path d="M12 8v34" stroke="#855e3c" strokeWidth="2.5" />
            <path d="M13 10h15l-4 5 4 5H13z" fill="#b93a32" stroke="#fca5a5" strokeWidth="0.6" />
            {/* Archery target */}
            <path d="M45 36l-4 15M49 36l4 15" stroke="#452b18" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="47" cy="33" r="10" fill="#e5d5b7" stroke="#5b3d28" strokeWidth="1.5" />
            <circle cx="47" cy="33" r="6.8" fill="#b91c1c" />
            <circle cx="47" cy="33" r="3.6" fill="#f5e6c8" />
            <circle cx="47" cy="33" r="1.6" fill="#d97706" />
            {/* Crossed swords left */}
            <path d="M16 49l17-19M33 49L16 30" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M14 45l6 5M28 50l6-5" stroke="#d4a359" strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}

        {facilityId === 'market' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1b2430" />
                <stop offset="60%" stopColor="#2e3133" />
                <stop offset="100%" stopColor="#1d150f" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_lamp`} cx="50%" cy="46%" r="44%">
                <stop offset="0%" stopColor="#fcd37d" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#1d150f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="32" cy="32" r="24" fill={`url(#${idPrefix}_lamp)`} />
            {/* Market stall posts */}
            <rect x="10" y="20" width="3.5" height="32" fill="#5e4028" />
            <rect x="50.5" y="20" width="3.5" height="32" fill="#5e4028" />
            {/* Striped awning */}
            <path d="M6 21l6-11h40l6 11z" fill="#b45309" stroke="#451a03" strokeWidth="1" />
            <path d="M16 10h8l-2 11h-9zM30 10h8l1 11h-9zM44 10h8l6 11h-9z" fill="#e7d6b8" opacity="0.9" />
            <path d="M6 21a4 4 0 0 0 8 0a4 4 0 0 0 8 0a4 4 0 0 0 8 0a4 4 0 0 0 8 0a4 4 0 0 0 8 0a4 4 0 0 0 8 0" fill="#92400e" />
            {/* Hanging lantern */}
            <path d="M32 23v5" stroke="#3b2f26" strokeWidth="1.5" />
            <rect x="29" y="28" width="6" height="6" rx="1.5" fill="#fde08a" stroke="#78350f" strokeWidth="1" />
            {/* Wooden counter */}
            <rect x="8" y="42" width="48" height="12" fill="#6b4423" stroke="#2d1a0d" strokeWidth="1.2" />
            <rect x="8" y="40" width="48" height="3.5" fill="#92623a" />
            {/* Supply crates, sack & gems */}
            <rect x="14" y="33" width="11" height="8" fill="#8d6238" stroke="#3d2714" strokeWidth="1" />
            <path d="M14 37h11M19.5 33v8" stroke="#53361c" strokeWidth="1" />
            <path d="M32 34c0-3 3-4 6-4s6 1 6 4l2 7H30z" fill="#c7b293" stroke="#6b563a" strokeWidth="1" />
            <circle cx="48" cy="38" r="3" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1" />
            <circle cx="29" cy="39" r="2.2" fill="#fbbf24" stroke="#78350f" strokeWidth="0.8" />
            <rect y="54" width="64" height="10" fill="#18110c" />
          </>
        )}

        {facilityId === 'infirmary' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1d1b28" />
                <stop offset="60%" stopColor="#2f2a29" />
                <stop offset="100%" stopColor="#181310" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_halo`} cx="50%" cy="32%" r="42%">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.72" />
                <stop offset="60%" stopColor="#d4a359" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1d1b28" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="32" cy="24" r="26" fill={`url(#${idPrefix}_halo)`} />
            {/* Chapel stone arch */}
            <path d="M12 54V28a20 20 0 0 1 40 0v26z" fill="#463f3a" stroke="#221d1a" strokeWidth="1.6" />
            <path d="M18 54V30a14 14 0 0 1 28 0v24z" fill="#231e1c" />
            {/* Glowing stained-glass window */}
            <circle cx="32" cy="25" r="9" fill="#fde68a" opacity="0.85" stroke="#b45309" strokeWidth="1.4" />
            <path d="M32 16v18M23 25h18" stroke="#78350f" strokeWidth="1.2" />
            {/* Healing emerald emblem / cross */}
            <rect x="29.5" y="37" width="5" height="12" rx="1" fill="#34d399" stroke="#064e3b" strokeWidth="0.8" />
            <rect x="26" y="40.5" width="12" height="5" rx="1" fill="#34d399" stroke="#064e3b" strokeWidth="0.8" />
            {/* Candle lights */}
            <rect x="20" y="47" width="2.5" height="6" fill="#f5e6c8" />
            <circle cx="21.2" cy="45.5" r="1.5" fill="#fbbf24" />
            <rect x="41.5" y="47" width="2.5" height="6" fill="#f5e6c8" />
            <circle cx="42.7" cy="45.5" r="1.5" fill="#fbbf24" />
            <rect y="53" width="64" height="11" fill="#17120e" />
          </>
        )}

        {facilityId === 'tavern' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#141824" />
                <stop offset="62%" stopColor="#261b18" />
                <stop offset="100%" stopColor="#140e0a" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_win`} cx="50%" cy="62%" r="45%">
                <stop offset="0%" stopColor="#ffba49" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#261b18" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="32" cy="39" r="24" fill={`url(#${idPrefix}_win)`} />
            {/* Night stars */}
            <circle cx="12" cy="11" r="1" fill="#fde68a" opacity="0.7" />
            <circle cx="52" cy="9" r="0.9" fill="#f8fafc" opacity="0.65" />
            {/* Chimney smoke */}
            <rect x="44" y="13" width="6" height="12" fill="#463832" />
            <circle cx="47" cy="9" r="2.8" fill="#9ca3af" opacity="0.35" />
            <circle cx="51" cy="6" r="2.2" fill="#9ca3af" opacity="0.25" />
            {/* Tavern timber building */}
            <path d="M8 29L32 13l24 16z" fill="#5c2d1f" stroke="#28140d" strokeWidth="1.4" />
            <rect x="12" y="29" width="40" height="25" fill="#4a3525" stroke="#24170f" strokeWidth="1.4" />
            {/* Cross beams */}
            <path d="M12 40h40M32 29v25" stroke="#2c1d13" strokeWidth="2" />
            {/* Glowing tavern windows */}
            <rect x="16" y="32" width="11" height="7" rx="1" fill="#ffd27d" stroke="#2b1a10" strokeWidth="1.2" />
            <rect x="37" y="32" width="11" height="7" rx="1" fill="#ffd27d" stroke="#2b1a10" strokeWidth="1.2" />
            {/* Warm doorway */}
            <path d="M26 54V43a6 6 0 0 1 12 0v11z" fill="#f59e0b" stroke="#2b1a10" strokeWidth="1.4" />
            <path d="M32 43v11" stroke="#78350f" strokeWidth="1.2" opacity="0.5" />
            {/* Hanging tavern mug sign */}
            <path d="M52 31h7v6" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="54" y="36" width="6" height="6" rx="1" fill="#b45309" stroke="#fde68a" strokeWidth="0.9" />
            <rect y="54" width="64" height="10" fill="#120c09" />
          </>
        )}

        {facilityId === 'onsen' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#13212c" />
                <stop offset="55%" stopColor="#1e3138" />
                <stop offset="100%" stopColor="#132229" />
              </linearGradient>
              <linearGradient id={`${idPrefix}_water`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2c7a8c" />
                <stop offset="50%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#2c7a8c" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_lantern`} cx="22%" cy="52%" r="35%">
                <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#1e3138" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="15" cy="34" r="20" fill={`url(#${idPrefix}_lantern)`} />
            {/* Moon */}
            <circle cx="50" cy="14" r="6" fill="#fef3c7" opacity="0.85" />
            <circle cx="52.5" cy="12.5" r="5" fill="#13212c" />
            {/* Wooden pavilion roof */}
            <path d="M6 25l26-10 26 10z" fill="#4f392a" stroke="#1e150e" strokeWidth="1.2" />
            <rect x="14" y="25" width="3" height="16" fill="#3a281d" />
            <rect x="47" y="25" width="3" height="16" fill="#3a281d" />
            {/* Warm steam curls */}
            <path d="M26 39c-3-4 3-7 0-12M34 40c-2-5 3-8 1-14M41 39c-2-4 2-6 0-11" fill="none" stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round" opacity="0.58" />
            {/* Stone rimmed hot spring pool */}
            <ellipse cx="32" cy="48" rx="26" ry="11" fill="#57534e" stroke="#292524" strokeWidth="1.5" />
            <ellipse cx="32" cy="48" rx="21" ry="8" fill={`url(#${idPrefix}_water)`} />
            <path d="M20 47c5-2 11 2 18 0" fill="none" stroke="#ecfeff" strokeWidth="1.2" opacity="0.7" />
            {/* Stone lantern */}
            <rect x="11" y="34" width="6" height="5" rx="1" fill="#fde68a" stroke="#44403c" strokeWidth="1.2" />
            <path d="M8 34l6-4 6 4z" fill="#78716c" />
            <rect x="12.5" y="39" width="3" height="8" fill="#57534e" />
          </>
        )}

        {facilityId === 'vestment' && (
          <>
            <defs>
              <linearGradient id={`${idPrefix}_bg`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16142b" />
                <stop offset="65%" stopColor="#26204a" />
                <stop offset="100%" stopColor="#131020" />
              </linearGradient>
              <radialGradient id={`${idPrefix}_glow`} cx="50%" cy="46%" r="48%">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.58" />
                <stop offset="55%" stopColor="#6366f1" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="64" height="64" fill={`url(#${idPrefix}_bg)`} />
            <circle cx="32" cy="30" r="26" fill={`url(#${idPrefix}_glow)`} />
            {/* Cathedral arch */}
            <path d="M14 54V28a18 18 0 0 1 36 0v26" fill="none" stroke="#475569" strokeWidth="2.4" opacity="0.65" />
            {/* Robe silhouette */}
            <path d="M23 22l9-4 9 4 4 8-5 2-2-4-2 26H28l-2-26-2 4-5-2z" fill="#312e81" stroke="#c4b5fd" strokeWidth="1.2" strokeLinejoin="round" />
            {/* Gold stole */}
            <path d="M30 19h4l1 35h-6z" fill="#fbbf24" opacity="0.88" />
            <circle cx="32" cy="24" r="2.2" fill="#fef3c7" />
            {/* Staff leaning */}
            <path d="M46 53L51 16" stroke="#b45309" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="51" cy="14" r="4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.1" />
            {/* Sparkles */}
            <circle cx="16" cy="20" r="1.1" fill="#fde68a" opacity="0.85" />
            <circle cx="43" cy="15" r="0.9" fill="#c4b5fd" opacity="0.9" />
            <rect y="54" width="64" height="10" fill="#110e1c" />
          </>
        )}
      </svg>
      )}
    </div>
  );
}
