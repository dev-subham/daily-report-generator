// Custom hook for auto text enhancement
import { useState, useEffect, useRef } from 'react';
import { 
  enhanceCompletedTask, 
  enhanceUnfinishedTask, 
  enhanceUnfinishedReason,
  enhanceBlocker,
  enhanceConcern,
  enhanceProject,
  enhanceEnergy,
  needsEnhancement 
} from '../services/textMiddleware';

export const useAutoEnhance = (initialValue = '', fieldType = 'general', autoEnhanceEnabled = true) => {
  const [value, setValue] = useState(initialValue);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [hasBeenEnhanced, setHasBeenEnhanced] = useState(false);
  const originalValueRef = useRef(initialValue);
  const enhancementTimeoutRef = useRef(null);

  // Get the appropriate enhancer function
  const getEnhancer = (type) => {
    const enhancers = {
      completed: enhanceCompletedTask,
      unfinished_task: enhanceUnfinishedTask,
      unfinished_reason: enhanceUnfinishedReason,
      blocker: enhanceBlocker,
      concern: enhanceConcern,
      project: enhanceProject,
      energy: enhanceEnergy
    };
    return enhancers[type] || enhanceCompletedTask;
  };

  // Handle value changes
  const handleChange = (newValue) => {
    setValue(newValue);
    originalValueRef.current = newValue;
    setHasBeenEnhanced(false);

    // Clear existing timeout
    if (enhancementTimeoutRef.current) {
      clearTimeout(enhancementTimeoutRef.current);
    }

    // Only enhance if auto-enhance is enabled and text needs enhancement
    if (autoEnhanceEnabled && needsEnhancement(newValue)) {
      setIsEnhancing(true);
      
      const enhancer = getEnhancer(fieldType);
      enhancer(newValue, (enhancedText) => {
        // Only update if the original value hasn't changed
        if (originalValueRef.current === newValue && enhancedText !== newValue) {
          setValue(enhancedText);
          setHasBeenEnhanced(true);
        }
        setIsEnhancing(false);
      });
    }
  };

  // Reset to original value
  const resetToOriginal = () => {
    setValue(originalValueRef.current);
    setHasBeenEnhanced(false);
  };

  // Accept the enhanced value
  const acceptEnhanced = () => {
    originalValueRef.current = value;
    setHasBeenEnhanced(false);
  };

  // Update initial value when prop changes
  useEffect(() => {
    if (initialValue !== value && !hasBeenEnhanced) {
      setValue(initialValue);
      originalValueRef.current = initialValue;
    }
  }, [initialValue]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (enhancementTimeoutRef.current) {
        clearTimeout(enhancementTimeoutRef.current);
      }
    };
  }, []);

  return {
    value,
    setValue: handleChange,
    isEnhancing,
    hasBeenEnhanced,
    resetToOriginal,
    acceptEnhanced,
    originalValue: originalValueRef.current
  };
};
