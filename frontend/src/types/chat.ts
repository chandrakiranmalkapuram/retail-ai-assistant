export interface ChatTurn {
    role: 'user' | 'assistant';
    content: string;
}

export interface Message extends ChatTurn {
    id: number;
    data?: any; // structured tool results rendered as cards (products, orders, questions...)
    timestamp: number;
}

export interface Conversation {
    id: string;
    title: string;
    createdAt: number;
    updatedAt: number;
    messages: Message[];
}
