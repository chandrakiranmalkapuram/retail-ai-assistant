import { ProductSearchResult } from '../../../../shared/types/product.types';
import { CatalogueProduct } from '../../../../shared/types/store.types';
import { RetailDataService } from '../RetailDataService';
import { CATEGORIES } from '../../config/store.config';
import { ArgosProductSearchService } from './ArgosProductSearchService';
import { ProductRankerService } from './ProductRankerService';

const STOP_WORDS = new Set([
    'a', 'an', 'the', 'for', 'and', 'with', 'me', 'my', 'some', 'show', 'find', 'need', 'want', 'good', 'best',
    'cheap', 'new', 'under', 'over', 'max', 'price', 'is', 'up', 'to', 'of', 'in', 'i', 'buy', 'get'
]);

// Budget phrases ("under £500") are handled by the ranker, so drop them; keep model numbers like "305".
const words = (text: string) =>
    text.toLowerCase()
        .replace(/(under|below|over|up to|less than|max price( is)?)\s*£?\d+/g, ' ')
        .replace(/£\s*\d+/g, ' ')
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 1 && !STOP_WORDS.has(w));

const searchableText = (p: CatalogueProduct) => {
    const categoryName = CATEGORIES.find(c => c.slug === p.category)?.name ?? '';
    return `${p.name} ${p.brand} ${p.category} ${categoryName} ${p.description} ${p.features.join(' ')}`.toLowerCase();
};

export class ProductFinderService {
    private static argos: ArgosProductSearchService | null = null;
    private static ranker = new ProductRankerService();

    /** Maps a catalogue product to the shape the chat UI renders. */
    public static toSearchResult(p: CatalogueProduct): ProductSearchResult {
        return {
            id: p.id,
            name: p.name,
            brand: p.brand,
            category: p.category,
            price: p.price,
            image: null,
            url: `/product/${p.id}`,
            rating: p.rating,
            availability: p.stock > 0 ? 'In Stock' : 'Out of Stock',
            description: p.description
        };
    }

    /** Catalogue products that match the most query words. */
    public static searchCatalogue(query: string): CatalogueProduct[] {
        const queryWords = words(query);
        if (queryWords.length === 0) return [];

        const scored = RetailDataService.getProducts()
            .map(p => {
                const text = searchableText(p);
                return { product: p, hits: queryWords.filter(w => text.includes(w)).length };
            })
            .filter(s => s.hits > 0);

        const best = Math.max(0, ...scored.map(s => s.hits));
        return scored.filter(s => s.hits === best).map(s => s.product);
    }

    /** The single best catalogue match for a product name, e.g. "the PS5". */
    public static findCatalogueProduct(name: string): CatalogueProduct | undefined {
        const matches = this.searchCatalogue(name);
        const nameWords = words(name);
        // Prefer products whose name (not just description) contains the words
        return matches.sort((a, b) =>
            nameWords.filter(w => b.name.toLowerCase().includes(w)).length -
            nameWords.filter(w => a.name.toLowerCase().includes(w)).length
        )[0];
    }

    /**
     * Searches the store catalogue first; if it stocks nothing suitable, searches Argos.co.uk live.
     */
    public static async find(query: string, options: { isAccessorySearch?: boolean } = {}): Promise<{ source: 'catalogue' | 'argos'; products: ProductSearchResult[] }> {
        const catalogueHits = this.searchCatalogue(query).map(p => this.toSearchResult(p));
        let rankedCatalogue = this.ranker.rankAndFilter(query, catalogueHits, options);
        if (/\b(cheap|cheapest|budget|affordable)\b/i.test(query)) {
            rankedCatalogue = [...rankedCatalogue].sort((a, b) => Number(a.price) - Number(b.price));
        }
        rankedCatalogue = rankedCatalogue.slice(0, 6);
        if (rankedCatalogue.length > 0) {
            return { source: 'catalogue', products: rankedCatalogue };
        }

        console.log(`[ProductFinderService] Nothing in the catalogue for "${query}", searching Argos live`);
        this.argos ??= new ArgosProductSearchService();
        const live = await this.argos.searchProducts(query);
        return { source: 'argos', products: this.ranker.rankAndFilter(query, live, options) };
    }
}
