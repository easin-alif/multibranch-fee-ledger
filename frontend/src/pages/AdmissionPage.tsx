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

  // Live fee calculation preview
  const selectedCourses = program ? program.courses.filter(c => courseIds.includes(c.id)) : [];
  const totalFee = selectedCourses.reduce((sum, c) => sum + c.fee, 0);
  const pct = Math.min(100, Math.max(0, Number(discount) || 0));
  const discountAmount = Math.round((totalFee * pct) / 100);
  const payable = Math.max(0, totalFee - discountAmount);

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
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Admission Form */}
        <section className={`${cardCls} lg:col-span-2`}>
          <div className="flex items-start gap-3.5 border-b border-slate-100 pb-4 mb-6">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
              +
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">New Admission</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Student information, Program and Course selection
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Step 1: Student Info */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-3">
                1. Student Information
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Student Name
                  </label>
                  <input
                    className={inputCls}
                    placeholder="e.g., Md Easin Alif"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    className={inputCls}
                    placeholder="01XXXXXXXXX"
                    value={mobile}
                    onChange={e => setMobile(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Program & Discount */}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-3">
                2. Program and Discount
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Program
                  </label>
                  <select
                    className={inputCls}
                    value={programId}
                    onChange={e => { setProgramId(Number(e.target.value)); setCourseIds([]); }}
                  >
                    <option value={0}>Select Program</option>
                    {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Discount (%)
                  </label>
                  <input
                    className={inputCls}
                    type="number" min={0} max={100} step={0.01}
                    placeholder="0"
                    value={discount}
                    onChange={e => setDiscount(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Course Selection */}
            {program ? (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                    3. Course Selection ({program.name})
                  </p>
                  <span className="text-xs font-medium text-slate-500">
                    {courseIds.length} / {program.courses.length} Selected
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {program.courses.map(c => {
                    const checked = courseIds.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm cursor-pointer transition ${
                          checked
                            ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/15'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            checked={checked}
                            onChange={() => toggle(c.id)}
                          />
                          <span className={`truncate ${checked ? 'font-semibold text-indigo-950' : 'text-slate-700'}`}>
                            {c.name}
                          </span>
                        </span>
                        <span className={`shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold ${
                          checked ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {money(c.fee)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                Select a Program from above to view the Course list
              </div>
            )}
          </div>

          {err && <p className={errCls}>{err}</p>}
        </section>

        {/* Right Column: Live Fee Summary & Submit */}
        <aside className={`${cardCls} lg:sticky lg:top-32 bg-linear-to-b from-white to-slate-50/70`}>
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
            <h3 className="text-sm font-bold text-slate-900">Fee Summary</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              Live Preview
            </span>
          </div>

          {selectedCourses.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center leading-relaxed">
              Select a Program and Courses to view the total fee and payable amount.
            </p>
          ) : (
            <ul className="space-y-2 text-xs border-b border-slate-200/80 pb-3.5 mb-3.5">
              {selectedCourses.map(c => (
                <li key={c.id} className="flex justify-between text-slate-600">
                  <span className="truncate pr-2">{c.name}</span>
                  <span className="font-semibold text-slate-800 shrink-0">{money(c.fee)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Total Fee</span>
              <span className="font-medium text-slate-900">{money(totalFee)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount ({pct}%)</span>
              <span className="font-medium text-emerald-600">- {money(discountAmount)}</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 flex items-baseline justify-between">
              <span className="text-sm font-bold text-slate-900">Payable</span>
              <span className="text-2xl font-extrabold tracking-tight text-indigo-700">
                {money(payable)}
              </span>
            </div>
          </div>

          <button
            className={`${btnCls} w-full mt-5`}
            disabled={busy || !programId || courseIds.length === 0}
            onClick={save}
          >
            {busy ? 'Saving...' : 'Complete admission'}
          </button>
        </aside>
      </div>

      {/* Confirmed Admission Receipt Card */}
      {result && (
        <section className={`${cardCls} border-emerald-300/80 bg-linear-to-r from-emerald-50/70 via-white to-teal-50/40`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-100 pb-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
                ✓
              </div>
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Admission Completed Successfully
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">{result.name}</h2>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-medium text-slate-500">মোট Payable</span>
              <p className="text-2xl font-extrabold text-emerald-700">{money(result.payable)}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/70 bg-white px-3.5">
              {result.courses.map(c => (
                <li key={c.courseId} className="flex justify-between py-2.5 text-slate-700">
                  <span>{c.name}</span>
                  <span className="font-semibold text-slate-900">{money(c.feeSnapshot)}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl border border-slate-200/70 bg-white p-3.5 space-y-1.5 flex flex-col justify-center">
              <div className="flex justify-between text-slate-600">
                <span>Total Fee</span>
                <span>{money(result.totalFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount ({result.discountPercent}%)</span>
                <span>- {money(result.discountAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-1.5 border-t border-slate-100">
                <span>Payable</span>
                <span>{money(result.payable)}</span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}