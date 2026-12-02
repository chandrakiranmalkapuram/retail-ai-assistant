import { DecisionSession } from './DecisionSession';
import { DecisionKnowledge, Question } from './DecisionKnowledge';

export class DecisionFlowService {
    // Single in-memory session: fine for a single-user demo, would be keyed per user in production.
    private static activeSession: DecisionSession | null = null;

    public static getOrCreateSession(category: string): DecisionSession {
        if (!this.activeSession || this.activeSession.category !== category.toLowerCase()) {
            this.activeSession = new DecisionSession(category);
        }
        return this.activeSession;
    }

    public static startSession(category: string): DecisionSession {
        this.activeSession = new DecisionSession(category);
        return this.activeSession;
    }

    public static getActiveSession(): DecisionSession | null {
        return this.activeSession;
    }

    public static clearSession() {
        this.activeSession = null;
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
