import { BrevoClient } from "@getbrevo/brevo";

let brevoClient;

export const getBrevoClient = () => {
  if (!brevoClient) {
    const apiKey = process.env.BREVO_API_KEY?.trim();

    if (!apiKey) {
      throw new Error("BREVO_API_KEY is not configured");
    }

    brevoClient = new BrevoClient({
      apiKey,
    });
  }

  return brevoClient;
};

export default getBrevoClient;