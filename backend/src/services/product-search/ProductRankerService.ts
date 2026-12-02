import { ProductSearchResult } from '../../../../shared/types/product.types';

export class ProductRankerService {
    private readonly MIN_RELEVANCE_THRESHOLD = 70;

    /**
     * Ranks and validates a list of products against the user's query constraints.
     * @param query The user's search query (e.g., "Find laptops where Brand is Apple and Max Price is 1500")
     * @param products The raw products retrieved from Argos
     * @param options.isAccessorySearch Skip the main-category check, which would otherwise reject accessories (e.g. "iPhone 17 case")
     * @returns Filtered and sorted list of products
     */
    public rankAndFilter(query: string, products: ProductSearchResult[], options: { isAccessorySearch?: boolean } = {}): ProductSearchResult[] {
        const queryLower = query.toLowerCase();
        
        // 1. Heuristic Parsing
        const maxPriceMatch = queryLower.match(/(?:up to|under|below|less than|max price.*?is) £?(\d+)/i);
        const maxPrice = maxPriceMatch ? parseFloat(maxPriceMatch[1]) : null;

        const checkCategory = !options.isAccessorySearch;
        // Whole-word checks, so "headphones" isn't mistaken for a phone search
        const isPhones = checkCategory && /\b(phones?|mobiles?|smartphones?|iphone)\b/.test(queryLower);
        const isLaptops = checkCategory && /\b(laptops?|macbook|notebook|chromebook)\b/.test(queryLower);
        const isTvs = checkCategory && /\b(tvs?|televisions?)\b/.test(queryLower);
        const requiredCategory = isPhones ? 'phones' : isLaptops ? 'laptops' : isTvs ? 'tvs' : null;

        const commonBrands = ['apple', 'samsung', 'google', 'dell', 'hp', 'lenovo', 'asus', 'acer', 'lg', 'sony', 'hisense', 'oneplus',
            'motorola', 'microsoft', 'nintendo', 'jbl', 'canon', 'epson', 'amazon', 'philips', 'ninja', 'shark', 'breville'];
        const extractedBrands = commonBrands.filter(b => new RegExp(`\\b${b}\\b`).test(queryLower));

        const rankedProducts = products.map(product => {
            const nameLower = (product.name || '').toLowerCase();
            const descLower = (product.description || '').toLowerCase();
            const brandLower = (product.brand || '').toLowerCase();
            
            let score = 0;

            // 1. Category Match (30 pts)
            let isCategoryValid = true;
            if (requiredCategory && product.category) {
                // Store catalogue products carry their category, so trust it
                isCategoryValid = product.category === requiredCategory;
                score += 30;
            } else if (isPhones) {
                // Exclude accessories
                if (nameLower.includes('case') || nameLower.includes('charger') || nameLower.includes('headphones') || nameLower.includes('watch') || nameLower.includes('tv')) {
                    isCategoryValid = false;
                } else if (nameLower.includes('phone') || descLower.includes('phone') || nameLower.includes('iphone') || nameLower.includes('galaxy')) {
                    score += 30;
                }
            } else if (isLaptops) {
                if (nameLower.includes('case') || nameLower.includes('charger') || nameLower.includes('mouse') || nameLower.includes('keyboard')) {
                    isCategoryValid = false;
                } else if (nameLower.includes('laptop') || nameLower.includes('macbook') || descLower.includes('laptop')) {
                    score += 30;
                }
            } else if (isTvs) {
                if (nameLower.includes('stand') || nameLower.includes('remote') || nameLower.includes('mount')) {
                    isCategoryValid = false;
                } else if (nameLower.includes('tv') || nameLower.includes('television')) {
                    score += 30;
                }
            } else {
                // No specific category detected, give base points
                score += 30; 
            }

            if (!isCategoryValid) {
                return { ...product, matchConfidence: 0 }; // Wrong category (e.g. a case in a phone search)
            }

            // 2. Brand Match (25 pts)
            if (extractedBrands.length > 0) {
                if (extractedBrands.some(b => brandLower.includes(b) || nameLower.includes(b))) {
                    score += 25;
                } else {
                    // Penalty for wrong brand if brand was explicitly asked
                    score -= 50; 
                }
            } else {
                score += 25; // Default points if no brand constraint
            }

            // 3. Price Match (20 pts)
            if (maxPrice !== null) {
                const productPrice = typeof product.price === 'string' ? parseFloat(product.price.replace(/[^0-9.]/g, '')) : product.price;
                if (productPrice !== null && productPrice <= maxPrice) {
                    score += 20;
                } else {
                    // Over budget penalty
                    score -= 50;
                }
            } else {
                score += 20;
            }

            // 4. Keyword Match (15 pts)
            // Just award full points here, as Tavily already matched keywords to find the product.
            score += 15;

            // 5. Availability (10 pts)
            // Assuming true if not explicitly false string
            if (product.availability !== 'false' && product.availability !== false) {
                score += 10;
            }

            return {
                ...product,
                matchConfidence: Math.max(0, score)
            };
        });

        // Filter by threshold and sort by score descending
        const validProducts = rankedProducts
            .filter(p => (p.matchConfidence || 0) >= this.MIN_RELEVANCE_THRESHOLD)
            .sort((a, b) => (b.matchConfidence || 0) - (a.matchConfidence || 0));

        console.log(`[ProductRankerService] Query: "${query}". Ranked ${products.length} products. ${validProducts.length} passed threshold.`);

        return validProducts;
    }
}
