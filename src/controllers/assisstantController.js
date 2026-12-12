import Groq from "groq-sdk";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

let groqClient;

const getGroqClient = () => {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
      throw ApiError.internal("GROQ_API_KEY is not configured");
    }

    groqClient = new Groq({ apiKey });
  }

  return groqClient;
};

export const askAssistant = asyncHandler(async (req, res) => {
  const prompt = req.body?.message ?? req.body?.prompt;
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw ApiError.badRequest("A non-empty message is required");
  }

  if (prompt.trim().length > 4000) {
    throw ApiError.badRequest("Message must not exceed 4000 characters");
  }

  const model = process.env.GROQ_MODEL?.trim();
  if (!model) {
    throw ApiError.internal("GROQ_MODEL is not configured");
  }

  const completion = await getGroqClient().chat.completions.create({
    model,
    messages: [
      {
        role: "system",
        content:
          "You are a helpful laundry-service assistant. Give practical laundry-care guidance. Do not claim access to customer accounts, order status, current prices, or service availability; direct users to the laundry staff for those details.",
      },
      { role: "user", content: prompt.trim() },
    ],
    temperature: 0.4,
    max_tokens: 512,
  });

  const response = completion.choices?.[0]?.message?.content;
  if (typeof response !== "string" || !response.trim()) {
    throw new ApiError(502, "Assistant did not return a response", "EMPTY_RESPONSE");
  }

  return res.status(200).json({
    success: true,
    data: { response: response.trim() },
  });
});

export default { askAssistant };