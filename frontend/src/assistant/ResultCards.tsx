import { useState } from 'react';
import { Link } from 'react-router';
import type { ProductSearchResult } from '../../../shared/types/product.types';
import type { Order } from '../../../shared/types/store.types';
import { ProductArt } from '../components/ProductArt';
import { formatDate, formatPrice, orderHeadline, orderTotal } from '../lib/format';
import { useStore } from '../store/StoreContext';
import { useAssistant } from './AssistantContext';

const isInternal = (url?: string | null) => !!url && url.startsWith('/');

function ProductRow({ product, selected, onToggleCompare }: {
    product: ProductSearchResult;
    selected: boolean;
    onToggleCompare: () => void;
}) {
    const { addToBasket } = useStore();
    const [added, setAdded] = useState(false);
    const add = async () => {
        if (await addToBasket(product.id, isInternal(product.url) ? undefined : product)) setAdded(true);
    };

    const title = isInternal(product.url)
        ? <Link to={product.url!} className="font-semibold text-sm leading-snug line-clamp-2 hover:underline">{product.name}</Link>
        : <a href={product.url ?? '#'} target="_blank" rel="noreferrer" className="font-semibold text-sm leading-snug line-clamp-2 hover:underline">{product.name}</a>;

    return (
        <li className="flex gap-3 p-2.5 border border-line rounded-lg bg-white">
            <ProductArt name={product.name} category={product.category} image={product.image} className="w-16 h-16 rounded-md shrink-0" />
            <div className="flex-1 min-w-0">
                {title}
                <p className="text-sm mt-0.5">
                    <span className="font-display font-bold tabular">{formatPrice(product.price)}</span>
                    {product.rating ? <span className="text-muted"> · ★ {product.rating}</span> : null}
                </p>
                <div className="flex items-center gap-3 mt-1.5">
                    <button type="button" onClick={add} className="text-xs font-semibold rounded bg-forest text-white px-2.5 py-1 hover:bg-forest-dark">
                        {added ? 'Added' : 'Add to basket'}
                    </button>
                    <label className="flex items-center gap-1.5 text-xs text-muted cursor-pointer">
                        <input type="checkbox" checked={selected} onChange={onToggleCompare} className="accent-forest" />
                        Compare
                    </label>
                </div>
            </div>
        </li>
    );
}

export function ProductResults({ products, source, onCompare }: {
    products: ProductSearchResult[];
    source?: string;
    onCompare: (names: string[]) => void;
}) {
    const [selected, setSelected] = useState<string[]>([]);
    if (products.length === 0) return null;

    const toggle = (name: string) =>
        setSelected(prev => prev.includes(name) ? prev.filter(n => n !== name) : prev.length < 4 ? [...prev, name] : prev);

    return (
        <div className="mt-2">
            {source === 'argos' && <p className="text-xs text-muted mb-1.5">Live results from Argos.co.uk</p>}
            <ul className="space-y-2">
                {products.slice(0, 6).map(p => (
                    <ProductRow key={p.id} product={p} selected={selected.includes(p.name ?? '')} onToggleCompare={() => toggle(p.name ?? '')} />
                ))}
            </ul>
            {selected.length >= 2 && (
                <button
                    type="button"
                    onClick={() => { onCompare(selected); setSelected([]); }}
                    className="mt-2 w-full rounded-md border-2 border-forest text-forest font-semibold text-sm py-2 hover:bg-forest-soft"
                >
                    Compare {selected.length} products
                </button>
            )}
        </div>
    );
}

export function ComparisonResults({ products }: { products: ProductSearchResult[] }) {
    if (products.length === 0) return null;
    const rows: [string, (p: ProductSearchResult) => React.ReactNode][] = [
        ['Price', p => <span className="font-display font-bold tabular">{formatPrice(p.price)}</span>],
        ['Rating', p => (p.rating ? `★ ${p.rating}` : 'n/a')],
        ['Brand', p => p.brand ?? 'n/a'],
        ['Stock', p => String(p.availability === true ? 'In Stock' : p.availability ?? 'n/a')],
    ];
    return (
        <div className="mt-2 overflow-x-auto border border-line rounded-lg bg-white">
            <table className="text-sm w-full">
                <thead>
                    <tr>
                        <th className="sr-only">Detail</th>
                        {products.map(p => (
                            <th key={p.id} className="p-2.5 align-top text-left font-semibold min-w-32 border-l first:border-l-0 border-line">
                                <ProductArt name={p.name} category={p.category} image={p.image} className="w-full h-16 rounded mb-1.5" />
                                <span className="line-clamp-2 leading-snug">{p.name}</span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([label, render]) => (
                        <tr key={label} className="border-t border-line">
                            <th scope="row" className="sr-only">{label}</th>
                            {products.map(p => (
                                <td key={p.id} className="p-2.5 border-l first:border-l-0 border-line">
                                    <span className="block text-[11px] text-muted">{label}</span>
                                    {render(p)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const STATUS_STYLES: Record<string, string> = {
    Delivered: 'bg-mist text-ink',
    'Out for Delivery': 'bg-sun text-ink',
    Shipped: 'bg-forest-soft text-forest-dark',
    Processing: 'bg-forest-soft text-forest-dark',
    Packed: 'bg-forest-soft text-forest-dark',
};

export function StatusBadge({ status }: { status: string }) {
    return <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${STATUS_STYLES[status] ?? 'bg-mist text-muted'}`}>{status}</span>;
}

export function OrderResults({ orders }: { orders: Order[] }) {
    if (orders.length === 0) return null;
    return (
        <ul className="mt-2 space-y-2">
            {orders.map(order => (
                <li key={order.orderId} className="p-3 border border-line rounded-lg bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm tabular">{order.orderId}</span>
                        <StatusBadge status={order.status} />
                    </div>
                    <p className="text-sm font-medium mt-1">{orderHeadline(order)}</p>
                    <p className="text-xs text-muted mt-0.5 line-clamp-2">
                        {order.products.map(p => `${p.quantity > 1 ? `${p.quantity} × ` : ''}${p.name}`).join(', ')}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-sm">
                        <span className="text-muted">Ordered {formatDate(order.orderDate, { day: 'numeric', month: 'short' })} · <span className="tabular">{formatPrice(orderTotal(order))}</span></span>
                        <Link to={`/orders/${order.orderId}`} className="font-semibold text-forest hover:underline">View order</Link>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function BasketSummary({ basket }: { basket?: { totalQuantity: number; totalPrice: number } }) {
    if (!basket || basket.totalQuantity === 0) return null;
    return (
        <div className="mt-2 p-3 border border-line rounded-lg bg-white flex items-center justify-between gap-3 text-sm">
            <span>
                <span className="font-semibold">{basket.totalQuantity} {basket.totalQuantity === 1 ? 'item' : 'items'}</span>
                <span className="text-muted"> · <span className="tabular">{formatPrice(basket.totalPrice)}</span></span>
            </span>
            <span className="flex gap-3">
                <Link to="/basket" className="font-semibold text-forest hover:underline">View basket</Link>
                <Link to="/checkout" className="font-semibold text-forest hover:underline">Checkout</Link>
            </span>
        </div>
    );
}

export function DecisionQuestion({ question, progress, disabled }: {
    question: { id: string; text: string; options: { label: string; value: string }[] };
    progress: number;
    disabled: boolean;
}) {
    const { send } = useAssistant();
    return (
        <div className="mt-2 p-3 border border-line rounded-lg bg-white">
            <div className="flex items-center justify-between gap-3 mb-2.5">
                <p className="font-semibold text-sm">{question.text}</p>
                <div className="w-16 h-1.5 rounded-full bg-mist shrink-0" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Questions answered">
                    <div className="h-full rounded-full bg-forest" style={{ width: `${Math.max(progress, 8)}%` }} />
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                {question.options.map(option => (
                    <button
                        key={option.label}
                        type="button"
                        disabled={disabled}
                        onClick={() => send(option.label)}
                        className="text-sm px-3 py-1.5 rounded-full border border-line hover:border-forest hover:bg-forest-soft disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}
