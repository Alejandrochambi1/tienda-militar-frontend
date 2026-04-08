import React from 'react';
import Navbar from '../components/layout/Navbar/Navbar';
import Footer from '../components/layout/Footer/Footer';
import './PublicLayout.css';

const PublicLayout = ({ children }) => {
  return (
    <div className="tm-public-layout">
      <Navbar isPublic={true} />
      <main className="tm-public-main">
        <div className="tm-public-container">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PublicLayout;