import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { CatalogueProduct } from '../../../shared/types/store.types';
import { api } from '../lib/api';
import { useStore } from '../store/StoreContext';
import { useAssistant } from '../assistant/AssistantContext';
import { ProductArt } from '../components/ProductArt';
import { PriceTag } from '../components/PriceTag';
import { Rating } from '../components/Rating';
import { ProductGrid } from '../components/ProductTile';
import { ChatIcon, HeartIcon, StoreIcon, TruckIcon } from '../components/icons';

export function ProductPage() {
    const { id = '' } = useParams();
    const { addToBasket, isWishlisted, toggleWishlist } = useStore();
    const { open } = useAssistant();
    const [product, setProduct] = useState<CatalogueProduct | null | undefined>(undefined);
    const [related, setRelated] = useState<CatalogueProduct[]>([]);
    const [categoryName, setCategoryName] = useState('');

    useEffect(() => {
        setProduct(undefined);
        api.product(id)
            .then(p => {
                setProduct(p);
                api.categories().then(cs => setCategoryName(cs.find(c => c.slug === p.category)?.name ?? ''));
                return api.products({ category: p.category });
            })
            .then(list => setRelated(list.filter(p => p.id !== id).slice(0, 4)))
            .catch(() => setProduct(null));
    }, [id]);

    if (product === undefined) return <p className="max-w-7xl mx-auto px-4 pt-8 text-muted">Loading…</p>;
    if (product === null) {
        return (
            <div className="max-w-7xl mx-auto px-4 pt-8">
                <h1 className="font-display font-bold text-2xl">This product isn't available</h1>
                <Link to="/" className="text-forest font-semibold hover:underline mt-2 inline-block">Back to the home page</Link>
            </div>
        );
    }

    const saved = isWishlisted(product.id);
    const inStock = product.stock > 0;

    return (
        <div className="max-w-7xl mx-auto px-4 pt-8">
            <nav className="text-sm text-muted mb-5" aria-label="Breadcrumb">
                <Link to="/" className="hover:underline">Home</Link> / <Link to={`/category/${product.category}`} className="hover:underline">{categoryName}</Link>
            </nav>

            <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
                <ProductArt name={product.name} category={product.category} className="aspect-square rounded-xl" />

                <div>
                    <p className="text-muted">{product.brand}</p>
                    <h1 className="font-display font-extrabold text-3xl lg:text-4xl leading-tight tracking-tight mt-1">{product.name}</h1>
                    <div className="mt-3"><Rating rating={product.rating} reviewCount={product.reviewCount} /></div>
                    <div className="mt-6"><PriceTag price={product.price} wasPrice={product.wasPrice} size="lg" /></div>

                    <ul className="mt-6 space-y-2 text-sm">
                        <li className="flex items-center gap-2.5"><TruckIcon className="w-5 h-5 text-forest" />{inStock ? 'Delivery in 2 working days, free over £30' : 'Out of stock for delivery'}</li>
                        <li className="flex items-center gap-2.5"><StoreIcon className="w-5 h-5 text-forest" />{inStock ? `Click & collect: ${product.stock} in stock across 5 stores` : 'Not available to collect'}</li>
                    </ul>

                    <div className="flex gap-3 mt-7">
                        <button
                            type="button"
                            onClick={() => addToBasket(product.id)}
                            disabled={!inStock}
                            className="flex-1 rounded-md bg-forest text-white font-semibold py-3.5 hover:bg-forest-dark disabled:bg-line disabled:text-muted"
                        >
                            {inStock ? 'Add to basket' : 'Out of stock'}
                        </button>
                        <button
                            type="button"
                            onClick={() => toggleWishlist(product.id, product.name)}
                            aria-pressed={saved}
                            className={`px-4 rounded-md border-2 font-semibold flex items-center gap-2 ${saved ? 'border-sale text-sale' : 'border-line hover:border-ink'}`}
                        >
                            <HeartIcon filled={saved} className="w-5 h-5" />
                            <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => open(`Tell me about the ${product.name}. Who is it best for, and what should I know before buying?`)}
                        className="mt-3 w-full rounded-md border-2 border-forest text-forest font-semibold py-3 flex items-center justify-center gap-2 hover:bg-forest-soft"
                    >
                        <ChatIcon className="w-5 h-5" /> Ask the assistant about this product
                    </button>

                    <div className="mt-8 border-t border-line pt-6">
                        <h2 className="font-display font-bold text-lg">Overview</h2>
                        <p className="mt-2 leading-relaxed max-w-[60ch]">{product.description}</p>
                        <ul className="mt-4 space-y-1.5">
                            {product.features.map(f => (
                                <li key={f} className="flex gap-2.5"><span className="text-forest font-bold" aria-hidden="true">✓</span>{f}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section className="mt-16" aria-labelledby="related-heading">
                    <h2 id="related-heading" className="font-display font-bold text-2xl mb-5">You might also like</h2>
                    <ProductGrid products={related} />
                </section>
            )}
        </div>
    );
}
