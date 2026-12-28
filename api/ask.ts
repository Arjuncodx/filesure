import { handleAsk } from '../server/handler.js'

/** Vercel function. Set GEMINI_API_KEY in the project's environment variables. */
export const maxDuration = 60

export const POST = (request: Request): Promise<Response> => handleAsk(request)
