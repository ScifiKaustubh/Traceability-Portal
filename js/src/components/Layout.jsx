import React from 'react';
import './Layout.css';
import NavigationBar from './NavigationBar';
import Header from './Header';

const Layout = ({ children }) => {
  return (
    <div className="layout-container">
      <NavigationBar />
      <div className="layout-content">
        <Header />
        <main className="layout-main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;