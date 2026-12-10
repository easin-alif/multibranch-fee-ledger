import { useEffect, useState } from 'react';
import { get, type Branch } from './lib/api';
import { errCls } from './lib/ui';
import SetupPage from './pages/SetupPage';
import AdmissionPage from './pages/AdmissionPage';
import StudentsPage from './pages/StudentsPage';
import CollectionPage from './pages/CollectionPage';

const TABS = [
  { key: 'admission', label: 'Admission' },
  { key: 'students', label: 'Students' },
  { key: 'collection', label: 'Collection' },
  { key: 'setup', label: 'Setup (admin)' },
] as const;

type Tab = (typeof TABS)[number]['key'];

export default function App() {
  const [tab, setTab] = useState<Tab>('admission');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchId, setBranchId] = useState(0);
  const [error, setError] = useState('');

  async function loadBranches() {
    try {
      const list = await get<Branch[]>('/branches');
      setBranches(list);
      setBranchId(prev => prev || list[0]?.id || 0);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }

  useEffect(() => {
    loadBranches();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-800">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Title & Badge */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-linear-to-br from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center text-white font-bold text-base shadow-sm shadow-indigo-500/25">
              ৳
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight bg-linear-to-r from-slate-900 via-indigo-950 to-indigo-700 bg-clip-text text-transparent truncate">
                  Student Fee ও Due Ledger
                </h1>
                <span className="hidden md:inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  SaaS Ledger
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-500 truncate">
                Admission, Payment Receipts &amp; Daily Branch Collection
              </p>
            </div>
          </div>

          {/* Right Side: Branch Switcher Pill */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-slate-500">Branch</span>
            <div className="relative">
              <select
                aria-label="Branch"
                value={branchId}
                onChange={e => setBranchId(Number(e.target.value))}
                className="appearance-none rounded-xl border border-slate-200 bg-slate-50 hover:bg-white pl-3.5 pr-9 py-2 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition cursor-pointer"
              >
                {branches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.code} - {b.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400 text-xs">
                ▾
              </span>
            </div>
          </div>
        </div>

        {/* Segmented Navigation Tabs */}
        <div className="border-t border-slate-100 bg-slate-50/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2">
            <nav className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 p-1">
              {TABS.map(item => {
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-white text-indigo-700 font-semibold shadow-xs ring-1 ring-slate-200/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Page Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {error && <div className={`${errCls} mb-4`}>{error}</div>}

        {tab === 'admission' && <AdmissionPage />}
        {tab === 'students' && <StudentsPage branchId={branchId} />}
        {tab === 'collection' && <CollectionPage branchId={branchId} />}
        {tab === 'setup' && <SetupPage onBranchesChanged={loadBranches} />}
      </main>
    </div>
  );
}