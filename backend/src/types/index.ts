export interface ChatTurn {
    role: 'user' | 'assistant';
    content: string;
}

export interface ChatRequest {
    message: string;
    conversationId: string;
    history?: ChatTurn[]; // earlier messages in this conversation, oldest first
}

export interface ChatResponse {
    reply: string;
    data?: any;
}
