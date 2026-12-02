import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import type { Order } from '../../../shared/types/store.types';
import { api } from '../lib/api';
import { formatDate, formatPrice, orderHeadline, orderTotal } from '../lib/format';
import { useAssistant } from '../assistant/AssistantContext';
import { StatusBadge } from '../assistant/ResultCards';
import { ProductArt } from '../components/ProductArt';
import { ChatIcon } from '../components/icons';

export function OrdersPage() {
    const [orders, setOrders] = useState<Order[] | null>(null);

    useEffect(() => {
        api.orders().then(setOrders).catch(() => setOrders([]));
    }, []);

    return (
        <div className="max-w-4xl mx-auto px-4 pt-8">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">Your orders</h1>
            {orders === null ? (
                <p className="text-muted mt-6">Loading orders…</p>
            ) : orders.length === 0 ? (
                <p className="text-muted mt-6">You haven't placed any orders yet.</p>
            ) : (
                <ul className="mt-6 space-y-4">
                    {orders.map(order => (
                        <li key={order.orderId}>
                            <Link to={`/orders/${order.orderId}`} className="block border border-line rounded-lg p-5 hover:border-forest">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                    <span className="font-display font-bold text-lg">{orderHeadline(order)}</span>
                                    <StatusBadge status={order.status} />
                                    <span className="ml-auto text-sm text-muted tabular">{order.orderId}</span>
                                </div>
                                <div className="flex items-center gap-3 mt-4">
                                    {order.products.slice(0, 4).map(item => (
                                        <ProductArt key={item.productId} name={item.name} category={item.category} image={item.image} className="w-14 h-14 rounded-md" />
                                    ))}
                                    <p className="text-sm text-muted ml-2 line-clamp-2">{order.products.map(p => p.name).join(', ')}</p>
                                </div>
                                <p className="text-sm text-muted mt-4">
                                    Ordered {formatDate(order.orderDate)} · <span className="tabular">{formatPrice(orderTotal(order))}</span>
                                </p>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const DELIVERY_STEPS = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
const COLLECTION_STEPS = ['Processing', 'Ready to collect', 'Delivered'];

function Tracker({ order }: { order: Order }) {
    const steps = order.fulfilment === 'collection' ? COLLECTION_STEPS : DELIVERY_STEPS;
    const label = (step: string) => (order.fulfilment === 'collection' && step === 'Delivered' ? 'Collected' : step);
    const currentIndex = Math.max(0, steps.indexOf(order.status));

    return (
        <ol className="flex mt-6" aria-label="Order progress">
            {steps.map((step, i) => {
                const done = i <= currentIndex;
                return (
                    <li key={step} className="flex-1 flex flex-col items-start" aria-current={i === currentIndex ? 'step' : undefined}>
                        <div className="w-full flex items-center">
                            <span className={`w-4 h-4 rounded-full shrink-0 border-2 ${done ? 'bg-forest border-forest' : 'bg-white border-line'}`} />
                            {i < steps.length - 1 && <span className={`h-1 flex-1 ${i < currentIndex ? 'bg-forest' : 'bg-line'}`} />}
                        </div>
                        <span className={`text-xs sm:text-sm mt-2 pr-2 ${done ? 'font-semibold' : 'text-muted'}`}>{label(step)}</span>
                    </li>
                );
            })}
        </ol>
    );
}

export function OrderDetailPage() {
    const { orderId = '' } = useParams();
    const [params] = useSearchParams();
    const justPlaced = params.get('placed') === '1';
    const { open } = useAssistant();
    const [order, setOrder] = useState<Order | null | undefined>(undefined);

    useEffect(() => {
        api.order(orderId).then(setOrder).catch(() => setOrder(null));
    }, [orderId]);

    if (order === undefined) return <p className="max-w-4xl mx-auto px-4 pt-8 text-muted">Loading order…</p>;
    if (order === null) {
        return (
            <div className="max-w-4xl mx-auto px-4 pt-8">
                <h1 className="font-display font-bold text-2xl">We couldn't find order {orderId}</h1>
                <Link to="/orders" className="text-forest font-semibold hover:underline mt-2 inline-block">See all your orders</Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 pt-8">
            {justPlaced && (
                <div className="mb-6 p-5 rounded-lg bg-forest text-white" role="status">
                    <p className="font-display font-bold text-xl">Thanks, your order is placed.</p>
                    <p className="text-white/85 mt-1">You can ask the assistant about it any time.</p>
                </div>
            )}

            <nav className="text-sm text-muted mb-2"><Link to="/orders" className="hover:underline">Your orders</Link> / {order.orderId}</nav>
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display font-extrabold text-3xl tracking-tight">{orderHeadline(order)}</h1>
                <StatusBadge status={order.status} />
            </div>
            <Tracker order={order} />

            <div className="grid sm:grid-cols-3 gap-4 mt-8 text-sm">
                <div className="p-4 rounded-lg bg-mist">
                    <p className="text-muted">{order.fulfilment === 'collection' ? 'Collect from' : 'Courier'}</p>
                    <p className="font-semibold mt-0.5">{order.fulfilment === 'collection' ? `${order.collectionStore} store` : order.courier ?? 'Assigned when shipped'}</p>
                    {order.trackingNumber && <p className="tabular text-muted">{order.trackingNumber}</p>}
                </div>
                <div className="p-4 rounded-lg bg-mist">
                    <p className="text-muted">Ordered</p>
                    <p className="font-semibold mt-0.5">{formatDate(order.orderDate, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div className="p-4 rounded-lg bg-mist">
                    <p className="text-muted">Paid with</p>
                    <p className="font-semibold mt-0.5">{order.paymentMethod}</p>
                </div>
            </div>

            <ul className="mt-8 divide-y divide-line border-y border-line">
                {order.products.map(item => (
                    <li key={item.productId} className="flex items-center gap-4 py-4">
                        <ProductArt name={item.name} category={item.category} image={item.image} className="w-16 h-16 rounded-md shrink-0" />
                        <Link to={`/product/${item.productId}`} className="flex-1 font-semibold hover:underline">{item.quantity > 1 && `${item.quantity} × `}{item.name}</Link>
                        <span className="tabular">{formatPrice(item.priceAtTime * item.quantity)}</span>
                    </li>
                ))}
                {(order.deliveryCharge ?? 0) > 0 && (
                    <li className="flex justify-between py-3 text-sm"><span>Delivery</span><span className="tabular">{formatPrice(order.deliveryCharge)}</span></li>
                )}
                <li className="flex justify-between py-3 font-semibold"><span>Total</span><span className="tabular">{formatPrice(orderTotal(order))}</span></li>
            </ul>

            <button
                type="button"
                onClick={() => open(`I have a question about my order ${order.orderId}.`)}
                className="mt-6 rounded-md border-2 border-forest text-forest font-semibold px-5 py-3 flex items-center gap-2 hover:bg-forest-soft"
            >
                <ChatIcon className="w-5 h-5" /> Ask the assistant about this order
            </button>
        </div>
    );
}
