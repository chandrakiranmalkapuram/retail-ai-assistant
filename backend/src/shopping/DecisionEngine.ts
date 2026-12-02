import { DecisionFlowService } from './DecisionFlowService';
import { FlowResolver } from './FlowResolver';
import { ProductSearchTool } from '../tools/ProductSearchTool';

export class DecisionEngine {
    private searchTool = new ProductSearchTool();

    public async execute(conversationId: string, category: string, answer?: string): Promise<any> {
        console.log(`[DecisionEngine] category=${category}, answer=${answer}`);

        // No answer means the user is starting a fresh questionnaire
        const session = answer
            ? DecisionFlowService.getOrCreateSession(conversationId, category)
            : DecisionFlowService.startSession(conversationId, category);

        if (answer) {
            DecisionFlowService.processAnswer(session, answer);
        }

        const nextQuestion = DecisionFlowService.getNextQuestion(session);
        if (nextQuestion) {
            return {
                type: 'decision_question',
                question: nextQuestion,
                confidenceScore: session.getConfidenceScore()
            };
        }

        // All questions answered: search with the refined query
        const refinedQuery = FlowResolver.resolveToQuery(session);
        console.log(`[DecisionEngine] Flow complete. Searching for: "${refinedQuery}"`);
        DecisionFlowService.clearSession(conversationId);

        return this.searchTool.execute({ query: refinedQuery });
    }
}
