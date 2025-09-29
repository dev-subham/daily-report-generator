// Enhanced Input Component with manual text improvement
import { useState } from 'react';
import { enhanceText } from '../services/textMiddleware';

const EnhancedInput = ({ 
  value, 
  onChange, 
  fieldType = 'general', 
  autoEnhanceEnabled = true,
  className = '',
  placeholder = '',
  rows = 2,
  type = 'textarea',
  ...props 
}) => {
  const [isEnhancing, setIsEnhancing] = useState(false);

  // Handle input changes
  const handleInternalChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  // Handle manual enhancement
  const handleEnhance = async () => {
    if (!value || value.trim().length < 3) return;
    
    setIsEnhancing(true);
    
    try {
      const enhanced = await enhanceText(value, fieldType);
      // Automatically apply the enhanced text
      onChange(enhanced);
    } catch (error) {
      // Silently handle errors
    } finally {
      setIsEnhancing(false);
    }
  };

  const inputClassName = `${className} ${isEnhancing ? 'enhancing' : ''}`;

  return (
    <div className="enhanced-input-container">
      <div className="input-with-button">
        {type === 'textarea' ? (
          <textarea
            value={value}
            onChange={handleInternalChange}
            className={inputClassName}
            placeholder={placeholder}
            rows={rows}
            {...props}
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={handleInternalChange}
            className={inputClassName}
            placeholder={placeholder}
            {...props}
          />
        )}
        
        {/* Manual Enhancement Button */}
        {autoEnhanceEnabled && value && value.trim().length >= 3 && !isEnhancing && (
          <button
            type="button"
            onClick={handleEnhance}
            className="enhance-btn"
            title="Improve text with AI"
          >
            ✨
          </button>
        )}
        
        {/* Loading indicator */}
        {isEnhancing && (
          <div className="enhance-btn enhancing-indicator">
            🤖
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedInput;
