import type { Order } from '../../../shared/types/store.types';

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });

export const formatPrice = (value: number | string | null | undefined): string => {
    const n = typeof value === 'number' ? value : parseFloat(String(value ?? '').replace(/[^0-9.]/g, ''));
    return isNaN(n) ? 'Price unavailable' : gbp.format(n);
};

export const formatDate = (iso: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    new Date(iso).toLocaleDateString('en-GB', options);

/** "today", "tomorrow", "Friday 6 Dec" */
export const friendlyDay = (iso: string): string => {
    const date = new Date(iso);
    const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const diffDays = Math.round((startOf(date) - startOf(new Date())) / 86400000);
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'tomorrow';
    if (diffDays === -1) return 'yesterday';
    return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
};

export const timeAgo = (timestamp: number): string => {
    const minutes = Math.round((Date.now() - timestamp) / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    const days = Math.round(hours / 24);
    return days === 1 ? 'yesterday' : `${days} days ago`;
};

export const orderTotal = (order: Order): number =>
    order.products.reduce((sum, item) => sum + item.priceAtTime * item.quantity, 0) + (order.deliveryCharge ?? 0);

/** What the customer most wants to know about an order, in one line. */
export const orderHeadline = (order: Order): string => {
    if (!order.deliveryDate) return order.status;
    const day = friendlyDay(order.deliveryDate);
    const isCollection = order.fulfilment === 'collection';
    switch (order.status) {
        case 'Delivered':
            return isCollection ? `Collected ${day}` : `Delivered ${day}`;
        case 'Out for Delivery':
            return `Arriving ${day}`;
        case 'Cancelled':
        case 'Returned':
            return order.status;
        default:
            return isCollection ? `Ready to collect ${day} from ${order.collectionStore}` : `Arriving ${day}`;
    }
};

export const FREE_DELIVERY_THRESHOLD = 30;
export const DELIVERY_CHARGE = 3.95;
