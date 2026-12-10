import { useRef, useState } from 'react';

export const cardCls =
  'bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] p-6 transition-all';

export const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 hover:border-slate-300 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition';

export const btnCls =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 hover:from-indigo-700 hover:to-violet-700 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none transition cursor-pointer';

export const errCls =
  'mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-medium text-rose-700';

export const okCls =
  'mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-medium text-emerald-800';



// Prevents double-clicks: Subsequent clicks while an action is in progress have no effect.
// A `useRef` is used to maintain a lock, as state updates may not register immediately if triggered in rapid succession.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  async function run(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await fn();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return { busy, run };
}