import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { LLMProvider } from './LLMProvider';
import { OpenRouterProvider } from './OpenRouterProvider';
import { GrokProvider } from './GrokProvider';
import { buildSystemPrompt } from '../../config/prompt.config';
import { ChatTurn } from '../../types';

/**
 * Stateless wrapper around the configured LLM provider. Each conversation's
 * history is sent by the client, so chats stay independent and can be resumed.
 */
export class LLMService {
    private static readonly MAX_HISTORY = 12;
    private static provider: LLMProvider;

    private static getProvider(): LLMProvider {
        if (!this.provider) {
            const providerName = process.env.LLM_PROVIDER?.toLowerCase();
            this.provider = providerName === 'grok' ? new GrokProvider() : new OpenRouterProvider();
        }
        return this.provider;
    }

    static async generateChatResponse(message: string, history: ChatTurn[], injectedContext?: string): Promise<string> {
        const messages: ChatCompletionMessageParam[] = [
            { role: 'system', content: buildSystemPrompt() },
            ...history.slice(-this.MAX_HISTORY).map(turn => ({ role: turn.role, content: turn.content })),
            { role: 'user', content: message }
        ];
        if (injectedContext) {
            messages.push({ role: 'system', content: injectedContext });
        }

        try {
            const response = await this.getProvider().generateResponse(messages);
            return response.content || "Sorry, I couldn't come up with a reply. Please try asking again.";
        } catch (error) {
            console.error('LLM Service Error:', error);
            throw new Error('Failed to communicate with LLM API');
        }
    }

    static async generateToolCall(prompt: string): Promise<string> {
        return this.getProvider().generateToolCall(prompt);
    }
}
