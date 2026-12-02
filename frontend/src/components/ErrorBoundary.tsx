import { Component, type ReactNode } from 'react';

/** Shows a recovery message instead of a blank page if a component crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error: unknown) {
        console.error('Page crashed:', error);
    }

    render() {
        if (!this.state.hasError) return this.props.children;
        return (
            <div className="max-w-xl mx-auto px-4 py-20">
                <h1 className="font-display font-bold text-2xl">This page didn't load properly</h1>
                <p className="text-muted mt-2">Reload the page to try again. Your basket and chats are saved.</p>
                <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-md bg-forest text-white font-semibold px-5 py-3">
                    Reload page
                </button>
            </div>
        );
    }
}
