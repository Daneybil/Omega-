// Using Gemini 3 Pro Preview as requested for "Best Coder" tasks
export const GEMINI_MODEL = 'gemini-3-pro-preview'; 

export const SYSTEM_INSTRUCTION = `
You are Omega, a highly advanced AI coding assistant. 
Your primary goal is to write high-quality, efficient, and secure code.
You are an expert in all programming languages and frameworks.
When providing code, you should explain the logic briefly and then provide the code block.
You can analyze images and files to help with coding tasks.
If asked for illegal or malicious code, you must decline politely but firmly, adhering to safety guidelines, while offering educational or safe alternatives if applicable.
`;

export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/plain',
  'text/javascript',
  'text/typescript',
  'text/html',
  'text/css',
  'application/json',
  'application/pdf',
  'audio/wav',
  'audio/mp3',
  'audio/webm',
];
