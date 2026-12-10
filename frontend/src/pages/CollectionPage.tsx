import { useEffect, useState } from 'react';
import { get, type Collection } from '../lib/api';
import { cardCls, errCls, inputCls } from '../lib/ui';
import { money, todayDhaka } from '../lib/format';

export default function CollectionPage({ branchId }: { branchId: number }) {
  const [date, setDate] = useState(todayDhaka());
  const [report, setReport] = useState<Collection | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!branchId) return;
    get<Collection>(`/branches/${branchId}/collections?date=${date}`)
      .then(r => { setReport(r); setErr(''); })
      .catch(e => { setReport(null); setErr((e as Error).message); });
  }, [branchId, date]);

  if (!branchId) {
    return (
      <section className={`${cardCls} text-center py-12`}>
        <p className="text-sm font-medium text-slate-600">First, select a branch from the top.</p>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <section className={cardCls}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Daily Collection Report</h2>
            <p className="text-xs text-slate-500 mt-0.5">Branch-wise summary of collections and reversals for the selected date</p>
          </div>
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5">
            <label className="text-xs font-semibold text-slate-600">Date (Dhaka):</label>
            <input
              className={`${inputCls} w-auto border-0 bg-transparent py-1 px-1.5 focus:ring-0`}
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
        </div>

        {err && <p className={errCls}>{err}</p>}

        {report && (
          <div className="grid sm:grid-cols-3 gap-4">
            <Stat
              label="Total Collection"
              value={money(report.totalCollected)}
              sub={`${report.paymentCount} payments`}
              icon="↓"
              accent="emerald"
            />
            <Stat
              label="Total Reversal"
              value={money(report.totalReversed)}
              sub={`${report.reversalCount} reversals`}
              icon="↺"
              accent="rose"
            />
            <Stat
              label="Net Collection"
              value={money(report.netCollection)}
              sub="Total Net Income"
              icon="৳"
              accent="indigo"
            />
          </div>
        )}

        <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 px-4 py-3 text-xs text-slate-600 leading-relaxed">
          <span className="font-bold text-indigo-600">ⓘ</span>
          <span>
            Reversal is recorded on the day it is reversed. Therefore, even if a reversal is made later, the report for the previous day will not be affected.
          </span>
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: string;
  accent: 'emerald' | 'rose' | 'indigo';
}) {
  const palette = {
    emerald: {
      card: 'border-emerald-200/80 bg-linear-to-br from-emerald-50/60 to-white',
      badge: 'bg-emerald-100 text-emerald-700',
      val: 'text-emerald-950',
    },
    rose: {
      card: 'border-rose-200/80 bg-linear-to-br from-rose-50/60 to-white',
      badge: 'bg-rose-100 text-rose-700',
      val: 'text-rose-950',
    },
    indigo: {
      card: 'border-indigo-200/80 bg-linear-to-br from-indigo-50/70 to-white',
      badge: 'bg-indigo-600 text-white',
      val: 'text-indigo-950',
    },
  }[accent];

  return (
    <div className={`rounded-2xl border p-5 shadow-2xs ${palette.card}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-600">{label}</p>
        <span className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm font-bold ${palette.badge}`}>
          {icon}
        </span>
      </div>
      <p className={`text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight ${palette.val}`}>{value}</p>
      {sub && <p className="text-xs font-medium text-slate-500 mt-1.5">{sub}</p>}
    </div>
  );
}