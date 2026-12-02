import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import type { CatalogueProduct, Category } from '../../../shared/types/store.types';
import { api } from '../lib/api';
import { useAssistant } from '../assistant/AssistantContext';
import { ProductArt } from '../components/ProductArt';
import { PriceTag } from '../components/PriceTag';
import { ProductGrid } from '../components/ProductTile';
import { SendIcon } from '../components/icons';

const PROMPTS = ['Headphones for the commute under £300', 'Where is my latest order?', 'A gift for a gamer', 'Can I return opened headphones?'];

// A representative product name per category, used to pick its drawing
const CATEGORY_ART: Record<string, string> = {
    phones: 'phone', laptops: 'laptop', tvs: 'tv', audio: 'headphones', gaming: 'controller',
    'smart-home': 'echo', printers: 'printer', kitchen: 'air fryer',
};

function AskHero() {
    const { open } = useAssistant();
    const [query, setQuery] = useState('');
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            open(query.trim());
            setQuery('');
        }
    };

    return (
        <div className="py-10 lg:py-16">
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight max-w-[14ch]">
                Ask for what you need, in your own words.
            </h1>
            <p className="text-lg text-muted mt-5 max-w-[48ch]">
                Describe it, give a budget, or ask where your order is. The assistant finds products, tracks deliveries and fills your basket.
            </p>
            <form onSubmit={submit} className="mt-7 flex max-w-xl rounded-lg border-2 border-ink bg-white focus-within:border-forest">
                <label htmlFor="hero-ask" className="sr-only">Ask the assistant</label>
                <input
                    id="hero-ask"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="A quiet laptop for university under £600"
                    className="flex-1 min-w-0 px-4 py-3.5 text-[17px] bg-transparent outline-none placeholder:text-muted"
                />
                <button type="submit" className="m-1.5 px-4 rounded-md bg-forest text-white font-semibold hover:bg-forest-dark flex items-center gap-2">
                    Ask <SendIcon className="w-4 h-4 rotate-90" />
                </button>
            </form>
            <div className="flex flex-wrap gap-2 mt-4">
                {PROMPTS.map(p => (
                    <button key={p} type="button" onClick={() => open(p)} className="text-sm px-3 py-1.5 rounded-full border border-line bg-white hover:border-forest">
                        {p}
                    </button>
                ))}
            </div>
        </div>
    );
}

function DealOfTheWeek({ product }: { product: CatalogueProduct }) {
    return (
        <Link to={`/product/${product.id}`} className="group block self-center border border-line rounded-xl overflow-hidden bg-white">
            <ProductArt name={product.name} category={product.category} className="aspect-[16/10]" />
            <div className="p-5">
                <p className="text-sm font-semibold text-forest">Deal of the week</p>
                <p className="font-display font-bold text-xl leading-snug mt-1 group-hover:underline underline-offset-2">{product.name}</p>
                <div className="mt-4">
                    <PriceTag price={product.price} wasPrice={product.wasPrice} size="lg" />
                </div>
            </div>
        </Link>
    );
}

export function HomePage() {
    const [products, setProducts] = useState<CatalogueProduct[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        api.products().then(setProducts).catch(() => setProducts([]));
        api.categories().then(setCategories).catch(() => setCategories([]));
    }, []);

    const saving = (p: CatalogueProduct) => (p.wasPrice ?? p.price) - p.price;
    const deals = products.filter(p => saving(p) > 0).sort((a, b) => saving(b) - saving(a));
    const [dealOfWeek, ...otherDeals] = deals;
    const topRated = [...products].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 4);

    return (
        <div className="max-w-7xl mx-auto px-4">
            <section className="grid lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-14 border-b border-line pb-10">
                <AskHero />
                {dealOfWeek && <DealOfTheWeek product={dealOfWeek} />}
            </section>

            <section className="mt-12" aria-labelledby="categories-heading">
                <h2 id="categories-heading" className="font-display font-bold text-2xl mb-5">Shop by category</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
                    {categories.map(c => (
                        <Link key={c.slug} to={`/category/${c.slug}`} className="group flex items-center gap-3 border border-line rounded-lg p-2.5 pr-4 hover:border-forest">
                            <ProductArt name={CATEGORY_ART[c.slug]} category={c.slug} className="w-14 h-14 rounded-md shrink-0" />
                            <span className="font-semibold leading-snug group-hover:text-forest">{c.name}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {otherDeals.length > 0 && (
                <section className="mt-14" aria-labelledby="deals-heading">
                    <h2 id="deals-heading" className="font-display font-bold text-2xl mb-5">This week's deals</h2>
                    <ProductGrid products={otherDeals.slice(0, 8)} />
                </section>
            )}

            {topRated.length > 0 && (
                <section className="mt-14" aria-labelledby="top-heading">
                    <h2 id="top-heading" className="font-display font-bold text-2xl mb-5">Top rated by customers</h2>
                    <ProductGrid products={topRated} />
                </section>
            )}
        </div>
    );
}
