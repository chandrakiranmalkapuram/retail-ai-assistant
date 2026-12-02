import { DecisionKnowledge } from './DecisionKnowledge';

export class DecisionSession {
    public category: string;
    public answers: Record<string, string>;
    public currentQuestionIndex: number;

    constructor(category: string) {
        this.category = category.toLowerCase();
        this.answers = {};
        this.currentQuestionIndex = 0;
    }

    public recordAnswer(questionId: string, answerValue: string) {
        this.answers[questionId] = answerValue;
    }

    public getConfidenceScore(): number {
        const flow = DecisionKnowledge[this.category];
        if (!flow || flow.questions.length === 0) return 100;
        
        const answeredCount = Object.keys(this.answers).length;
        return Math.round((answeredCount / flow.questions.length) * 100);
    }

    public isComplete(): boolean {
        const flow = DecisionKnowledge[this.category];
        if (!flow) return true;
        return this.currentQuestionIndex >= flow.questions.length;
    }
}
