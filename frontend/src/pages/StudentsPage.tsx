import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { get, post, type Payment, type Student } from '../lib/api';
import { btnCls, cardCls, errCls, inputCls, okCls, useAction } from '../lib/ui';
import { dhakaDateTime, money } from '../lib/format';

export default function StudentsPage() {
  const [q, setQ] = useState('');
  const [list, setList] = useState<Student[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [err, setErr] = useState('');
  const [refresh, setRefresh] = useState(0);

  // Search-এ প্রতিবার টাইপে request না গিয়ে ৩০০ms পরে যাবে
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
      <input
        className={inputCls}
        placeholder="নাম বা মোবাইল দিয়ে খুঁজুন"
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      {err && <p className={errCls}>{err}</p>}
      <table className="w-full mt-3 text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-1">নাম</th><th>মোবাইল</th><th>Program</th>
            <th>Payable</th><th>জমা</th><th>Due</th>
          </tr>
        </thead>
        <tbody>
          {list.map(s => (
            <tr key={s.id} className="border-b cursor-pointer hover:bg-gray-50" onClick={() => setSelectedId(s.id)}>
              <td className="py-1">{s.name}</td>
              <td>{s.mobile}</td>
              <td>{s.programName}</td>
              <td>{money(s.payable)}</td>
              <td>{money(s.paid)}</td>
              <td className="font-semibold">{money(s.due)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {list.length === 0 && !err && <p className="text-sm mt-3">কোনো student পাওয়া যায়নি।</p>}
    </section>
  );
}

function StudentDetail({ id, branchId, onBack, onChanged }: { id: number; onBack: () => void; onChanged: () => void }) {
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
        <button className="text-blue-600 underline mb-2" onClick={onBack}>← তালিকায় ফিরুন</button>
        {err ? <p className={errCls}>{err}</p> : <p>লোড হচ্ছে...</p>}
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <section className={cardCls}>
        <button className="text-blue-600 underline mb-2" onClick={onBack}>← তালিকায় ফিরুন</button>
        <h2 className="font-semibold text-lg">{student.name}</h2>
        <p className="text-sm">{student.mobile} · {student.programName}</p>

        <table className="w-full mt-3 text-sm">
          <thead>
            <tr className="text-left border-b"><th className="py-1">Course</th><th>ভর্তির সময়ের fee</th></tr>
          </thead>
          <tbody>
            {student.courses.map(c => (
              <tr key={c.courseId} className="border-b">
                <td className="py-1">{c.name}</td><td>{money(c.feeSnapshot)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 text-sm space-y-1">
          <p>মোট fee: {money(student.totalFee)}</p>
          <p>Discount ({student.discountPercent}%): {money(student.discountAmount)}</p>
          <p>Payable: {money(student.payable)}</p>
          <p>মোট জমা: {money(student.paid)}</p>
          <p className="font-semibold text-red-700">Due: {money(student.due)}</p>
        </div>
      </section>

      <PayForm studentId={student.id} branchId={branchId} due={student.due} onDone={after} />

      <section className={cardCls}>
        <h3 className="font-semibold mb-2">সব payment ও reversal</h3>
        {payments.length === 0 && <p className="text-sm">এখনও কোনো payment নেই।</p>}
        <table className="w-full text-sm">
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-b align-top">
                <td className="py-2">{p.receiptNo}</td>
                <td>{money(p.amount)}</td>
                <td>{dhakaDateTime(p.receivedAt)}</td>
                <td>
                  {p.reversedAt ? (
                    <span className="text-gray-500">
                      Reversed {dhakaDateTime(p.reversedAt)}<br />কারণ: {p.reverseReason}
                    </span>
                  ) : (
                    <ReverseButton paymentId={p.id} onDone={after} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function PayForm({ studentId, branchId, due, onDone }: { studentId: number; due: number; onDone: () => void }) {
  const [amount, setAmount] = useState('');
  const [when, setWhen] = useState('');
  // Idempotency key: সফল না হওয়া পর্যন্ত একই থাকে, তাই retry করলে duplicate হয় না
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
        setMsg(`টাকা নেওয়া হয়েছে। রসিদ নম্বর: ${p.receiptNo}`);
        setAmount(''); setWhen('');
        setKey(crypto.randomUUID());   // সফল হলে নতুন key
        onDone();
      } catch (e) {
        setErr((e as Error).message);  // ব্যর্থ হলে key রাখা হয়, retry নিরাপদ
      }
    });
  };

  return (
    <section className={cardCls}>
      <h3 className="font-semibold mb-2">টাকা নাও</h3>
      <form onSubmit={submit} className="flex flex-wrap gap-2 items-end">
        <label className="text-sm">
          অঙ্ক
          <input className={inputCls} type="number" min={1} max={due} value={amount} onChange={e => setAmount(e.target.value)} required />
        </label>
        <label className="text-sm">
          সময় (ঐচ্ছিক)
          <input className={inputCls} type="datetime-local" value={when} onChange={e => setWhen(e.target.value)} />
        </label>
        <button className={btnCls} disabled={busy || due <= 0} type="submit">টাকা নাও</button>
      </form>
      {due <= 0 && <p className="text-sm mt-2">এই student-এর কোনো বাকি নেই।</p>}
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
    return <button className="text-red-600 underline" onClick={() => setOpen(true)}>Reverse</button>;
  }

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <input className={inputCls} placeholder="কারণ (অন্তত ৩ অক্ষর)" value={reason} onChange={e => setReason(e.target.value)} />
      <button className={btnCls} disabled={busy} onClick={doReverse}>নিশ্চিত</button>
      <button className="underline" onClick={() => setOpen(false)}>বাতিল</button>
      {err && <span className={errCls}>{err}</span>}
    </div>
  );
}