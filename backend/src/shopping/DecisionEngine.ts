import { DecisionFlowService } from './DecisionFlowService';
import { FlowResolver } from './FlowResolver';
import { ProductSearchTool } from '../tools/ProductSearchTool';

export class DecisionEngine {
    private searchTool: ProductSearchTool;

    constructor() {
        this.searchTool = new ProductSearchTool();
    }

    public async execute(category: string, answer?: string): Promise<any> {
        console.log(`[DecisionEngine] category=${category}, answer=${answer}`);
        // No answer means the user is starting a fresh questionnaire
        const session = answer
            ? DecisionFlowService.getOrCreateSession(category)
            : DecisionFlowService.startSession(category);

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

        // Flow complete
        const refinedQuery = FlowResolver.resolveToQuery(session);
        console.log(`[DecisionEngine] Flow complete. Executing refined query: "${refinedQuery}"`);
        
        // Clear session so they can start a new flow next time
        DecisionFlowService.clearSession();

        const searchResults = await this.searchTool.execute({ query: refinedQuery });
        return searchResults;
    }
}
