import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import CreateInvoice from '../pages/CreateInvoice';
import CreateClient from '../pages/CreateClient';
import { useStore } from '../store/useStore';

export default function DashboardLayout() {
  const { isCreateInvoiceOpen, isCreateClientOpen } = useStore();
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="ml-64 p-8 relative">
        {isCreateInvoiceOpen ? (
          <div className="absolute inset-0 bg-background z-10 p-8 min-h-screen overflow-auto">
            <CreateInvoice />
          </div>
        ) : isCreateClientOpen ? (
          <div className="absolute inset-0 bg-background z-10 p-8 min-h-screen overflow-auto">
            <CreateClient />
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}
