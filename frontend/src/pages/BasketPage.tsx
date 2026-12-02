import { Link } from 'react-router';
import type { BasketItem } from '../../../backend/src/types/basket.types';
import { useStore } from '../store/StoreContext';
import { ProductArt } from '../components/ProductArt';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD, formatPrice } from '../lib/format';

function ItemLink({ item }: { item: BasketItem }) {
    const { product } = item;
    return product.url?.startsWith('/') || !product.url
        ? <Link to={`/product/${product.id}`} className="font-semibold leading-snug hover:underline">{product.name}</Link>
        : <a href={product.url} target="_blank" rel="noreferrer" className="font-semibold leading-snug hover:underline">{product.name}</a>;
}

export function OrderSummary({ subtotal, delivery, children }: { subtotal: number; delivery: number | null; children?: React.ReactNode }) {
    return (
        <aside className="border border-line rounded-lg p-5 self-start lg:sticky lg:top-40">
            <h2 className="font-display font-bold text-xl">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular">{formatPrice(subtotal)}</dd></div>
                <div className="flex justify-between">
                    <dt>Delivery</dt>
                    <dd className="tabular">{delivery === null ? 'Chosen at checkout' : delivery === 0 ? 'Free' : formatPrice(delivery)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 mt-3 text-base font-semibold">
                    <dt>Total</dt><dd className="tabular">{formatPrice(subtotal + (delivery ?? 0))}</dd>
                </div>
            </dl>
            {children}
        </aside>
    );
}

export function BasketPage() {
    const { basket, setQuantity, removeFromBasket } = useStore();
    const untilFree = FREE_DELIVERY_THRESHOLD - basket.totalPrice;

    return (
        <div className="max-w-7xl mx-auto px-4 pt-8">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">Your basket</h1>

            {basket.items.length === 0 ? (
                <div className="mt-6">
                    <p className="text-muted">Your basket is empty.</p>
                    <Link to="/" className="mt-4 inline-block rounded-md bg-forest text-white font-semibold px-5 py-3 hover:bg-forest-dark">Start shopping</Link>
                </div>
            ) : (
                <div className="grid lg:grid-cols-[1fr_340px] gap-8 mt-6">
                    <ul className="divide-y divide-line border-y border-line">
                        {basket.items.map(item => (
                            <li key={item.product.id} className="flex gap-4 py-5">
                                <ProductArt name={item.product.name} category={item.product.category} image={item.product.image} className="w-24 h-24 rounded-md shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <ItemLink item={item} />
                                    <p className="text-sm text-muted mt-0.5">{item.product.brand} · {formatPrice(item.price)} each</p>
                                    <div className="flex items-center gap-4 mt-3">
                                        <div className="flex items-center border border-line rounded-md" role="group" aria-label={`Quantity of ${item.product.name}`}>
                                            <button type="button" onClick={() => setQuantity(item.product.id, item.quantity - 1)} className="w-9 h-9 hover:bg-mist" aria-label="Decrease quantity">−</button>
                                            <span className="w-8 text-center tabular" aria-live="polite">{item.quantity}</span>
                                            <button type="button" onClick={() => setQuantity(item.product.id, item.quantity + 1)} className="w-9 h-9 hover:bg-mist" aria-label="Increase quantity">+</button>
                                        </div>
                                        <button type="button" onClick={() => removeFromBasket(item.product.id)} className="text-sm text-muted underline hover:text-sale">Remove</button>
                                    </div>
                                </div>
                                <p className="font-semibold tabular">{formatPrice(item.subtotal)}</p>
                            </li>
                        ))}
                    </ul>

                    <OrderSummary subtotal={basket.totalPrice} delivery={null}>
                        <p className="text-sm text-muted mt-3">
                            {untilFree > 0
                                ? `Spend ${formatPrice(untilFree)} more for free delivery (otherwise ${formatPrice(DELIVERY_CHARGE)}). Click & collect is always free.`
                                : 'Your order qualifies for free delivery.'}
                        </p>
                        <Link to="/checkout" className="mt-5 block text-center rounded-md bg-forest text-white font-semibold py-3.5 hover:bg-forest-dark">
                            Continue to checkout
                        </Link>
                    </OrderSummary>
                </div>
            )}
        </div>
    );
}
