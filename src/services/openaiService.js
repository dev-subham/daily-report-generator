// OpenAI Service for text refinement
// Note: This requires an OpenAI API key to be set in environment variables

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export const refineText = async (text, context = '') => {
  if (!OPENAI_API_KEY) {
    console.warn('OpenAI API key not found. Please set VITE_OPENAI_API_KEY in your environment variables.');
    return text; // Return original text if no API key
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a professional work report assistant. Refine the user's input to be more professional, clear, and concise while maintaining the original meaning. ${context ? `Context: ${context}` : ''}`
          },
          {
            role: 'user',
            content: text
          }
        ],
        max_tokens: 150,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content?.trim() || text;
  } catch (error) {
    return text; // Return original text on error
  }
};

// Helper function to add delay between requests
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const refineTaskList = async (tasks, context = 'completed tasks') => {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return tasks;
  }

  // Process tasks sequentially with delay to avoid rate limits
  const refinedTasks = [];
  
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    
    if (typeof task === 'string' && task.trim()) {
      const refined = await refineText(task, `This is a ${context} item in a daily work report`);
      refinedTasks.push(refined);
    } else if (typeof task === 'object' && task.task) {
      const refinedTask = await refineText(task.task, `This is an unfinished task in a daily work report`);
      // Add delay between requests
      await delay(1000);
      const refinedReason = task.reason ? await refineText(task.reason, 'This is a reason why a task was not finished') : task.reason;
      refinedTasks.push({ ...task, task: refinedTask, reason: refinedReason });
    } else {
      refinedTasks.push(task);
    }
    
    // Add delay between each task (except the last one)
    if (i < tasks.length - 1) {
      await delay(1500); // 1.5 second delay between requests
    }
  }

  return refinedTasks;
};
