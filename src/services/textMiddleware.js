// Text Middleware for auto-correction and language conversion
import { enhanceWithAlternatives } from './aiAlternatives';

// Debounce function to avoid too many API calls
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Cache to store processed text and avoid duplicate API calls
const textCache = new Map();

// Queue to manage API requests and avoid rate limits
class RequestQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
    this.lastRequestTime = 0;
    this.minDelay = 5000; // 5 seconds between requests for free tier
    this.requestCount = 0;
    this.resetTime = Date.now() + 60000; // Reset counter every minute
  }

  async add(request) {
    return new Promise((resolve, reject) => {
      this.queue.push({ request, resolve, reject });
      this.processQueue();
    });
  }

  async processQueue() {
    if (this.processing || this.queue.length === 0) return;
    
    this.processing = true;
    
    while (this.queue.length > 0) {
      const { request, resolve, reject } = this.queue.shift();
      
      try {
        // Reset request count every minute
        const now = Date.now();
        if (now > this.resetTime) {
          this.requestCount = 0;
          this.resetTime = now + 60000;
        }
        
        // Check if we've hit the rate limit (3 requests per minute for free tier)
        if (this.requestCount >= 3) {
          const waitTime = this.resetTime - now;
          await new Promise(resolve => setTimeout(resolve, waitTime));
          this.requestCount = 0;
          this.resetTime = Date.now() + 60000;
        }
        
        // Ensure minimum delay between requests
        const timeSinceLastRequest = now - this.lastRequestTime;
        if (timeSinceLastRequest < this.minDelay) {
          await new Promise(resolve => setTimeout(resolve, this.minDelay - timeSinceLastRequest));
        }
        
        const result = await request();
        this.lastRequestTime = Date.now();
        this.requestCount++;
        resolve(result);
      } catch (error) {
        // If it's a 429 error, wait longer and retry
        if (error.message.includes('429')) {
          await new Promise(resolve => setTimeout(resolve, 60000));
          this.requestCount = 0;
          this.resetTime = Date.now() + 60000;
          // Put the request back in queue for retry
          this.queue.unshift({ request, resolve, reject });
        } else {
          reject(error);
        }
      }
    }
    
    this.processing = false;
  }
}

const requestQueue = new RequestQueue();

// Local enhancement removed - using AI APIs only

// Enhanced text refinement with language detection and conversion
export const enhanceText = async (text, fieldType = 'general') => {
  if (!text || text.trim().length < 3) return text;
  
  // Check cache first
  const cacheKey = `${text.trim()}_${fieldType}`;
  if (textCache.has(cacheKey)) {
    return textCache.get(cacheKey);
  }
  
  // Check if Groq API key is available
  const hasAnyAPI = import.meta.env.VITE_GROQ_API_KEY;
  
  if (!hasAnyAPI) {
    return text;
  }
  
  try {
    const enhancedText = await requestQueue.add(async () => {
      // Try alternative AI services first (they have better rate limits)
      return await enhanceWithAlternatives(text, fieldType);
    });
    
    // Cache the result
    textCache.set(cacheKey, enhancedText);
    
    // Limit cache size
    if (textCache.size > 100) {
      const firstKey = textCache.keys().next().value;
      textCache.delete(firstKey);
    }
    
    return enhancedText;
  } catch (error) {
    // Return original text if all APIs fail
    return text;
  }
};

// Create debounced versions for different field types
export const createTextEnhancer = (fieldType, delay = 1000) => {
  return debounce(async (text, callback) => {
    if (!text || text.trim().length < 3) {
      callback(text);
      return;
    }
    
    try {
      const enhanced = await enhanceText(text, fieldType);
      callback(enhanced);
    } catch (error) {
      callback(text);
    }
  }, delay);
};

// Specific enhancers for different field types - all with 1 second delay
export const enhanceCompletedTask = createTextEnhancer('completed', 1000);
export const enhanceUnfinishedTask = createTextEnhancer('unfinished_task', 1000);
export const enhanceUnfinishedReason = createTextEnhancer('unfinished_reason', 1000);
export const enhanceBlocker = createTextEnhancer('blocker', 1000);
export const enhanceConcern = createTextEnhancer('concern', 1000);
export const enhanceProject = createTextEnhancer('project', 1000);
export const enhanceEnergy = createTextEnhancer('energy', 1000);

// Utility function to detect if text needs enhancement
export const needsEnhancement = (text) => {
  if (!text || text.trim().length < 3) return false;
  
  // Check for Hinglish patterns
  const hinglishPatterns = [
    /\b(kar|kiya|karna|hai|hain|tha|thi|the|nahi|nahin|aur|ya|ke|ki|ka|se|me|mein|par|pe)\b/i,
    /\b(abhi|phir|waha|yaha|kya|kaise|kab|kahan|kyun|jo|wo|ye|is|us)\b/i,
    /\b(achha|accha|theek|sahi|galat|problem|issue|done|complete)\b/i
  ];
  
  // Check for informal patterns
  const informalPatterns = [
    /\b(gonna|wanna|gotta|dunno|kinda|sorta|yeah|yep|nope|ok|okay)\b/i,
    /\b(u|ur|r|n|2|4|b4|cuz|bcz|plz|pls|thx|ty)\b/i,
    /^[a-z]/,  // starts with lowercase
    /[.]{2,}/, // multiple dots
    /[!]{2,}/, // multiple exclamations
  ];
  
  return hinglishPatterns.some(pattern => pattern.test(text)) || 
         informalPatterns.some(pattern => pattern.test(text)) ||
         text.length < 10; // Very short text might need expansion
};

// Clear cache function
export const clearTextCache = () => {
  textCache.clear();
};
