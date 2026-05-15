import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 lg:grid lg:grid-cols-[280px_1fr]">
      <Sidebar />
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
        <Outlet />
      </main>
    </div>
  );
}
