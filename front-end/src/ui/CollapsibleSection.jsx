import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';

const CollapsibleSection = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const toggleOpen = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="border border-gray-200 rounded-lg shadow-sm bg-white mb-4 overflow-hidden">
      <button
        className="w-full flex justify-between items-center p-4 text-lg font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus:bg-gray-50 transition-colors duration-200"
        onClick={toggleOpen}
      >
        <span>{title}</span>
        {isOpen ? (
          <FontAwesomeIcon icon={faChevronUp} className="h-5 w-5 text-gray-500" />
        ) : (
          <FontAwesomeIcon icon={faChevronDown} className="h-5 w-5 text-gray-500" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 border-t border-gray-200">
          {children}
        </div>
      )}
    </div>
  );
};

export default CollapsibleSection;