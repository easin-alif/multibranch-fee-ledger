import { useEffect, useState } from 'react';
import { get, patch, post, type Branch, type Program } from '../lib/api';
import { btnCls, cardCls, errCls, inputCls, okCls, useAction } from '../lib/ui';
import { money } from '../lib/format';

export default function SetupPage({
  onBranchesChanged,
}: {
  onBranchesChanged: () => void | Promise<void>;
}) {
  const [version, setVersion] = useState(0);
  return (
    <div className="space-y-6">
      <BranchForm onDone={onBranchesChanged} />
      <ProgramForm onDone={() => setVersion(v => v + 1)} />
      <FeeEditor version={version} />
    </div>
  );
}

function BranchForm({ onDone }: { onDone: () => void | Promise<void> }) {
  const [list, setList] = useState<Branch[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const { busy, run } = useAction();

  const load = () =>
    get<Branch[]>('/branches')
      .then(setList)
      .catch(e => setErr((e as Error).message));

  useEffect(() => {
    load();
  }, []);

  const save = () =>
    run(async () => {
      setErr('');
      setMsg('');
      try {
        await post('/branches', { code, name });
        setMsg('Branch has been created.');
        setCode('');
        setName('');
        await load();
        await onDone();
      } catch (e) {
        setErr((e as Error).message);
      }
    });

  return (
    <section className={cardCls}>
      <div className="border-b border-slate-100 pb-3.5 mb-4">
        <h2 className="text-lg font-bold text-slate-900">Create Branch</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Add a new branch and provide a 4-digit code for the receipt serial.
        </p>
      </div>

      <div className="grid sm:grid-cols-[180px_1fr_auto] gap-3">
        <input
          className={inputCls}
          placeholder="Code (e.g., 0101)"
          value={code}
          onChange={e => setCode(e.target.value)}
        />
        <input
          className={inputCls}
          placeholder="Branch Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button className={btnCls} disabled={busy} onClick={save}>
          Add Branch
        </button>
      </div>

      {err && <p className={errCls}>{err}</p>}
      {msg && <p className={okCls}>{msg}</p>}

      {list.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
          {list.map(b => (
            <span
              key={b.id}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              <span className="font-mono font-bold text-indigo-600">{b.code}</span>
              <span>{b.name}</span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

function ProgramForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [courses, setCourses] = useState([{ name: '', fee: '' }]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const { busy, run } = useAction();

  const updateCourse = (i: number, field: 'name' | 'fee', value: string) =>
    setCourses(cs => cs.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)));

  const removeCourse = (i: number) =>
    setCourses(cs => (cs.length > 1 ? cs.filter((_, idx) => idx !== i) : cs));

  const save = () =>
    run(async () => {
      setErr('');
      setMsg('');
      try {
        await post('/programs', {
          name,
          courses: courses.map(c => ({ name: c.name, fee: Number(c.fee) })),
        });
        setMsg('Program has been created.');
        setName('');
        setCourses([{ name: '', fee: '' }]);
        onDone();
      } catch (e) {
        setErr((e as Error).message);
      }
    });

  return (
    <section className={cardCls}>
      <div className="border-b border-slate-100 pb-3.5 mb-4">
        <h2 className="text-lg font-bold text-slate-900">Create Program (with courses)</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Add one or more courses and their respective fees under a program
        </p>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Program Name
        </label>
        <input
          className={inputCls}
          placeholder="e.g., Full-Stack Web Engineering"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      <div className="space-y-2.5">
        <label className="block text-xs font-semibold text-slate-700">Courses</label>
        {courses.map((c, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-2.5">
            <input
              className={inputCls}
              placeholder="Course Name"
              value={c.name}
              onChange={e => updateCourse(i, 'name', e.target.value)}
            />
            <input
              className={`${inputCls} sm:w-44`}
              type="number"
              min={0}
              placeholder="Fee"
              value={c.fee}
              onChange={e => updateCourse(i, 'fee', e.target.value)}
            />
            {courses.length > 1 && (
              <button
                type="button"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer"
                onClick={() => removeCourse(i)}
              >
                Delete
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-slate-100">
        <button
          type="button"
          className="rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition cursor-pointer"
          onClick={() => setCourses(cs => [...cs, { name: '', fee: '' }])}
        >
          + Add Course
        </button>
        <button className={btnCls} disabled={busy} onClick={save}>
          {busy ? 'Saving...' : 'Save Program'}
        </button>
      </div>

      {err && <p className={errCls}>{err}</p>}
      {msg && <p className={okCls}>{msg}</p>}
    </section>
  );
}

function FeeEditor({ version }: { version: number }) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [fees, setFees] = useState<Record<number, string>>({});
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const { busy, run } = useAction();

  useEffect(() => {
    get<Program[]>('/programs')
      .then(list => {
        setPrograms(list);
        setFees(
          Object.fromEntries(
            list.flatMap(p => p.courses.map((c): [number, string] => [c.id, String(c.fee)]))
          )
        );
      })
      .catch(e => setErr((e as Error).message));
  }, [version]);

  const saveFee = (courseId: number) =>
    run(async () => {
      setErr('');
      setMsg('');
      try {
        await patch(`/courses/${courseId}`, { fee: Number(fees[courseId]) });
        setMsg('Fee has been updated. The changes will only apply to new students; existing students will retain their original fee structure.');
      } catch (e) {
        setErr((e as Error).message);
      }
    });

  return (
    <section className={cardCls}>
      <div className="border-b border-slate-100 pb-3.5 mb-4">
        <h2 className="text-lg font-bold text-slate-900">Update Course Fee</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Any changes to current course fees will only affect new admissions; the status of existing students will remain unchanged.
        </p>
      </div>

      <div className="space-y-4">
        {programs.map(p => (
          <div
            key={p.id}
            className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <p className="text-sm font-bold text-slate-900 mb-3">{p.name}</p>
            <div className="space-y-2.5">
              {p.courses.map(c => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-slate-200/70 px-3.5 py-2.5"
                >
                  <div>
                    <span className="text-sm font-semibold text-slate-800">{c.name}</span>
                    <span className="ml-2.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Current: {money(c.fee)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      className={`${inputCls} w-32 py-1.5`}
                      type="number"
                      min={0}
                      value={fees[c.id] ?? ''}
                      onChange={e => setFees({ ...fees, [c.id]: e.target.value })}
                    />
                    <button
                      className={`${btnCls} py-1.5 px-3.5 text-xs`}
                      disabled={busy}
                      onClick={() => saveFee(c.id)}
                    >
                      Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {err && <p className={errCls}>{err}</p>}
      {msg && <p className={okCls}>{msg}</p>}
    </section>
  );
}