// ui/CustomTabs.jsx
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

function CustomTabs({ tabs }) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.label || '');

  const [searchParams, setSearchParams] = useSearchParams();
  const defaultTab = tabs[0]?.label || '';
  const tabFromQuery = searchParams.get('tab');

  // Sync tab from query string on first render
  useEffect(() => {
    if (tabFromQuery && tabs.some(t => t.label === tabFromQuery)) {
      setActiveTab(tabFromQuery);
    } else {
      setSearchParams({ tab: defaultTab });
    }
  }, [tabFromQuery, defaultTab, tabs, setSearchParams]);

  // When tab changes, update query string
  const handleTabClick = (label) => {
    setActiveTab(label);
    setSearchParams({ tab: label });
  };

  return (
    <div>
      {/* Tab Navigation */}
      <div className="mb-4 border-b">
        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => handleTabClick(tab.label)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.label
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              {tab.label} {tab.count !== undefined ? `(${tab.count})` : ''}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {tabs.map((tab) => (
          <div key={tab.label} className={activeTab === tab.label ? '' : 'hidden'}>
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}

export default CustomTabs;