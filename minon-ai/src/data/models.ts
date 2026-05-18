export interface AIModel {
  id: string; // The ID used for API calls
  name: string; // Display name for the specific version
  type: string; // e.g., "Claude Sonnet", "GPT-5"
  family: string; // e.g., "Anthropic", "OpenAI"
  description?: string;
}

export const models: AIModel[] = [
  // Anthropic
  { id: "claude-sonnet-4.5", name: "Claude Sonnet 4.5", type: "Claude Sonnet", family: "Anthropic" },
  { id: "claude-sonnet-4.6", name: "Claude Sonnet 4.6", type: "Claude Sonnet", family: "Anthropic" },
  { id: "claude-haiku-4.5", name: "Claude Haiku 4.5", type: "Claude Haiku", family: "Anthropic" },

  // Google
  { id: "gemini-3.0-flash", name: "Gemini 3.0 Flash", type: "Gemini Flash", family: "Google" },

  // OpenAI
  { id: "gpt-5.4", name: "GPT-5.4", type: "GPT-5", family: "OpenAI" },
  { id: "gpt-5.2", name: "GPT-5.2", type: "GPT-5", family: "OpenAI" },
  { id: "gpt-5-mini", name: "GPT-5 Mini", type: "GPT-5", family: "OpenAI" },
  { id: "gpt-5-search", name: "GPT-5 Search", type: "GPT-5", family: "OpenAI" },

  // xAI
  { id: "grok-4.3", name: "Grok-4.3", type: "Grok", family: "xAI" },
  { id: "grok-4.20", name: "Grok-4.20", type: "Grok", family: "xAI" },

  // DeepSeek
  { id: "deepseek-v3", name: "DeepSeek V3", type: "DeepSeek", family: "DeepSeek" },
  { id: "deepseek-r1", name: "DeepSeek R1", type: "DeepSeek", family: "DeepSeek" },
  { id: "deepseek-v4-flash", name: "DeepSeek V4 Flash", type: "DeepSeek", family: "DeepSeek" },

  // Perplexity
  { id: "sonar-reasoning-pro", name: "Sonar Reasoning Pro", type: "Sonar", family: "Perplexity" },
  { id: "sonar-pro", name: "Sonar Pro", type: "Sonar", family: "Perplexity" },
  { id: "sonar-reasoning", name: "Sonar Reasoning", type: "Sonar", family: "Perplexity" },
];

export const getFamilies = () => Array.from(new Set(models.map(m => m.family)));
export const getTypesByFamily = (family: string) => Array.from(new Set(models.filter(m => m.family === family).map(m => m.type)));
export const getModelsByType = (type: string) => models.filter(m => m.type === type);
