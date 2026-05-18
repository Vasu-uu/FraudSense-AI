import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const DashboardLayout = () => {
  return (
    <div className="app-container">
      <div className="cyber-bg">
        <div className="cyber-grid" />
      </div>
      <Sidebar />
      <main className="content-wrapper" style={{ padding: '2rem' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
