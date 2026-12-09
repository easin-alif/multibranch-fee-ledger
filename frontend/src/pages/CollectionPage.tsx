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

  if (!branchId) return <p>প্রথমে উপরে থেকে একটা branch বাছুন।</p>;

  return (
    <section className={cardCls}>
      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm">তারিখ (Dhaka):</label>
        <input className={inputCls + ' w-auto'} type="date" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {err && <p className={errCls}>{err}</p>}

      {report && (
        <div className="grid md:grid-cols-2 gap-3">
          <Stat label="মোট জমা" value={money(report.totalCollected)} sub={`${report.paymentCount}টি payment`} />
          <Stat label="মোট reverse" value={money(report.totalReversed)} sub={`${report.reversalCount}টি reversal`} />
          <Stat label="নিট collection" value={money(report.netCollection)} />
        </div>
      )}
      <p className="text-xs text-gray-500 mt-4">
        Reversal গোনা হয় যেদিন reverse করা হয়েছে সেদিন। তাই পরে reverse করলেও আগের দিনের report বদলায় না।
      </p>
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border rounded p-3">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  );
}