import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';

const CollapsibleSection = ({ title, children, defaultOpen = false, flagColor }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const toggleOpen = () => {
        setIsOpen(!isOpen);
    };

    const buttonStyle = {
        backgroundColor: flagColor || 'white', // Default to white if no flagColor
    };

    const textStyle = {
        color: flagColor ? 'white' : 'inherit', // Adjust text color for better visibility
    };

    return (
        <div className="border border-gray-200 rounded-lg shadow-sm bg-white mb-4 overflow-hidden">
            <button
                className="w-full flex justify-between items-center p-4 text-lg font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus:bg-gray-50 transition-colors duration-200"
                onClick={toggleOpen}
                style={buttonStyle}
            >
                <span style={textStyle}>{title}</span>
                {isOpen ? (
                    <FontAwesomeIcon icon={faChevronUp} className={`h-5 w-5 ${flagColor ? 'text-white' : 'text-gray-500'}`} />
                ) : (
                    <FontAwesomeIcon icon={faChevronDown} className={`h-5 w-5 ${flagColor ? 'text-white' : 'text-gray-500'}`} />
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