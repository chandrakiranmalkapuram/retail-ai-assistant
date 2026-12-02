import { Request, Response } from 'express';
import { LLMService } from '../services/llm/LLMService';
import { AIRouterService } from '../services/llm/ai-router.service';
import { ChatRequest, ChatResponse, ChatTurn } from '../types';
import { CURRENT_CUSTOMER_ID } from '../config/store.config';

const isChatTurn = (t: any): t is ChatTurn =>
    t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string' && t.content.length > 0;

export const handleChat = async (req: Request, res: Response): Promise<void> => {
    const { message, conversationId, history } = req.body as ChatRequest;

    if (!message || !conversationId) {
        res.status(400).json({ reply: 'Message and conversationId are required.' });
        return;
    }

    const cleanHistory = Array.isArray(history) ? history.filter(isChatTurn) : [];
    const context = { conversationId, customerId: CURRENT_CUSTOMER_ID };

    // 1. Let the router pick and run a tool (if any)
    const routeResult = await AIRouterService.routeMessage(message, cleanHistory, context);

    // 2. Generate the reply, with any tool results injected as context
    const reply = await LLMService.generateChatResponse(message, cleanHistory, routeResult.injectedContext);

    const response: ChatResponse = { reply, data: routeResult.toolData };
    res.json(response);
};
