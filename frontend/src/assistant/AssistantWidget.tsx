import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Message } from '../types/chat';
import { timeAgo } from '../lib/format';
import { useStore } from '../store/StoreContext';
import { useAssistant } from './AssistantContext';
import { BasketSummary, ComparisonResults, DecisionQuestion, OrderResults, ProductResults } from './ResultCards';
import { ChatIcon, CloseIcon, ExpandIcon, HistoryIcon, PlusIcon, SendIcon, ShrinkIcon, TrashIcon } from '../components/icons';

const SUGGESTIONS = [
    'Where is my latest order?',
    'What have I ordered recently?',
    'I want a laptop',
    'What ink does the HP DeskJet 2720 use?',
    "What's your returns policy?",
];

/** Renders **bold** in assistant replies; everything else stays plain text. */
function RichText({ text }: { text: string }) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return (
        <>
            {parts.map((part, i) =>
                part.startsWith('**') && part.endsWith('**')
                    ? <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
                    : <Fragment key={i}>{part.replace(/^#{1,4}\s/gm, '')}</Fragment>
            )}
        </>
    );
}

function MessageData({ message, isLatest }: { message: Message; isLatest: boolean }) {
    const { send } = useAssistant();
    const data = message.data;
    switch (data?.type) {
        case 'product_results':
        case 'wishlist_results':
            return <ProductResults products={data.products ?? []} source={data.source} onCompare={names => send(`Compare ${names.join(' and ')}`)} />;
        case 'comparison_results':
            return <ComparisonResults products={data.products ?? []} />;
        case 'order_results':
        case 'order_placed':
            return <OrderResults orders={data.orders ?? []} />;
        case 'basket_update':
            return <BasketSummary basket={data.basket} />;
        case 'decision_question':
            return <DecisionQuestion question={data.question} progress={data.confidenceScore ?? 0} disabled={!isLatest} />;
        default:
            return null;
    }
}

function MessageBubble({ message, isLatest }: { message: Message; isLatest: boolean }) {
    if (message.role === 'user') {
        return (
            <div className="flex justify-end">
                <p className="max-w-[85%] bg-forest text-white px-3.5 py-2 rounded-2xl rounded-br-md text-[15px] leading-relaxed whitespace-pre-wrap">
                    {message.content}
                </p>
            </div>
        );
    }
    return (
        <div>
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap"><RichText text={message.content} /></p>
            <MessageData message={message} isLatest={isLatest} />
        </div>
    );
}

function TypingIndicator() {
    return (
        <div className="flex gap-1 py-2" aria-label="Assistant is typing">
            {[0, 1, 2].map(i => (
                <span key={i} className="typing-dot w-2 h-2 rounded-full bg-forest" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
        </div>
    );
}

function ChatView() {
    const { current, pendingConversationId, send } = useAssistant();
    const { customer } = useStore();
    const [draft, setDraft] = useState('');
    const endRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const messages = current?.messages ?? [];
    const isPending = pendingConversationId !== null;
    const isTypingHere = isPending && (pendingConversationId === current?.id || !current);

    useEffect(() => {
        endRef.current?.scrollIntoView({ block: 'end' });
    }, [messages.length, isTypingHere]);

    useEffect(() => {
        inputRef.current?.focus();
    }, [current?.id]);

    const submit = (e?: FormEvent) => {
        e?.preventDefault();
        if (!draft.trim() || isPending) return;
        send(draft);
        setDraft('');
    };

    return (
        <>
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" aria-live="polite">
                {messages.length === 0 && !isTypingHere && (
                    <div>
                        <p className="font-display font-bold text-xl leading-tight">
                            Hi{customer ? ` ${customer.name.split(' ')[0]}` : ''}, what can I help with?
                        </p>
                        <p className="text-sm text-muted mt-1.5">I can find products, check your orders, manage your basket and answer questions about delivery and returns.</p>
                        <div className="flex flex-col items-start gap-2 mt-4">
                            {SUGGESTIONS.map(s => (
                                <button key={s} type="button" onClick={() => send(s)} className="text-sm text-left px-3 py-1.5 rounded-full border border-line hover:border-forest hover:bg-forest-soft">
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                {messages.map((m, i) => <MessageBubble key={m.id} message={m} isLatest={i === messages.length - 1} />)}
                {isTypingHere && <TypingIndicator />}
                <div ref={endRef} />
            </div>
            <form onSubmit={submit} className="border-t border-line p-3 flex items-end gap-2">
                <label htmlFor="assistant-input" className="sr-only">Message the assistant</label>
                <textarea
                    id="assistant-input"
                    ref={inputRef}
                    rows={1}
                    value={draft}
                    onChange={e => setDraft(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) submit(e);
                    }}
                    placeholder="Ask about products, orders or delivery"
                    className="flex-1 resize-none max-h-28 rounded-md border border-line px-3 py-2 text-[15px] outline-none focus:border-forest"
                />
                <button
                    type="submit"
                    disabled={!draft.trim() || isPending}
                    className="w-10 h-10 shrink-0 rounded-md bg-forest text-white flex items-center justify-center hover:bg-forest-dark disabled:bg-line disabled:text-muted"
                    aria-label="Send message"
                >
                    <SendIcon className="w-5 h-5" />
                </button>
            </form>
        </>
    );
}

function HistoryView() {
    const { conversations, current, selectChat, deleteChat, newChat } = useAssistant();
    return (
        <div className="flex-1 overflow-y-auto p-3">
            <button type="button" onClick={newChat} className="w-full flex items-center justify-center gap-2 rounded-md border-2 border-forest text-forest font-semibold py-2 hover:bg-forest-soft">
                <PlusIcon className="w-4 h-4" /> Start a new chat
            </button>
            {conversations.length === 0 ? (
                <p className="text-sm text-muted text-center mt-6">Your chats will appear here, so you can pick up where you left off.</p>
            ) : (
                <ul className="mt-3 space-y-1">
                    {conversations.map(c => (
                        <li key={c.id} className={`group flex items-center rounded-md ${c.id === current?.id ? 'bg-forest-soft' : 'hover:bg-mist'}`}>
                            <button type="button" onClick={() => selectChat(c.id)} className="flex-1 min-w-0 text-left px-3 py-2.5">
                                <span className="block text-sm font-medium truncate">{c.title}</span>
                                <span className="block text-xs text-muted">{timeAgo(c.updatedAt)} · {c.messages.length} messages</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => deleteChat(c.id)}
                                className="p-2 mr-1 rounded text-muted hover:text-sale opacity-60 group-hover:opacity-100"
                                aria-label={`Delete chat "${c.title}"`}
                            >
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function HeaderButton({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            aria-pressed={active}
            className={`w-9 h-9 rounded-md flex items-center justify-center hover:bg-white/15 ${active ? 'bg-white/20' : ''}`}
        >
            {children}
        </button>
    );
}

export function AssistantWidget() {
    const { isOpen, isExpanded, view, open, close, toggleExpanded, setView, newChat } = useAssistant();

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, close]);

    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => open()}
                className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-forest text-white pl-4 pr-5 py-3.5 font-semibold shadow-[0_8px_24px_rgba(14,90,67,0.35)] hover:bg-forest-dark"
            >
                <ChatIcon className="w-5 h-5 text-sun" />
                Ask the assistant
            </button>
        );
    }

    const size = isExpanded ? 'sm:w-[680px] sm:h-[calc(100vh-40px)]' : 'sm:w-[400px] sm:h-[min(640px,calc(100vh-40px))]';

    return (
        <section
            role="dialog"
            aria-label="Shopping assistant"
            className={`animate-panel-in fixed z-40 inset-0 sm:inset-auto sm:bottom-5 sm:right-5 ${size} bg-white sm:rounded-xl border border-line shadow-[0_16px_48px_rgba(22,25,31,0.22)] flex flex-col overflow-hidden`}
        >
            <header className="bg-forest text-white px-3 py-2.5 flex items-center gap-1">
                <div className="flex-1 min-w-0 pl-1">
                    <p className="font-display font-bold leading-tight">{view === 'history' ? 'Your chats' : 'Stockroom assistant'}</p>
                    <p className="text-xs text-white/75 truncate">{view === 'history' ? 'Pick one to continue' : 'Products, orders, delivery and returns'}</p>
                </div>
                <HeaderButton label="Your chats" onClick={() => setView(view === 'history' ? 'chat' : 'history')} active={view === 'history'}>
                    <HistoryIcon className="w-5 h-5" />
                </HeaderButton>
                <HeaderButton label="New chat" onClick={newChat}>
                    <PlusIcon className="w-5 h-5" />
                </HeaderButton>
                <span className="hidden sm:contents">
                    <HeaderButton label={isExpanded ? 'Make smaller' : 'Make larger'} onClick={toggleExpanded}>
                        {isExpanded ? <ShrinkIcon className="w-5 h-5" /> : <ExpandIcon className="w-5 h-5" />}
                    </HeaderButton>
                </span>
                <HeaderButton label="Close assistant" onClick={close}>
                    <CloseIcon className="w-5 h-5" />
                </HeaderButton>
            </header>
            {view === 'history' ? <HistoryView /> : <ChatView />}
        </section>
    );
}
