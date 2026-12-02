import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { LLMProvider } from './LLMProvider';
import { OpenRouterProvider } from './OpenRouterProvider';
import { GrokProvider } from './GrokProvider';
import { PromptBuilderService } from './prompt-builder.service';

export class LLMService {
    private static conversationHistory: ChatCompletionMessageParam[] = [];
    private static readonly MAX_HISTORY = 20;
    private static provider: LLMProvider;

    private static getProvider(): LLMProvider {
        if (!this.provider) {
            const providerName = process.env.LLM_PROVIDER?.toLowerCase();
            if (providerName === 'grok') {
                this.provider = new GrokProvider();
            } else {
                this.provider = new OpenRouterProvider();
            }
        }
        return this.provider;
    }

    static getHistory(): ChatCompletionMessageParam[] {
        return this.conversationHistory;
    }

    static async generateChatResponse(message: string, injectedContext?: string): Promise<string> {
        try {
            let messagesPayload = PromptBuilderService.buildChatPrompt(this.conversationHistory, message);

            if (injectedContext) {
                // Append the context securely as a system instruction before the generation
                messagesPayload.push({ role: 'system', content: injectedContext });
            }

            const responseMessage = await this.getProvider().generateResponse(messagesPayload);

            this.conversationHistory.push({ role: 'user', content: message });

            const reply = responseMessage.content || "I'm sorry, I couldn't generate a response.";
            this.conversationHistory.push({ role: 'assistant', content: reply });
            this.enforceLimit();
            return reply;

        } catch (error) {
            console.error("LLM Service Error:", error);
            throw new Error("Failed to communicate with LLM API");
        }
    }

    static async generateToolCall(prompt: string): Promise<string> {
        return this.getProvider().generateToolCall(prompt);
    }

    private static enforceLimit() {
        if (this.conversationHistory.length > this.MAX_HISTORY) {
            this.conversationHistory = this.conversationHistory.slice(-this.MAX_HISTORY);
        }
    }
}
