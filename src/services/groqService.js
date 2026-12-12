import Groq from "groq-sdk";

let groqClient;

const getGroqClient = () => {
  if (!groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is not configured");
    }

    groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  return groqClient;
};

const getModel = (model) => {
  const selectedModel = model || process.env.GROQ_MODEL;

  if (!selectedModel) {
    throw new Error("GROQ_MODEL is not configured");
  }

  return selectedModel;
};

const validateMessages = (messages) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new TypeError("At least one chat message is required");
  }

  for (const [index, message] of messages.entries()) {
    if (!message || typeof message !== "object" || Array.isArray(message)) {
      throw new TypeError(`Chat message ${index + 1} must be an object`);
    }

    if (
      !["system", "developer", "user", "assistant", "tool"].includes(message.role)
    ) {
      throw new TypeError(`Chat message ${index + 1} has an invalid role`);
    }

    if (typeof message.content !== "string" || !message.content.trim()) {
      throw new TypeError(`Chat message ${index + 1} must have text content`);
    }
  }
};

export const createChatCompletion = async (messages, options = {}) => {
  validateMessages(messages);

  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Groq options must be an object");
  }

  const { model, ...completionOptions } = options;

  return getGroqClient().chat.completions.create({
    ...completionOptions,
    model: getModel(model),
    messages,
  });
};

export const generateResponse = async (prompt, options = {}) => {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new TypeError("A non-empty prompt is required");
  }

  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Groq options must be an object");
  }

  const { systemPrompt, ...completionOptions } = options;

  if (completionOptions.stream) {
    throw new TypeError("Streaming is not supported by generateResponse");
  }

  const messages = [];

  if (systemPrompt !== undefined) {
    if (typeof systemPrompt !== "string" || !systemPrompt.trim()) {
      throw new TypeError("System prompt must be a non-empty string");
    }

    messages.push({ role: "system", content: systemPrompt.trim() });
  }

  messages.push({ role: "user", content: prompt.trim() });

  const completion = await createChatCompletion(messages, completionOptions);
  const response = completion.choices?.[0]?.message?.content;

  if (typeof response !== "string" || !response.trim()) {
    throw new Error("Groq returned an empty response");
  }

  return response.trim();
};

export default {
  createChatCompletion,
  generateResponse,
};