import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar/Navbar';
import Sidebar from '../components/layout/Sidebar/Sidebar';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="tm-admin-layout">
      <Navbar isPublic={false} onMenuClick={toggleSidebar} isMobile={isMobile} />
      <div className="tm-admin-container">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} isMobile={isMobile} />
        <main 
          className={`tm-admin-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}
          style={{
            marginLeft: !isMobile && sidebarOpen ? '250px' : isMobile ? '0' : '70px',
            width: !isMobile && sidebarOpen ? 'calc(100% - 250px)' : isMobile ? '100%' : 'calc(100% - 70px)'
          }}
        >
          <div className="tm-admin-content">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;