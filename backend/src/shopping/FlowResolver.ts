import { DecisionSession } from './DecisionSession';

export class FlowResolver {
    /**
     * Resolves a completed session's answers into a highly refined natural language search query.
     */
    public static resolveToQuery(session: DecisionSession): string {
        const parts = Object.values(session.answers).filter(val => val.trim().length > 0);
        parts.push(session.category);
        return parts.join(' ').trim();
    }
}
