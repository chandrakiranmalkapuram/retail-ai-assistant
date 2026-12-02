import { DecisionSession } from './DecisionSession';
import { DecisionKnowledge, Question } from './DecisionKnowledge';

export class DecisionFlowService {
    // One in-progress questionnaire per chat conversation (in memory).
    private static sessions = new Map<string, DecisionSession>();

    public static getOrCreateSession(conversationId: string, category: string): DecisionSession {
        const existing = this.sessions.get(conversationId);
        if (existing && existing.category === category.toLowerCase()) return existing;
        return this.startSession(conversationId, category);
    }

    public static startSession(conversationId: string, category: string): DecisionSession {
        const session = new DecisionSession(category);
        this.sessions.set(conversationId, session);
        return session;
    }

    public static getActiveSession(conversationId: string): DecisionSession | undefined {
        return this.sessions.get(conversationId);
    }

    public static clearSession(conversationId: string) {
        this.sessions.delete(conversationId);
    }

    public static getNextQuestion(session: DecisionSession): Question | null {
        if (session.isComplete()) {
            return null;
        }
        
        const flow = DecisionKnowledge[session.category];
        if (!flow) {
            return null;
        }

        return flow.questions[session.currentQuestionIndex];
    }

    public static processAnswer(session: DecisionSession, answerValue: string): void {
        const flow = DecisionKnowledge[session.category];
        if (!flow) return;

        const currentQuestion = flow.questions[session.currentQuestionIndex];
        if (currentQuestion) {
            // The UI sends the option label (e.g. "Over £1000"); map it back to its search value.
            const normalized = answerValue.trim().toLowerCase();
            const option = currentQuestion.options.find(o =>
                o.label.toLowerCase() === normalized || o.value.toLowerCase() === normalized
            );
            session.recordAnswer(currentQuestion.id, option ? option.value : answerValue);
            session.currentQuestionIndex++;
        }
    }
}
