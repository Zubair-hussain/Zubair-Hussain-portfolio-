'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  Clock3,
  Mail,
  MousePointer2,
  UserRound,
  Video,
} from 'lucide-react';

export const SCHEDULE_GUIDE_STORAGE_KEY = 'zh-schedule-guide-seen';

const RED = '#c8111e';
const EASE = [0.16, 1, 0.3, 1] as const;

/** Cycles 0..count-1 so each illustration can play a short looping demo. */
function usePhase(count: number, ms: number, frozen: boolean) {
  const [phase, setPhase] = useState(frozen ? count - 1 : 0);
  useEffect(() => {
    if (frozen) return;
    const id = window.setInterval(() => setPhase((p) => (p + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms, frozen]);
  return frozen ? count - 1 : phase;
}

type DemoProps = { reduced: boolean };

/* ---------- Card 1: pick a day ---------- */
function DayDemo({ reduced }: DemoProps) {
  const phase = usePhase(4, 1000, reduced);
  const CELL = 30;
  const GAP = 6;
  const target = { col: 3, row: 1 };
  const targetX = target.col * (CELL + GAP) + CELL / 2;
  const targetY = target.row * (CELL + GAP) + CELL / 2;
  const selected = phase >= 2;

  return (
    <div
      className="relative"
      style={{ width: 7 * CELL + 6 * GAP, height: 3 * CELL + 2 * GAP + 22 }}
    >
      <div
        className="mb-2 grid grid-cols-7 text-center text-[10px] font-semibold text-white/35"
        style={{ gap: GAP }}
      >
        {'SMTWTFS'.split('').map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="relative grid grid-cols-7" style={{ gap: GAP }}>
        {Array.from({ length: 21 }, (_, i) => {
          const col = i % 7;
          const row = Math.floor(i / 7);
          const bookable = col >= 1 && col <= 5;
          const isTarget = col === target.col && row === target.row;
          return (
            <motion.span
              key={i}
              className="flex items-center justify-center rounded-full text-[11px] font-bold"
              style={{ width: CELL, height: CELL }}
              animate={{
                backgroundColor:
                  isTarget && selected
                    ? RED
                    : bookable
                      ? 'rgba(200,17,30,0.16)'
                      : 'rgba(255,255,255,0)',
                color:
                  isTarget && selected
                    ? '#ffffff'
                    : bookable
                      ? '#ff6b75'
                      : 'rgba(255,255,255,0.25)',
                scale: isTarget && phase === 2 ? 1.15 : 1,
              }}
              transition={{ duration: 0.3 }}
            >
              {i + 3}
            </motion.span>
          );
        })}
        {selected && !reduced && (
          <motion.span
            key={`ring-${phase}`}
            className="pointer-events-none absolute rounded-full border-2"
            style={{
              borderColor: RED,
              width: CELL,
              height: CELL,
              left: targetX - CELL / 2,
              top: targetY - CELL / 2,
            }}
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 0.8 }}
          />
        )}
        {!reduced && (
          <motion.span
            className="pointer-events-none absolute text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
            animate={{
              left: phase === 0 ? 7 * (CELL + GAP) - 20 : targetX - 2,
              top: phase === 0 ? 3 * (CELL + GAP) - 10 : targetY - 2,
              scale: phase === 2 ? 0.85 : 1,
            }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <MousePointer2 size={18} fill="white" />
          </motion.span>
        )}
      </div>
    </div>
  );
}

/* ---------- Card 2: choose the time on the clock ---------- */
function TimeDemo({ reduced }: DemoProps) {
  const phase = usePhase(4, 1100, reduced);
  const minutesMode = phase >= 2;
  const readout = phase === 0 ? '--:-- AM' : phase === 1 ? '10:-- AM' : '10:30 AM';
  const handAngle = phase === 0 ? 0 : phase === 1 ? 300 : 180;
  const SIZE = 132;
  const R = 50;

  const labels = minutesMode
    ? Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'))
    : Array.from({ length: 12 }, (_, i) => String(i + 1));
  const activeLabel = minutesMode ? '30' : '10';
  const available = minutesMode ? ['00', '30'] : ['9', '10', '11'];

  return (
    <div className="flex items-center gap-5">
      <div className="flex flex-col items-center gap-2">
        <motion.span
          key={readout}
          className="font-mono text-xl font-bold tabular-nums text-white"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {readout}
        </motion.span>
        <div className="flex gap-1">
          <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
            AM
          </span>
          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-white/40">
            PM
          </span>
        </div>
        <motion.span
          className="mt-1 rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold text-white"
          animate={{
            opacity: phase === 3 ? 1 : 0.2,
            scale: phase === 3 && !reduced ? [1, 1.08, 1] : 1,
          }}
          transition={{ duration: 0.6 }}
        >
          Next
        </motion.span>
      </div>

      <div
        className="relative rounded-full border-2 border-red-500/30 bg-white/[0.03]"
        style={{ width: SIZE, height: SIZE }}
      >
        <motion.span
          className="absolute left-1/2 top-1/2 origin-bottom rounded-full"
          style={{ width: 3, height: 38, marginLeft: -1.5, marginTop: -38, background: RED }}
          animate={{ rotate: handAngle }}
          transition={{ duration: 0.8, ease: EASE }}
        />
        <span
          className="absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full"
          style={{ background: RED }}
        />
        {labels.map((label, i) => {
          const angle = ((i + (minutesMode ? 0 : 1)) * 30 - 90) * (Math.PI / 180);
          const isActive = label === activeLabel && phase >= 1;
          const isAvailable = available.includes(label);
          return (
            <motion.span
              key={`${minutesMode}-${label}`}
              className="absolute flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold"
              style={{
                left: SIZE / 2 - 2 + R * Math.cos(angle),
                top: SIZE / 2 - 2 + R * Math.sin(angle),
                marginLeft: -12,
                marginTop: -12,
              }}
              initial={reduced ? false : { opacity: 0, scale: 0.6 }}
              animate={{
                opacity: 1,
                scale: 1,
                backgroundColor: isActive
                  ? RED
                  : isAvailable
                    ? 'rgba(255,255,255,0.92)'
                    : 'rgba(255,255,255,0)',
                color: isActive ? '#ffffff' : isAvailable ? RED : 'rgba(255,255,255,0.4)',
              }}
              transition={{ duration: 0.3, delay: reduced ? 0 : i * 0.02 }}
            >
              {label}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Card 3: add your details ---------- */
function DetailsDemo({ reduced }: DemoProps) {
  const phase = usePhase(4, 1000, reduced);
  const fields = [
    { label: 'Name', value: 'Alex Morgan', show: phase >= 1 },
    { label: 'Email', value: 'alex@company.com', show: phase >= 2 },
  ];

  return (
    <div className="w-[230px] space-y-2.5">
      {fields.map((field) => (
        <div key={field.label}>
          <p className="mb-1 text-[10px] font-semibold text-white/50">{field.label}</p>
          <div className="relative h-8 overflow-hidden rounded-lg border border-white/15 bg-white/[0.04] px-2.5">
            <motion.span
              className="absolute inset-y-0 left-2.5 flex items-center whitespace-nowrap text-[12px] text-white"
              animate={{ clipPath: field.show ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
              transition={{ duration: reduced ? 0 : 0.6, ease: 'linear' }}
            >
              {field.value}
            </motion.span>
          </div>
        </div>
      ))}
      <motion.div
        className="mt-1 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold text-white"
        style={{ background: `linear-gradient(135deg, ${RED}, #64080f)` }}
        animate={{
          scale: phase === 3 && !reduced ? [1, 0.92, 1] : 1,
          opacity: phase >= 2 ? 1 : 0.45,
        }}
        transition={{ duration: 0.4 }}
      >
        {phase === 3 ? <Check size={12} /> : null}
        Schedule event
      </motion.div>
    </div>
  );
}

/* ---------- Card 4: the Meet invite arrives ---------- */
function InviteDemo({ reduced }: DemoProps) {
  const phase = usePhase(4, 1000, reduced);

  return (
    <div className="relative flex h-[130px] w-[240px] items-end justify-center">
      <motion.div
        className="absolute bottom-0 flex h-16 w-44 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]"
        animate={{ opacity: phase >= 1 ? 0.4 : 1 }}
      >
        <Mail size={26} className="text-white/40" />
      </motion.div>

      <motion.div
        className="absolute w-[230px] rounded-xl border border-red-500/35 bg-[#141416] p-3 shadow-[0_14px_40px_rgba(0,0,0,0.6)]"
        animate={{
          y: phase >= 1 ? -6 : 60,
          opacity: phase >= 1 ? 1 : 0,
          scale: phase >= 1 ? 1 : 0.9,
        }}
        transition={{ duration: reduced ? 0 : 0.6, ease: EASE }}
      >
        <div className="flex items-center gap-2">
          <motion.span
            className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/15 text-green-400"
            animate={{ scale: phase === 1 && !reduced ? [0.4, 1.2, 1] : 1 }}
            transition={{ duration: 0.5 }}
          >
            <Check size={13} strokeWidth={3} />
          </motion.span>
          <div>
            <p className="text-[11px] font-bold text-white">You&apos;re scheduled</p>
            <p className="text-[9px] text-white/45">Wed, 10:30 AM · 30 min</p>
          </div>
        </div>
        <motion.div
          className="mt-2.5 flex items-center gap-2 rounded-lg bg-white/[0.05] px-2.5 py-1.5"
          animate={{ opacity: phase >= 2 ? 1 : 0, x: phase >= 2 ? 0 : -8 }}
          transition={{ duration: reduced ? 0 : 0.4 }}
        >
          <Video size={13} className="text-sky-400" />
          <span className="text-[10px] text-sky-300">meet.google.com/abc-defg-hij</span>
        </motion.div>
        <motion.div
          className="mt-1.5 flex items-center gap-2 px-1"
          animate={{ opacity: phase >= 3 ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : 0.4 }}
        >
          <CalendarDays size={12} className="text-red-400" />
          <span className="text-[9px] text-white/50">Added to your calendar</span>
        </motion.div>
      </motion.div>
    </div>
  );
}

const STEPS = [
  {
    icon: CalendarDays,
    eyebrow: 'Step 1',
    title: 'Pick a day',
    body: 'Highlighted days are open for booking. Tap one to see the free times on that day.',
    Demo: DayDemo,
  },
  {
    icon: Clock3,
    eyebrow: 'Step 2',
    title: 'Choose a time on the clock',
    body: 'Pick AM or PM, tap a highlighted hour, then the minutes. Times are already in your own time zone.',
    Demo: TimeDemo,
  },
  {
    icon: UserRound,
    eyebrow: 'Step 3',
    title: 'Add your details',
    body: 'Enter your name and email, plus anything you want me to know before we talk. Then tap Schedule event.',
    Demo: DetailsDemo,
  },
  {
    icon: Video,
    eyebrow: 'Step 4',
    title: 'Get your Google Meet invite',
    body: 'A calendar invite with the Meet link lands in your inbox right away. Just join at the time you picked.',
    Demo: InviteDemo,
  },
] as const;

interface ScheduleGuideProps {
  onDone: () => void;
}

export default function ScheduleGuide({ onDone }: ScheduleGuideProps) {
  const reduced = useReducedMotion() ?? false;
  const [[index, direction], setIndex] = useState<[number, number]>([0, 1]);
  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const Demo = step.Demo;
  const Icon = step.icon;

  const go = (next: number) => {
    if (next < 0 || next >= STEPS.length) return;
    setIndex([next, next > index ? 1 : -1]);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setIndex(([i]) => [Math.min(i + 1, STEPS.length - 1), 1]);
      if (event.key === 'ArrowLeft') setIndex(([i]) => [Math.max(i - 1, 0), -1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <motion.div
      className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="region"
      aria-label="How booking works"
      data-lenis-prevent="true"
    >
      <motion.div
        className="relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-red-500/30 bg-[#0b0b0c] shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_60px_rgba(var(--brand-rgb),0.18)]"
        initial={{ y: 24, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="flex items-center justify-between px-5 pt-4">
          <span className="rounded-full border border-red-500/30 bg-red-600/10 px-2.5 py-1 text-[9px] font-mono uppercase tracking-[0.2em] text-red-300">
            How booking works
          </span>
          <button
            type="button"
            onClick={onDone}
            className="rounded-full px-3 py-1.5 text-[11px] font-medium text-white/50 transition-colors hover:bg-white/5 hover:text-white"
          >
            Skip
          </button>
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={index}
              custom={direction}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: direction * -48 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <div className="mx-5 mt-3 flex h-[190px] items-center justify-center rounded-xl border border-white/5 bg-[radial-gradient(circle_at_50%_0%,rgba(200,17,30,0.18),transparent_70%)]">
                <Demo reduced={reduced} />
              </div>

              <div className="px-6 pb-2 pt-5">
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600/15 text-red-400">
                    <Icon size={14} />
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
                    {step.eyebrow} of {STEPS.length}
                  </span>
                </div>
                <h4 className="text-lg font-semibold text-white">{step.title}</h4>
                <p className="mt-1.5 min-h-[60px] text-[13px] leading-relaxed text-white/60">
                  {step.body}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between px-6 pb-5 pt-2">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Guide steps">
            {STEPS.map((s, i) => (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Go to step ${i + 1}: ${s.title}`}
                onClick={() => go(i)}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: i === index ? 22 : 6,
                  background: i === index ? RED : 'rgba(255,255,255,0.2)',
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous step"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/60 transition-colors hover:border-white/25 hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onDone() : go(index + 1))}
              className="rounded-full bg-red-600 px-5 py-2.5 text-[12px] font-semibold text-white shadow-[0_8px_24px_rgba(var(--brand-rgb),0.35)] transition-colors hover:bg-red-500"
            >
              {isLast ? 'Got it, let’s book' : 'Next'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
