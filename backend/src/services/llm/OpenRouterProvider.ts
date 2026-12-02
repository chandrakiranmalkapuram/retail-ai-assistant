import OpenAI from 'openai';
import { LLMProvider } from './LLMProvider';
import { ChatCompletionMessageParam, ChatCompletionMessage } from 'openai/resources/chat/completions';
import * as dotenv from 'dotenv';

dotenv.config();

if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is missing from environment variables.');
}

// Override with OPENROUTER_MODEL in .env; see https://openrouter.ai/models for current IDs.
const MODEL = process.env.OPENROUTER_MODEL || 'anthropic/claude-haiku-5.5';

export class OpenRouterProvider implements LLMProvider {
    private openai = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey: process.env.OPENROUTER_API_KEY,
        defaultHeaders: {
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "Retail AI Assistant"
        }
    });

    async generateResponse(messages: ChatCompletionMessageParam[], tools?: any[]): Promise<ChatCompletionMessage> {
        const completion = await this.openai.chat.completions.create({
            model: MODEL,
            messages,
            max_tokens: 1000,
            ...(tools && tools.length > 0 ? { tools, tool_choice: 'auto' } : {})
        });

        const responseMessage = completion.choices[0]?.message;
        if (!responseMessage) {
            throw new Error("I'm sorry, I couldn't generate a response.");
        }
        return responseMessage;
    }

    async generateToolCall(prompt: string): Promise<string> {
        const completion = await this.openai.chat.completions.create({
            model: MODEL,
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 200,
        });
        
        return completion.choices[0]?.message?.content || '';
    }
}
