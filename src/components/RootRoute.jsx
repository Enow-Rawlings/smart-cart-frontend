import { useAuth } from '../context/AuthContext';
import Landing from '../pages/Landing';
import Homepage from '../pages/Homepage';

export default function RootRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        Loading…
      </div>
    );
  }

  return user ? <Homepage /> : <Landing />;
}