import { useEffect, useState } from 'react';
import { get, post, type Program, type Student } from '../lib/api';
import { btnCls, cardCls, errCls, inputCls, useAction } from '../lib/ui';
import { money } from '../lib/format';

export default function AdmissionPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [programId, setProgramId] = useState(0);
  const [courseIds, setCourseIds] = useState<number[]>([]);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [discount, setDiscount] = useState('0');
  const [result, setResult] = useState<Student | null>(null);
  const [err, setErr] = useState('');
  const { busy, run } = useAction();

  useEffect(() => {
    get<Program[]>('/programs').then(setPrograms).catch(e => setErr((e as Error).message));
  }, []);

  const program = programs.find(p => p.id === programId);

  const toggle = (id: number) =>
    setCourseIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));

  const save = () => run(async () => {
    setErr(''); setResult(null);
    try {
      const s = await post<Student>('/students', {
        name, mobile, programId, courseIds, discountPercent: Number(discount),
      });
      setResult(s);
      setName(''); setMobile(''); setCourseIds([]); setDiscount('0');
    } catch (e) {
      setErr((e as Error).message);
    }
  });

  return (
    <div className="space-y-4">
      <section className={cardCls}>
        <h2 className="font-semibold mb-3">নতুন ভর্তি</h2>
        <div className="grid md:grid-cols-2 gap-3">
          <input className={inputCls} placeholder="Student-এর নাম" value={name} onChange={e => setName(e.target.value)} />
          <input className={inputCls} placeholder="মোবাইল নম্বর" value={mobile} onChange={e => setMobile(e.target.value)} />
          <select
            className={inputCls}
            value={programId}
            onChange={e => { setProgramId(Number(e.target.value)); setCourseIds([]); }}
          >
            <option value={0}>Program বাছুন</option>
            {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input
            className={inputCls}
            type="number" min={0} max={100} step={0.01}
            placeholder="Discount %"
            value={discount}
            onChange={e => setDiscount(e.target.value)}
          />
        </div>

        {program && (
          <div className="mt-3">
            <p className="text-sm mb-1">Course বাছুন:</p>
            {program.courses.map(c => (
              <label key={c.id} className="flex gap-2 items-center py-1">
                <input type="checkbox" checked={courseIds.includes(c.id)} onChange={() => toggle(c.id)} />
                {c.name} ({money(c.fee)})
              </label>
            ))}
          </div>
        )}

        <button
          className={`${btnCls} mt-4`}
          disabled={busy || !programId || courseIds.length === 0}
          onClick={save}
        >
          ভর্তি করুন
        </button>
        {err && <p className={errCls}>{err}</p>}
      </section>

      {result && (
        <section className={cardCls}>
          <h2 className="font-semibold mb-2">ভর্তি সম্পন্ন: {result.name}</h2>
          <ul className="text-sm space-y-1">
            {result.courses.map(c => (
              <li key={c.courseId}>{c.name}: {money(c.feeSnapshot)}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm">মোট fee: {money(result.totalFee)}</p>
          <p className="text-sm">Discount ({result.discountPercent}%): {money(result.discountAmount)}</p>
          <p className="font-semibold">Payable: {money(result.payable)}</p>
        </section>
      )}
    </div>
  );
}