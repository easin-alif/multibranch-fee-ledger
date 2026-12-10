import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { get, post, type Payment, type Student } from '../lib/api';
import { btnCls, cardCls, errCls, inputCls, okCls, useAction } from '../lib/ui';
import { dhakaDateTime, money } from '../lib/format';

export default function StudentsPage({ branchId = 1 }: { branchId?: number }) {
  const [q, setQ] = useState('');
  const [list, setList] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      get<Student[]>(`/students${q ? `?q=${encodeURIComponent(q)}` : ''}`)
        .then(data => { setList(data); setErr(''); })
        .catch(e => setErr((e as Error).message));
    }, 300);
    return () => clearTimeout(t);
  }, [q, refresh]);

  if (selectedId !== null) {
    return (
      <StudentDetail
        id={selectedId}
        branchId={branchId}
        onBack={() => setSelectedId(null)}
        onChanged={() => setRefresh(r => r + 1)}
      />
    );
  }

  return (
    <section className={cardCls}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-900">Student List</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {list.length} students
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Click on any student to view detailed ledger and payment information
          </p>
        </div>
        <div className="sm:w-72">
          <input
            className={inputCls}
            placeholder="🔍 Search by name or mobile..."
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>
      </div>

      {err && <p className={errCls}>{err}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200/80">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-4">Student</th>
              <th className="py-3.5 px-4">Program</th>
              <th className="py-3.5 px-4 text-right">Payable</th>
              <th className="py-3.5 px-4 text-right">Deposit</th>
              <th className="py-3.5 px-4 text-right">Due Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {list.map(s => (
              <tr
                key={s.id}
                className="group cursor-pointer hover:bg-indigo-50/40 transition"
                onClick={() => setSelectedId(s.id)}
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition">
                      {s.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 group-hover:text-indigo-700 transition">
                        {s.name}
                      </p>
                      <p className="text-xs font-mono text-slate-500">{s.mobile}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {s.programName}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                  {money(s.payable)}
                </td>
                <td className="py-3.5 px-4 text-right font-semibold text-emerald-700">
                  {money(s.paid)}
                </td>
                <td className="py-3.5 px-4 text-right">
                  {s.due > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                      {money(s.due)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      Paid
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {list.length === 0 && !err && (
        <p className="text-sm text-slate-500 text-center py-10">No students found.</p>
      )}
    </section>
  );
}

function StudentDetail({
  id,
  branchId,
  onBack,
  onChanged,
}: {
  id: number;
  branchId: number;
  onBack: () => void;
  onChanged: () => void;
}) {
  const [student, setStudent] = useState<Student | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [err, setErr] = useState('');

  const load = () =>
    Promise.all([get<Student>(`/students/${id}`), get<Payment[]>(`/students/${id}/payments`)])
      .then(([s, p]) => { setStudent(s); setPayments(p); setErr(''); })
      .catch(e => setErr((e as Error).message));

  useEffect(() => { load(); }, [id]);

  const after = () => { load(); onChanged(); };

  if (!student) {
    return (
      <section className={cardCls}>
        <button
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800 mb-3 cursor-pointer"
          onClick={onBack}
        >
          ← Back to list
        </button>
        {err ? <p className={errCls}>{err}</p> : <p className="text-sm text-slate-500">Loading...</p>}
      </section>
    );
  }

  const paidRatio = student.payable > 0 ? Math.min(100, Math.round((student.paid / student.payable) * 100)) : 100;

  return (
    <div className="space-y-6">
      <section className={cardCls}>
        <button
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 text-xs font-semibold text-slate-700 mb-4 transition cursor-pointer"
          onClick={onBack}
        >
          ← Back to list
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-linear-to-br from-indigo-600 to-violet-600 text-white font-bold text-lg flex items-center justify-center shadow-xs">
              {student.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{student.name}</h2>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {student.mobile} · <span className="text-indigo-600">{student.programName}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-rose-50/80 border border-rose-200/80 px-4 py-2.5 text-right">
            <span className="text-[11px] uppercase tracking-wider text-rose-600 font-bold">Current Due</span>
            <p className="text-xl font-extrabold text-rose-700">{money(student.due)}</p>
          </div>
        </div>

        {/* Payment Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
            <span>Payment Progress ({paidRatio}%)</span>
            <span>{money(student.paid)} / {money(student.payable)}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-linear-to-r from-emerald-500 to-teal-500 transition-all"
              style={{ width: `${paidRatio}%` }}
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-5">
          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Course</th>
                  <th className="py-2.5 px-4 text-right">Admission Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {student.courses.map(c => (
                  <tr key={c.courseId}>
                    <td className="py-2.5 px-4 text-slate-800">{c.name}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-slate-900">{money(c.feeSnapshot)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-sm space-y-2 flex flex-col justify-center">
            <div className="flex justify-between text-slate-600">
              <span>Total Fee</span>
              <span>{money(student.totalFee)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Discount ({student.discountPercent}%)</span>
              <span>- {money(student.discountAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-800 font-semibold">
              <span>Payable</span>
              <span>{money(student.payable)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Total Deposit</span>
              <span>{money(student.paid)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-rose-700 pt-2 border-t border-slate-200">
              <span>Due</span>
              <span>{money(student.due)}</span>
            </div>
          </div>
        </div>
      </section>

      <PayForm studentId={student.id} branchId={branchId} due={student.due} onDone={after} />

      <section className={cardCls}>
        <h3 className="text-base font-bold text-slate-900 mb-3">All Payments and Reversals</h3>
        {payments.length === 0 && (
          <p className="text-sm text-slate-500 py-4 text-center">No payments found.</p>
        )}
        {payments.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Receipt No</th>
                  <th className="py-2.5 px-4">Amount</th>
                  <th className="py-2.5 px-4">Time</th>
                  <th className="py-2.5 px-4 text-right">Status / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {payments.map(p => (
                  <tr key={p.id} className="align-top">
                    <td className="py-3 px-4 font-mono text-xs font-bold text-slate-800">{p.receiptNo}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{money(p.amount)}</td>
                    <td className="py-3 px-4 text-slate-600 text-xs">{dhakaDateTime(p.receivedAt)}</td>
                    <td className="py-3 px-4 text-right">
                      {p.reversedAt ? (
                        <div className="inline-block text-left rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">Reversed:</span> {dhakaDateTime(p.reversedAt)}
                          <br />
                          <span>Reason: {p.reverseReason}</span>
                        </div>
                      ) : (
                        <ReverseButton paymentId={p.id} onDone={after} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function PayForm({
  studentId,
  branchId,
  due,
  onDone,
}: {
  studentId: number;
  branchId: number;
  due: number;
  onDone: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [when, setWhen] = useState('');
  const [key, setKey] = useState(() => crypto.randomUUID());
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const { busy, run } = useAction();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      setErr(''); setMsg('');
      try {
        const p = await post<Payment>(`/students/${studentId}/payments`, {
          branchId,
          amount: Number(amount),
          idempotencyKey: key,
          receivedAt: when ? new Date(when).toISOString() : null,
        });
        setMsg(`Money paid. Receipt No: ${p.receiptNo}`);
        setAmount(''); setWhen('');
        setKey(crypto.randomUUID());
        onDone();
      } catch (e) {
        setErr((e as Error).message);
      }
    });
  };

  return (
    <section className={cardCls}>
      <h3 className="text-base font-bold text-slate-900 mb-3">Pay Money</h3>
      <form onSubmit={submit} className="flex flex-wrap gap-3 items-end">
        <label className="text-xs font-semibold text-slate-700 flex-1 min-w-37.5">
          <span className="block mb-1.5">Amount</span>
          <input
            className={inputCls}
            type="number" min={1} max={due}
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </label>
        <label className="text-xs font-semibold text-slate-700 flex-1 min-w-50">
          <span className="block mb-1.5">Time (Optional)</span>
          <input
            className={inputCls}
            type="datetime-local"
            value={when}
            onChange={e => setWhen(e.target.value)}
          />
        </label>
        <button className={btnCls} disabled={busy || due <= 0} type="submit">
          {busy ? 'Processing...' : 'Pay Money'}
        </button>
      </form>
      {due <= 0 && <p className="text-xs text-slate-500 mt-3">এই student-এর কোনো বাকি নেই।</p>}
      {err && <p className={errCls}>{err}</p>}
      {msg && <p className={okCls}>{msg}</p>}
    </section>
  );
}

function ReverseButton({ paymentId, onDone }: { paymentId: number; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const { busy, run } = useAction();

  const doReverse = () => run(async () => {
    setErr('');
    try {
      await post(`/payments/${paymentId}/reversal`, { reason });
      setOpen(false); setReason('');
      onDone();
    } catch (e) {
      setErr((e as Error).message);
    }
  });

  if (!open) {
    return (
      <button
        type="button"
        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
        onClick={() => setOpen(true)}
      >
        Reverse
      </button>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap gap-1.5 items-center justify-end">
        <input
          className={`${inputCls} w-44 py-1.5 text-xs`}
          placeholder="Reason (at least 3 characters)"
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
        <button
          type="button"
          className="rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-45"
          disabled={busy}
          onClick={doReverse}
        >
          Confirm
        </button>
        <button
          type="button"
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          onClick={() => setOpen(false)}
        >
          Cancel
        </button>
      </div>
      {err && <span className="text-xs text-rose-600">{err}</span>}
    </div>
  );
}