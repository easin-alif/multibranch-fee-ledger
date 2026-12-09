import { useRef, useState } from 'react';

export const inputCls = 'border rounded px-2 py-1 w-full';
export const btnCls = 'bg-blue-600 text-white rounded px-3 py-1 disabled:opacity-50 hover:bg-blue-700';
export const cardCls = 'bg-white rounded shadow p-4';
export const errCls = 'text-red-600 text-sm mt-2';
export const okCls = 'text-green-700 text-sm mt-2';

// Double-click আটকায়: কাজ চলার সময় দ্বিতীয়বার চাপলে কিছু হয় না।
// useRef দিয়ে lock রাখা হয়, কারণ state update দ্রুত দুবার চাপলে দেরিতে পৌঁছায়।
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