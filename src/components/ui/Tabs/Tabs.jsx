import React, { useState } from 'react';
import './Tabs.css';

const Tabs = ({ tabs, defaultTab = 0, onTabChange }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const handleTabChange = (index) => {
    setActiveTab(index);
    if (onTabChange) onTabChange(index);
  };

  return (
    <div className="tm-tabs-container">
      <div className="tm-tabs-header">
        {tabs.map((tab, index) => (
          <button
            key={`tab-${index}-${tab.title}`}
            className={`tm-tab-button ${activeTab === index ? 'active' : ''}`}
            onClick={() => handleTabChange(index)}
          >
            {tab.icon && <span className="tm-tab-icon">{tab.icon}</span>}
            {tab.title}
            {tab.badge && <span className="tm-tab-badge">{tab.badge}</span>}
          </button>
        ))}
      </div>
      <div className="tm-tabs-content">
        {tabs[activeTab] && tabs[activeTab].content}
      </div>
    </div>
  );
};

export default Tabs;