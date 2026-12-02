import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Conversation, Message } from '../types/chat';
import { api } from '../lib/api';
import { useStore } from '../store/StoreContext';

const STORAGE_KEY = 'stockroom_conversations';
const MAX_HISTORY_SENT = 12;

// Tool results that change data shown elsewhere on the site
const STORE_CHANGING_RESULTS = new Set(['basket_update', 'order_placed', 'wishlist_results']);

type View = 'chat' | 'history';

interface AssistantContextValue {
    isOpen: boolean;
    isExpanded: boolean;
    view: View;
    conversations: Conversation[];
    current: Conversation | null;
    pendingConversationId: string | null;
    open: (prompt?: string) => void;
    close: () => void;
    toggleExpanded: () => void;
    setView: (view: View) => void;
    newChat: () => void;
    selectChat: (id: string) => void;
    deleteChat: (id: string) => void;
    send: (text: string) => Promise<void>;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

const loadConversations = (): Conversation[] => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
};

const titleFrom = (text: string) => (text.length > 40 ? `${text.slice(0, 40).trimEnd()}…` : text);

export function AssistantProvider({ children }: { children: ReactNode }) {
    const { refresh } = useStore();
    const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
    const [currentId, setCurrentId] = useState<string | null>(() => loadConversations()[0]?.id ?? null);
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [view, setView] = useState<View>('chat');
    const [pendingConversationId, setPendingConversationId] = useState<string | null>(null);

    // Read the latest conversations inside async send() without stale closures
    const conversationsRef = useRef(conversations);
    conversationsRef.current = conversations;

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    }, [conversations]);

    const appendMessage = useCallback((conversationId: string, message: Message) => {
        setConversations(prev => prev.map(c =>
            c.id === conversationId ? { ...c, messages: [...c.messages, message], updatedAt: message.timestamp } : c
        ));
    }, []);

    const send = useCallback(async (text: string) => {
        const message = text.trim();
        if (!message || pendingConversationId) return;

        let conversationId = currentId;
        const existing = conversationsRef.current.find(c => c.id === conversationId);
        const history = (existing?.messages ?? [])
            .filter(m => m.content)
            .slice(-MAX_HISTORY_SENT)
            .map(({ role, content }) => ({ role, content }));

        const now = Date.now();
        const userMessage: Message = { id: now, role: 'user', content: message, timestamp: now };

        if (!existing) {
            conversationId = `c${now}`;
            const conversation: Conversation = { id: conversationId, title: titleFrom(message), createdAt: now, updatedAt: now, messages: [userMessage] };
            setConversations(prev => [conversation, ...prev]);
            setCurrentId(conversationId);
        } else {
            appendMessage(existing.id, userMessage);
        }

        const id = conversationId!;
        setPendingConversationId(id);
        try {
            const response = await api.chat(message, id, history);
            appendMessage(id, { id: Date.now(), role: 'assistant', content: response.reply, data: response.data, timestamp: Date.now() });
            if (STORE_CHANGING_RESULTS.has(response.data?.type)) refresh();
        } catch {
            appendMessage(id, {
                id: Date.now(), role: 'assistant', timestamp: Date.now(),
                content: "I couldn't reach the store just now. Check that the backend is running, then send your message again.",
            });
        } finally {
            setPendingConversationId(null);
        }
    }, [currentId, pendingConversationId, appendMessage, refresh]);

    const open = useCallback((prompt?: string) => {
        setIsOpen(true);
        setView('chat');
        if (prompt) send(prompt);
    }, [send]);

    const value = useMemo<AssistantContextValue>(() => ({
        isOpen,
        isExpanded,
        view,
        conversations: [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
        current: conversations.find(c => c.id === currentId) ?? null,
        pendingConversationId,
        open,
        close: () => setIsOpen(false),
        toggleExpanded: () => setIsExpanded(e => !e),
        setView,
        newChat: () => { setCurrentId(null); setView('chat'); },
        selectChat: (id: string) => { setCurrentId(id); setView('chat'); },
        deleteChat: (id: string) => {
            setConversations(prev => prev.filter(c => c.id !== id));
            if (id === currentId) setCurrentId(null);
        },
        send,
    }), [isOpen, isExpanded, view, conversations, currentId, pendingConversationId, open, send]);

    return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant() {
    const context = useContext(AssistantContext);
    if (!context) throw new Error('useAssistant must be used inside AssistantProvider');
    return context;
}
