import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import type { Store } from '../../../shared/types/store.types';
import { api } from '../lib/api';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD, formatPrice } from '../lib/format';
import { useStore } from '../store/StoreContext';
import { OrderSummary } from './BasketPage';
import { StoreIcon, TruckIcon } from '../components/icons';

type Fulfilment = 'delivery' | 'collection';

function Option({ value, current, onChange, icon, title, detail }: {
    value: Fulfilment; current: Fulfilment; onChange: (v: Fulfilment) => void; icon: React.ReactNode; title: string; detail: string;
}) {
    const checked = value === current;
    return (
        <label className={`flex gap-3 p-4 rounded-lg border-2 cursor-pointer ${checked ? 'border-forest bg-forest-soft/40' : 'border-line hover:border-ink'}`}>
            <input type="radio" name="fulfilment" value={value} checked={checked} onChange={() => onChange(value)} className="mt-1 accent-forest" />
            <span className="text-forest mt-0.5">{icon}</span>
            <span>
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-muted">{detail}</span>
            </span>
        </label>
    );
}

export function CheckoutPage() {
    const { basket, customer, refresh } = useStore();
    const navigate = useNavigate();
    const [stores, setStores] = useState<Store[]>([]);
    const [fulfilment, setFulfilment] = useState<Fulfilment>('delivery');
    const [storeId, setStoreId] = useState('');
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api.stores().then(list => {
            setStores(list);
            setStoreId(list[0]?.storeId ?? '');
        });
    }, []);

    if (basket.items.length === 0 && !placing) return <Navigate to="/basket" replace />;

    const delivery = fulfilment === 'collection' || basket.totalPrice >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;

    const placeOrder = async () => {
        setPlacing(true);
        setError(null);
        try {
            const order = await api.placeOrder({ fulfilment, storeId: fulfilment === 'collection' ? storeId : undefined });
            await refresh();
            navigate(`/orders/${order.orderId}?placed=1`);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'The order could not be placed.');
            setPlacing(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 pt-8">
            <nav className="text-sm text-muted mb-2"><Link to="/basket" className="hover:underline">Back to basket</Link></nav>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">Checkout</h1>

            <div className="grid lg:grid-cols-[1fr_340px] gap-8 mt-6">
                <div className="space-y-8">
                    <section aria-labelledby="fulfilment-heading">
                        <h2 id="fulfilment-heading" className="font-display font-bold text-xl mb-3">How would you like to get your order?</h2>
                        <div className="grid sm:grid-cols-2 gap-3">
                            <Option value="delivery" current={fulfilment} onChange={setFulfilment} icon={<TruckIcon className="w-6 h-6" />}
                                title="Home delivery" detail={basket.totalPrice >= FREE_DELIVERY_THRESHOLD ? 'Free, in 2 working days' : `${formatPrice(DELIVERY_CHARGE)}, in 2 working days`} />
                            <Option value="collection" current={fulfilment} onChange={setFulfilment} icon={<StoreIcon className="w-6 h-6" />}
                                title="Click & collect" detail="Free, ready in about 4 hours" />
                        </div>

                        {fulfilment === 'delivery' && customer && (
                            <div className="mt-4 p-4 rounded-lg bg-mist">
                                <p className="text-sm text-muted">Delivering to</p>
                                <p className="font-semibold">{customer.name}</p>
                                <p>{customer.address.line1}, {customer.address.city} {customer.address.postcode}</p>
                            </div>
                        )}
                        {fulfilment === 'collection' && (
                            <label className="mt-4 block">
                                <span className="text-sm font-semibold">Collect from</span>
                                <select value={storeId} onChange={e => setStoreId(e.target.value)} className="mt-1 block w-full sm:w-80 border border-line rounded-md px-3 py-2.5 bg-white">
                                    {stores.map(s => <option key={s.storeId} value={s.storeId}>{s.name}, {s.postcode}</option>)}
                                </select>
                            </label>
                        )}
                    </section>

                    <section aria-labelledby="payment-heading">
                        <h2 id="payment-heading" className="font-display font-bold text-xl mb-3">Payment</h2>
                        <div className="p-4 rounded-lg border border-line flex items-center gap-3">
                            <span className="px-2 py-1 rounded bg-ink text-white text-xs font-bold">VISA</span>
                            <span>Visa ending 4242</span>
                            <span className="text-sm text-muted ml-auto">Saved card</span>
                        </div>
                        <p className="text-sm text-muted mt-2">This is a demo store, so no payment is taken.</p>
                    </section>

                    <section aria-labelledby="items-heading">
                        <h2 id="items-heading" className="font-display font-bold text-xl mb-3">Items</h2>
                        <ul className="text-sm divide-y divide-line border-y border-line">
                            {basket.items.map(i => (
                                <li key={i.product.id} className="flex justify-between gap-4 py-2.5">
                                    <span>{i.quantity} × {i.product.name}</span>
                                    <span className="tabular">{formatPrice(i.subtotal)}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>

                <OrderSummary subtotal={basket.totalPrice} delivery={delivery}>
                    {error && <p className="mt-3 text-sm text-sale" role="alert">{error}</p>}
                    <button
                        type="button"
                        onClick={placeOrder}
                        disabled={placing || (fulfilment === 'collection' && !storeId)}
                        className="mt-5 w-full rounded-md bg-forest text-white font-semibold py-3.5 hover:bg-forest-dark disabled:opacity-60"
                    >
                        {placing ? 'Placing order…' : `Place order · ${formatPrice(basket.totalPrice + delivery)}`}
                    </button>
                </OrderSummary>
            </div>
        </div>
    );
}
