import { useEffect, useState } from 'react';
import { get, type Branch } from './lib/api';
import { inputCls } from './lib/ui';
import SetupPage from './pages/SetupPage';
import AdmissionPage from './pages/AdmissionPage';
import StudentsPage from './pages/StudentsPage';
import CollectionPage from './pages/CollectionPage';

const TABS = [
  { key: 'admission', label: 'ভর্তি' },
  { key: 'students', label: 'Student তালিকা' },
  { key: 'collection', label: 'দৈনিক collection' },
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
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4 flex flex-wrap gap-4 items-center justify-between">
        <h1 className="text-xl font-bold">Student Fee ও Due Ledger</h1>
        <label className="flex items-center gap-2">
          <span>Branch:</span>
          <select
            className={inputCls + ' w-auto'}
            value={branchId}
            onChange={e => setBranchId(Number(e.target.value))}
          >
            {branches.length === 0 && <option value={0}>— কোনো branch নেই —</option>}
            {branches.map(b => (
              <option key={b.id} value={b.id}>{b.code} - {b.name}</option>
            ))}
          </select>
        </label>
      </header>

      <nav className="flex gap-2 p-4 flex-wrap">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-1 rounded ${tab === t.key ? 'bg-blue-600 text-white' : 'bg-white'}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="p-4 max-w-5xl mx-auto">
        {error && <p className="text-red-600 mb-4">{error}</p>}
        {tab === 'setup' && <SetupPage onBranchesChanged={loadBranches} />}
        {tab === 'admission' && <AdmissionPage />}
        {tab === 'students' && <StudentsPage branchId={branchId} />}
        {tab === 'collection' && <CollectionPage branchId={branchId} />}
      </main>
    </div>
  );
}