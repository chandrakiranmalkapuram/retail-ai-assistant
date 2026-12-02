import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import type { CatalogueProduct, Category } from '../../../shared/types/store.types';
import { api } from '../lib/api';
import { useAssistant } from '../assistant/AssistantContext';
import { ProductGrid } from '../components/ProductTile';

type Sort = 'recommended' | 'price-asc' | 'price-desc' | 'rating';

const SORTERS: Record<Sort, (a: CatalogueProduct, b: CatalogueProduct) => number> = {
    recommended: (a, b) => b.reviewCount - a.reviewCount,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
};

/** Category listing (/category/:slug) and search results (/search?q=). */
export function ProductListPage() {
    const { slug } = useParams();
    const [params] = useSearchParams();
    const query = params.get('q') ?? '';
    const { open } = useAssistant();

    const [products, setProducts] = useState<CatalogueProduct[] | null>(null);
    const [category, setCategory] = useState<Category | null>(null);
    const [sort, setSort] = useState<Sort>('recommended');
    const [brand, setBrand] = useState<string | null>(null);

    useEffect(() => {
        setProducts(null);
        setBrand(null);
        api.products(slug ? { category: slug } : { q: query }).then(setProducts).catch(() => setProducts([]));
        if (slug) api.categories().then(cs => setCategory(cs.find(c => c.slug === slug) ?? null));
    }, [slug, query]);

    const brands = useMemo(() => [...new Set((products ?? []).map(p => p.brand))].sort(), [products]);
    const visible = useMemo(
        () => (products ?? []).filter(p => !brand || p.brand === brand).sort(SORTERS[sort]),
        [products, brand, sort]
    );

    const title = slug ? category?.name ?? '' : `Results for "${query}"`;

    return (
        <div className="max-w-7xl mx-auto px-4 pt-8">
            <nav className="text-sm text-muted mb-2" aria-label="Breadcrumb">
                <Link to="/" className="hover:underline">Home</Link> / <span className="text-ink">{slug ? title : 'Search'}</span>
            </nav>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">{title}</h1>

            {products === null ? (
                <p className="text-muted mt-8">Loading products…</p>
            ) : products.length === 0 ? (
                <div className="mt-8 max-w-lg border border-line rounded-lg p-6">
                    <p className="font-semibold">We don't stock anything matching "{query}".</p>
                    <p className="text-muted mt-1">The assistant can search Argos.co.uk live for it, or suggest something similar.</p>
                    <button type="button" onClick={() => open(`Find me ${query}`)} className="mt-4 rounded-md bg-forest text-white font-semibold px-4 py-2.5 hover:bg-forest-dark">
                        Ask the assistant
                    </button>
                </div>
            ) : (
                <>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-5 mb-6 pb-5 border-b border-line">
                        <p className="text-muted tabular">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
                        {brands.length > 1 && (
                            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by brand">
                                {brands.map(b => (
                                    <button
                                        key={b}
                                        type="button"
                                        aria-pressed={brand === b}
                                        onClick={() => setBrand(brand === b ? null : b)}
                                        className={`text-sm px-3 py-1 rounded-full border ${brand === b ? 'bg-ink text-white border-ink' : 'border-line hover:border-ink'}`}
                                    >
                                        {b}
                                    </button>
                                ))}
                            </div>
                        )}
                        <label className="ml-auto flex items-center gap-2 text-sm">
                            Sort by
                            <select value={sort} onChange={e => setSort(e.target.value as Sort)} className="border border-line rounded-md px-2 py-1.5 bg-white">
                                <option value="recommended">Most popular</option>
                                <option value="price-asc">Price: low to high</option>
                                <option value="price-desc">Price: high to low</option>
                                <option value="rating">Customer rating</option>
                            </select>
                        </label>
                    </div>
                    <ProductGrid products={visible} />
                </>
            )}
        </div>
    );
}
