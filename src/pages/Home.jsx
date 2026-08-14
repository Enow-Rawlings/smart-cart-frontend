import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name} 👋</h1>
      <p className="text-slate-500 mt-2">This is a placeholder — the real homepage comes next.</p>
      <button
        onClick={logout}
        className="mt-6 px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium"
      >
        Log Out
      </button>
    </div>
  );
}