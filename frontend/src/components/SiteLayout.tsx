import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import type { Category } from '../../../shared/types/store.types';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import { useStore } from '../store/StoreContext';
import { AssistantWidget } from '../assistant/AssistantWidget';
import { BasketIcon, BoxIcon, HeartIcon, ReturnIcon, SearchIcon, StoreIcon, TruckIcon } from './icons';

export const STORE_NAME = 'Stockroom';

function Logo() {
    return (
        <Link to="/" className="flex items-center gap-2 shrink-0" aria-label={`${STORE_NAME} home`}>
            <svg viewBox="0 0 32 32" className="w-8 h-8" aria-hidden="true">
                <rect width="32" height="32" rx="7" fill="var(--color-forest)" />
                <path d="M8 12.5 16 8l8 4.5v9L16 26l-8-4.5zM8 12.5 16 17l8-4.5M16 17v9" fill="none" stroke="var(--color-sun)" strokeWidth="2.4" strokeLinejoin="round" />
            </svg>
            <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight">{STORE_NAME}</span>
        </Link>
    );
}

function SearchBar() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [query, setQuery] = useState(params.get('q') ?? '');

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    };

    return (
        <form onSubmit={submit} role="search" className="flex-1 flex items-center rounded-md border-2 border-ink/80 focus-within:border-forest bg-white">
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <input
                id="site-search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search for products or brands"
                className="flex-1 min-w-0 px-3.5 py-2.5 bg-transparent outline-none placeholder:text-muted"
            />
            <button type="submit" className="px-3.5 self-stretch bg-ink text-white hover:bg-forest" aria-label="Search">
                <SearchIcon className="w-5 h-5" />
            </button>
        </form>
    );
}

function HeaderLink({ to, label, count, icon }: { to: string; label: string; count?: number; icon: React.ReactNode }) {
    return (
        <Link to={to} className="relative flex flex-col items-center gap-0.5 px-1.5 sm:px-2 py-1 rounded-md hover:bg-mist min-w-12 sm:min-w-14">
            <span className="relative">
                {icon}
                {!!count && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-5 h-5 px-1 rounded-full bg-sun text-ink text-[11px] font-bold flex items-center justify-center tabular">
                        {count}
                    </span>
                )}
            </span>
            <span className="text-xs font-medium">{label}</span>
        </Link>
    );
}

function SiteHeader() {
    const { basket, wishlist } = useStore();
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        api.categories().then(setCategories).catch(() => setCategories([]));
    }, []);

    return (
        <header className="border-b border-line bg-white sticky top-0 z-30">
            <div className="bg-forest text-white text-sm">
                <div className="max-w-7xl mx-auto px-4 py-1.5 flex gap-6 justify-center sm:justify-start">
                    <span>Free delivery on orders over £30</span>
                    <span className="hidden sm:inline">Free click & collect, ready in 4 hours</span>
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-3">
                <Logo />
                <div className="order-last sm:order-none w-full sm:w-auto flex-1 flex">
                    <SearchBar />
                </div>
                <nav className="flex items-center sm:gap-1 ml-auto" aria-label="Your account">
                    <HeaderLink to="/orders" label="Orders" icon={<BoxIcon className="w-6 h-6" />} />
                    <HeaderLink to="/wishlist" label="Wishlist" count={wishlist.length} icon={<HeartIcon className="w-6 h-6" />} />
                    <HeaderLink
                        to="/basket"
                        label={basket.totalQuantity ? formatPrice(basket.totalPrice) : 'Basket'}
                        count={basket.totalQuantity}
                        icon={<BasketIcon className="w-6 h-6" />}
                    />
                </nav>
            </div>
            <nav className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto" aria-label="Categories">
                {categories.map(c => (
                    <NavLink
                        key={c.slug}
                        to={`/category/${c.slug}`}
                        className={({ isActive }) =>
                            `whitespace-nowrap px-3 py-2.5 text-sm font-medium border-b-[3px] ${isActive ? 'border-forest text-forest' : 'border-transparent hover:border-line'}`
                        }
                    >
                        {c.name}
                    </NavLink>
                ))}
            </nav>
        </header>
    );
}

function SiteFooter() {
    const promises = [
        { icon: <TruckIcon className="w-6 h-6" />, title: 'Free delivery over £30', text: 'Usually with you in 2 working days.' },
        { icon: <StoreIcon className="w-6 h-6" />, title: 'Free click & collect', text: 'From 5 East London stores, ready in 4 hours.' },
        { icon: <ReturnIcon className="w-6 h-6" />, title: '30-day returns', text: 'Changed your mind? Bring it back for a refund.' },
    ];
    return (
        <footer className="mt-20 border-t border-line bg-mist">
            <div className="max-w-7xl mx-auto px-4 py-10 grid sm:grid-cols-3 gap-8">
                {promises.map(p => (
                    <div key={p.title} className="flex gap-3">
                        <span className="text-forest shrink-0">{p.icon}</span>
                        <div>
                            <p className="font-semibold">{p.title}</p>
                            <p className="text-sm text-muted">{p.text}</p>
                        </div>
                    </div>
                ))}
            </div>
            <p className="max-w-7xl mx-auto px-4 pb-8 text-sm text-muted">
                {STORE_NAME} is a demo store built to show an AI shopping assistant. Orders are not real and nothing will be charged.
            </p>
        </footer>
    );
}

function Toast() {
    const { notice } = useStore();
    if (!notice) return null;
    return (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-4 py-2.5 rounded-md text-sm font-medium shadow-lg">
            {notice}
        </div>
    );
}

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

export function SiteLayout() {
    return (
        <div className="min-h-screen flex flex-col">
            <ScrollToTop />
            <SiteHeader />
            <main className="flex-1">
                <Outlet />
            </main>
            <SiteFooter />
            <Toast />
            <AssistantWidget />
        </div>
    );
}
