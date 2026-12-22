import { z } from "zod";

const clientEnvironmentSchema = z.object({
    apiBaseUrl: z.url(),
});

export const env = clientEnvironmentSchema.parse({
    apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
});
