import { Tool, ToolContext } from './Tool';
import { DecisionEngine } from '../shopping/DecisionEngine';
import { DecisionKnowledge } from '../shopping/DecisionKnowledge';

export class ShoppingDecisionTool implements Tool {
    public name = 'shopping_decision';
    public description = 'Guides a user through an interactive questionnaire to refine a broad shopping intent (e.g., "I want a laptop" or "I need a phone"). Call this when the user is vague about what they want but indicates a high-level category. Also call it (with the same category and the user\'s message as "answer") when the user is answering a question from an active questionnaire.';
    public parameters = {
        type: 'object',
        properties: {
            category: {
                type: 'string',
                enum: Object.keys(DecisionKnowledge),
                description: 'The broad category the user is interested in.'
            },
            answer: {
                type: 'string',
                description: 'The user\'s answer to a previously asked decision question, if applicable. Leave empty if this is the start of a flow.'
            }
        },
        required: ['category']
    };

    private engine: DecisionEngine;

    constructor() {
        this.engine = new DecisionEngine();
    }

    public async execute(args: any, context: ToolContext): Promise<any> {
        const { category, answer } = args;
        if (!category) {
            throw new Error("Missing 'category' for shopping_decision tool");
        }
        
        return this.engine.execute(context.conversationId, category, answer);
    }
}
