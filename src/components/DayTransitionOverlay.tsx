import { useEffect, useRef } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import {
  Compass,
  ScrollText,
  Sunrise as SunriseIcon,
} from 'lucide-react';
import {
  DispatchPattern,
  DispatchTransitionData,
} from '../types/game';

interface DayTransitionOverlayProps {
  kind: 'dispatch' | 'sunrise';
  day: number;
  nextDay?: number;
  transition?: DispatchTransitionData;
  onComplete: () => void;
}

const staggerVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.13, delayChildren: 0.05 },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: 'easeOut' },
  },
};

const DISPATCH_TITLES: Record<DispatchPattern, string> = {
  dispatched: '依頼を発注した',
  all_busy: '全員依頼中',
  no_dispatch: '誰も依頼を受けていない',
};

const DISPATCH_TONE: Record<DispatchPattern, string> = {
  dispatched: 'text-amber-300',
  all_busy: 'text-sky-300',
  no_dispatch: 'text-[#C8B9A6]',
};

export function DayTransitionOverlay({
  kind,
  day,
  nextDay,
  transition,
  onComplete,
}: DayTransitionOverlayProps) {
  const reduce = useReducedMotion();
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const doneRef = useRef(false);

  const finishRef = useRef<() => void>(() => {});
  finishRef.current = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    const duration = reduce ? 250 : kind === 'sunrise' ? 1600 : 1800;
    const timer = window.setTimeout(() => finishRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [kind, reduce]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'Spacebar' ||
        event.key === 'Escape'
      ) {
        event.preventDefault();
        finishRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (kind === 'dispatch' && !transition) return null;

  return (
    <div
      className="fixed inset-0 z-[60] cursor-pointer select-none overflow-hidden bg-[#0C0806]/95"
      role="status"
      aria-live="polite"
      onClick={() => finishRef.current()}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(120,88,54,0.22)_0%,transparent_62%)]"
      />

      {kind === 'sunrise' ? (
        <SunriseScene day={day} nextDay={nextDay} reduce={Boolean(reduce)} />
      ) : (
        <DispatchScene
          data={transition as DispatchTransitionData}
          reduce={Boolean(reduce)}
        />
      )}

      <motion.p
        className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 text-center font-mono-tabular text-[11px] tracking-[0.3em] text-[#8A7764]"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.5 }}
      >
        クリック / タップでスキップ
      </motion.p>
    </div>
  );
}

interface DispatchSceneProps {
  data: DispatchTransitionData;
  reduce: boolean;
}

function DispatchScene({ data, reduce }: DispatchSceneProps) {
  const { pattern } = data;
  const subText =
    pattern === 'dispatched'
      ? `${data.assignedParties}組 · ${data.assignedQuests}件を発注`
      : pattern === 'all_busy'
        ? data.injuredParties > 0
          ? `遠征${data.ongoingParties}組 · 療養${data.injuredParties}組`
          : `遠征${data.ongoingParties}組`
        : `待機${data.readyParties}組`;

  return (
    <div className="relative z-10 flex h-full w-full items-center justify-center px-4">
      <motion.div
        className="flex w-full max-w-md flex-col items-center gap-4 text-center"
        initial={reduce ? false : 'hidden'}
        animate="show"
        variants={staggerVariants}
      >
        <motion.p
          variants={fadeUpVariants}
          className="font-mono-tabular text-[11px] tracking-[0.35em] text-[#A89681]"
        >
          {data.day}日目 · 夕方
        </motion.p>

        <motion.div variants={fadeUpVariants}>
          {pattern === 'dispatched' && <DispatchedVisual reduce={reduce} />}
          {pattern === 'all_busy' && (
            <AllBusyVisual day={data.day} reduce={reduce} />
          )}
          {pattern === 'no_dispatch' && <NoDispatchVisual reduce={reduce} />}
        </motion.div>

        <motion.h2
          variants={fadeUpVariants}
          className="font-display text-2xl font-bold text-[#F7EFE4] sm:text-3xl"
        >
          {DISPATCH_TITLES[pattern]}
        </motion.h2>

        <motion.p
          variants={fadeUpVariants}
          className={`font-mono-tabular text-sm font-semibold ${DISPATCH_TONE[pattern]}`}
        >
          {subText}
        </motion.p>

        {pattern === 'no_dispatch' && data.readyParties > 0 && (
          <motion.p
            variants={fadeUpVariants}
            className="text-xs text-rose-300/90"
          >
            誰にも依頼を渡さなかったため、ギルドの評判が低下します
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}

function DispatchedVisual({ reduce }: { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-32 items-center justify-center"
    >
      <div className="flex items-end">
        {[-1, 0, 1].map((offset, index) => (
          <motion.div
            key={offset}
            className="-mx-2 h-24 w-16 rounded-lg border border-[#C6B193] bg-[#F6EFE2] p-1 shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
            style={{ transformOrigin: '50% 100%' }}
            initial={reduce ? false : { opacity: 0, y: 64, rotate: offset * 22 }}
            animate={{
              opacity: 1,
              y: offset === 0 ? -8 : 0,
              rotate: offset * 7,
            }}
            transition={{
              duration: reduce ? 0 : 0.5,
              delay: reduce ? 0 : 0.08 + index * 0.08,
              ease: 'easeOut',
            }}
          >
            <div className="flex h-full flex-col justify-between rounded-md border border-[#CBB89C]/80 p-1">
              <span className="font-display text-[8px] leading-tight text-[#5E4D3E]">
                依頼書
              </span>
              <span className="font-mono-tabular text-[8px] leading-none text-[#8A6B4B]">
                受付
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="absolute flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-rose-500/80 bg-[#2A1512]/85 text-rose-400"
        style={{ rotate: -12 }}
        initial={reduce ? false : { opacity: 0, scale: 2.2 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: reduce ? 0 : 0.3,
          delay: reduce ? 0 : 0.42,
          ease: 'easeOut',
        }}
      >
        <span className="font-display text-sm font-bold tracking-widest">
          発注
        </span>
      </motion.div>
    </div>
  );
}

function AllBusyVisual({ day, reduce }: { day: number; reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-32 items-center justify-center gap-5"
    >
      <motion.div
        className="flex h-20 w-20 items-center justify-center rounded-full border border-[#3F5870] bg-[#121A22] text-sky-300"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 2.4, ease: 'linear', repeat: Infinity }}
      >
        <Compass size={40} strokeWidth={1.5} />
      </motion.div>

      <motion.div
        className="rounded-md border border-[#4A3B2F] bg-[#211A15] px-3 py-2 font-mono-tabular text-xs text-amber-200 shadow-lg"
        initial={reduce ? false : { opacity: 0, rotateX: -90 }}
        animate={{ opacity: 1, rotateX: 0 }}
        transition={{
          duration: reduce ? 0 : 0.4,
          delay: reduce ? 0 : 0.2,
          ease: 'easeOut',
        }}
      >
        {day}日目
      </motion.div>
    </div>
  );
}

function NoDispatchVisual({ reduce }: { reduce: boolean }) {
  return (
    <div aria-hidden="true" className="relative h-32 w-48">
      <div className="absolute inset-x-2 bottom-4 border-t border-dashed border-[#4A3B2F]" />
      <div className="absolute inset-x-6 bottom-2 border-t border-[#2A211A]" />

      {[0, 1, 2].map((index) => (
        <motion.div
          key={index}
          className="absolute text-[#8B7A67]"
          style={{
            left: `${18 + index * 26}%`,
            top: `${42 + (index % 2) * 12}%`,
          }}
          initial={reduce ? false : { opacity: 0 }}
          animate={
            reduce
              ? { opacity: 0.75 }
              : { opacity: [0, 0.8, 0.5, 0.8], y: [8, -10, 4, 8] }
          }
          transition={{
            duration: 2.6,
            delay: reduce ? 0 : index * 0.2,
            repeat: reduce ? 0 : Infinity,
            ease: 'easeInOut',
          }}
        >
          <ScrollText size={index === 0 ? 30 : 24} strokeWidth={1.25} />
        </motion.div>
      ))}
    </div>
  );
}

interface SunriseSceneProps {
  day: number;
  nextDay?: number;
  reduce: boolean;
}

function SunriseScene({ day, nextDay, reduce }: SunriseSceneProps) {
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#070B14_0%,#131B2A_42%,#3A2A1E_68%,#6B4423_100%)]" />

        <motion.div
          className="absolute bottom-[34%] left-[calc(50%-6rem)] h-48 w-48 rounded-full bg-[radial-gradient(circle,#FDE68A_0%,rgba(245,158,11,0.27)_45%,transparent_70%)]"
          initial={reduce ? false : { opacity: 0, scale: 0.7 }}
          animate={
            reduce
              ? { opacity: 0.45, scale: 1.2 }
              : { opacity: [0, 0.55, 0], scale: [0.7, 1.6, 2] }
          }
          transition={{ duration: reduce ? 0 : 1.6, ease: 'easeOut' }}
        />

        <motion.div
          className="absolute bottom-[36%] left-[calc(50%-3rem)] h-24 w-24 rounded-full bg-[radial-gradient(circle_at_50%_35%,#FFF7D6_0%,#FCD34D_55%,#F59E0B_100%)] shadow-[0_0_80px_40px_rgba(251,191,36,0.35)]"
          initial={reduce ? false : { y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 1.1, ease: 'easeOut' }}
        />

        <div className="absolute inset-x-0 bottom-0 top-[64%] bg-[linear-gradient(180deg,#3A2416_0%,#1A110C_100%)]" />
        <div className="absolute inset-x-0 top-[64%] h-px bg-amber-200/30" />
      </div>

      <div className="relative z-10 flex h-full w-full items-center justify-center px-4">
        <motion.div
          className="flex flex-col items-center gap-3 text-center"
          initial={reduce ? false : 'hidden'}
          animate="show"
          variants={staggerVariants}
        >
          <motion.p
            variants={fadeUpVariants}
            className="inline-flex items-center gap-2 font-mono-tabular text-[11px] tracking-[0.35em] text-amber-200/80"
          >
            <SunriseIcon size={14} aria-hidden="true" />
            {nextDay ?? day + 1}日目 · 朝
          </motion.p>

          <motion.h2
            variants={fadeUpVariants}
            className="font-display text-3xl font-bold text-[#FBF6EE]"
          >
            夜明け
          </motion.h2>

          <motion.p
            variants={fadeUpVariants}
            className="text-sm text-[#E8DBC9]"
          >
            新しい依頼が届きました
          </motion.p>
        </motion.div>
      </div>
    </>
  );
}
