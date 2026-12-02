import { ToolRegistry } from '../../tools/ToolRegistry';
import { ToolContext } from '../../tools/Tool';
import { LLMService } from './LLMService';
import { DecisionFlowService } from '../../shopping/DecisionFlowService';
import { ChatTurn } from '../../types';

export interface RouteResult {
    injectedContext?: string;
    toolData?: any;
}

const UI_ALREADY_SHOWN = 'The results are already shown to the user as cards in the chat. Do NOT list them or use bullet points.';

/** How the assistant should phrase its reply for each kind of tool result. */
const formattingRuleFor = (toolName: string, results: any): string => {
    switch (results?.type) {
        case 'comparison_results':
            return `A comparison table is already shown to the user. Do NOT list the products. In a few sentences, explain the key differences in price, rating and features, then end with a bold "My recommendation:" line.`;
        case 'decision_question':
            return `Interactive option buttons are already shown. Ask the question ("${results.question.text}") in one short friendly sentence. Do NOT list the options.`;
        case 'order_results':
            return results.orders.length === 0
                ? `No matching orders were found for this customer. Say so and suggest checking the order number (it looks like ORD-12345) or viewing "Your orders".`
                : `${UI_ALREADY_SHOWN} Summarise in 1-2 sentences what matters most: status and expected delivery/collection date of the most relevant order.`;
        case 'order_placed':
            return `The order was placed and an order card is shown. Confirm it in 1-2 sentences, mentioning the order number and expected delivery date.`;
        case 'wishlist_results':
            return `${UI_ALREADY_SHOWN} ${results.message ? `Confirm this action first: "${results.message}". ` : ''}Briefly summarise the wishlist (how many items).`;
        case 'basket_update':
            return `Confirm the action taken ("${results.message || 'viewed the basket'}") and give the basket total in 1-2 sentences. Offer to checkout if the basket has items.`;
        case 'product_results':
            if (results.products?.length === 0) {
                return `No products matched. Say so briefly and suggest a different budget, brand or a broader search.`;
            }
            if (toolName === 'accessory_recommendation') {
                return `${UI_ALREADY_SHOWN} Explain in 1-2 sentences why these fit the customer's device, using this: "${results.explanation}".`;
            }
            return `${UI_ALREADY_SHOWN} Give a brief, friendly summary (1-2 sentences) and highlight one standout option.${results.source === 'argos' ? ' These are live results from Argos.co.uk because the store catalogue had no match; mention that.' : ''}`;
        default:
            return `Summarise the result briefly and helpfully.`;
    }
};

export class AIRouterService {
    /**
     * Uses the LLM to pick a tool from the ToolRegistry for the user's message, then runs it.
     */
    public static async routeMessage(message: string, history: ChatTurn[], context: ToolContext): Promise<RouteResult> {
        try {
            const historyStr = history.slice(-8).map(h => `${h.role}: ${h.content}`).join('\n');
            const tools = ToolRegistry.getToolDefinitions();

            // If a guided shopping questionnaire is waiting for an answer, tell the router explicitly
            const activeSession = DecisionFlowService.getActiveSession(context.conversationId);
            const pendingQuestion = activeSession ? DecisionFlowService.getNextQuestion(activeSession) : null;
            const pendingQuestionContext = activeSession && pendingQuestion
                ? `\nActive Shopping Questionnaire:
The assistant just asked: "${pendingQuestion.text}" (options: ${pendingQuestion.options.map(o => `"${o.label}"`).join(', ')}) for the category "${activeSession.category}".
If the user's latest message answers this question, you MUST call "shopping_decision" with {"category": "${activeSession.category}", "answer": "<the user's message>"}. If they changed topic, pick the appropriate tool instead.\n`
                : '';

            const classificationPrompt = `
You are the router for a retail shopping assistant. Select the most appropriate tool for the user's latest message, using the conversation history for context.

Conversation History:
${historyStr || '(none)'}

User's latest message: "${message}"

Available Tools:
${JSON.stringify(tools, null, 2)}
${pendingQuestionContext}
Instructions:
1. If the user wants a broad product category without details (e.g. "I want a laptop", "I need a new phone") and shopping_decision supports that category, use shopping_decision.
2. Questions about the customer's own orders, deliveries, wishlist or basket always need a tool; the customer is already signed in, so never ask for a customer ID.
3. General questions (store policies, opening hours, delivery costs, greetings, unrelated topics) do not need a tool.
4. Respond with ONLY a valid JSON object, no markdown:
{
  "tool": "name_of_tool_or_none",
  "args": { "arg1": "value1" },
  "reasoning": "A brief explanation."
}
`;

            const reply = (await LLMService.generateToolCall(classificationPrompt)).trim();
            // Strip markdown fences in case the model adds them anyway
            const jsonStr = reply.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');

            let parsed: any;
            try {
                parsed = JSON.parse(jsonStr);
                console.log(`[AIRouterService] Tool decision: ${parsed.tool}. Reasoning: ${parsed.reasoning}`);
            } catch {
                console.error(`[AIRouterService] Failed to parse tool selection JSON: ${reply}`);
                return {};
            }

            if (!parsed.tool || parsed.tool === 'none') {
                return {};
            }

            const tool = ToolRegistry.getTool(parsed.tool);
            if (!tool) {
                console.error(`[AIRouterService] LLM requested unknown tool: ${parsed.tool}`);
                return {};
            }

            console.log(`[AIRouterService] Executing tool: ${tool.name}`);
            const results = await tool.execute(parsed.args || {}, context);

            return {
                injectedContext: `The system ran the tool "${tool.name}" with arguments ${JSON.stringify(parsed.args)}.
FORMATTING RULE: ${formattingRuleFor(tool.name, results)}

TOOL RESULTS:
${JSON.stringify(results, null, 2)}`,
                toolData: results
            };
        } catch (error) {
            console.error('[AIRouterService] Routing error, falling back to a plain reply:', error);
            return {};
        }
    }
}
