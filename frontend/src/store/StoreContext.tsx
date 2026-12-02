import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Basket } from '../../../backend/src/types/basket.types';
import type { ProductSearchResult } from '../../../shared/types/product.types';
import type { Customer, WishlistEntry } from '../../../shared/types/store.types';
import { api } from '../lib/api';

interface StoreContextValue {
    customer: Customer | null;
    basket: Basket;
    wishlist: WishlistEntry[];
    notice: string | null;
    addToBasket: (productId: string, product?: ProductSearchResult) => Promise<boolean>;
    setQuantity: (productId: string, quantity: number) => Promise<void>;
    removeFromBasket: (productId: string) => Promise<void>;
    isWishlisted: (productId: string) => boolean;
    toggleWishlist: (productId: string, name?: string) => Promise<void>;
    refresh: () => Promise<void>;
    notify: (message: string) => void;
}

const EMPTY_BASKET: Basket = { items: [], totalQuantity: 0, totalPrice: 0 };
const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [basket, setBasket] = useState<Basket>(EMPTY_BASKET);
    const [wishlist, setWishlist] = useState<WishlistEntry[]>([]);
    const [notice, setNotice] = useState<string | null>(null);

    const notify = useCallback((message: string) => {
        setNotice(message);
        window.setTimeout(() => setNotice(current => (current === message ? null : current)), 2600);
    }, []);

    const refresh = useCallback(async () => {
        try {
            const [b, w] = await Promise.all([api.basket(), api.wishlist()]);
            setBasket(b);
            setWishlist(w);
        } catch (error) {
            console.error('Could not load basket or wishlist', error);
        }
    }, []);

    useEffect(() => {
        api.me().then(setCustomer).catch(() => setCustomer(null));
        refresh();
    }, [refresh]);

    const addToBasket = useCallback(async (productId: string, product?: ProductSearchResult) => {
        try {
            setBasket(await api.addToBasket(productId, product));
            notify('Added to your basket');
            return true;
        } catch (error) {
            notify(error instanceof Error ? error.message : 'Could not add to basket');
            return false;
        }
    }, [notify]);

    const setQuantity = useCallback(async (productId: string, quantity: number) => {
        setBasket(await api.setQuantity(productId, quantity));
    }, []);

    const removeFromBasket = useCallback(async (productId: string) => {
        setBasket(await api.removeFromBasket(productId));
    }, []);

    const isWishlisted = useCallback((productId: string) => wishlist.some(w => w.productId === productId), [wishlist]);

    const toggleWishlist = useCallback(async (productId: string, name?: string) => {
        if (wishlist.some(w => w.productId === productId)) {
            setWishlist(await api.removeFromWishlist(productId));
            notify(`Removed${name ? ` ${name}` : ''} from your wishlist`);
        } else {
            setWishlist(await api.addToWishlist(productId));
            notify(`Saved${name ? ` ${name}` : ''} to your wishlist`);
        }
    }, [wishlist, notify]);

    const value = useMemo(() => ({
        customer, basket, wishlist, notice, addToBasket, setQuantity, removeFromBasket, isWishlisted, toggleWishlist, refresh, notify,
    }), [customer, basket, wishlist, notice, addToBasket, setQuantity, removeFromBasket, isWishlisted, toggleWishlist, refresh, notify]);

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
    const context = useContext(StoreContext);
    if (!context) throw new Error('useStore must be used inside StoreProvider');
    return context;
}
