import type { Basket } from '../../../backend/src/types/basket.types';
import type { ProductSearchResult } from '../../../shared/types/product.types';
import type { CatalogueProduct, Category, CheckoutRequest, Customer, Order, Store, WishlistEntry } from '../../../shared/types/store.types';
import type { ChatTurn } from '../types/chat';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}/api${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(body?.error || `Request failed (${response.status})`);
    }
    return body as T;
}

const post = <T>(path: string, data: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(data) });

export const api = {
    categories: () => request<Category[]>('/categories'),
    products: (params: { q?: string; category?: string } = {}) =>
        request<CatalogueProduct[]>(`/products?${new URLSearchParams(params as Record<string, string>)}`),
    product: (id: string) => request<CatalogueProduct>(`/products/${encodeURIComponent(id)}`),
    stores: () => request<Store[]>('/stores'),
    me: () => request<Customer>('/me'),

    basket: () => request<Basket>('/basket'),
    addToBasket: (productId: string, product?: ProductSearchResult) => post<Basket>('/basket/add', { productId, product }),
    setQuantity: (productId: string, quantity: number) =>
        request<Basket>(`/basket/${encodeURIComponent(productId)}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
    removeFromBasket: (productId: string) => request<Basket>(`/basket/${encodeURIComponent(productId)}`, { method: 'DELETE' }),

    wishlist: () => request<WishlistEntry[]>('/wishlist'),
    addToWishlist: (productId: string) => post<WishlistEntry[]>('/wishlist', { productId }),
    removeFromWishlist: (productId: string) => request<WishlistEntry[]>(`/wishlist/${encodeURIComponent(productId)}`, { method: 'DELETE' }),

    orders: () => request<Order[]>('/orders'),
    order: (orderId: string) => request<Order>(`/orders/${encodeURIComponent(orderId)}`),
    placeOrder: (checkout: CheckoutRequest) => post<Order>('/orders', checkout),

    chat: (message: string, conversationId: string, history: ChatTurn[]) =>
        post<{ reply: string; data?: any }>('/chat', { message, conversationId, history }),
};
