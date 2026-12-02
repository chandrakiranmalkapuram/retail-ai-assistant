import { ProductSearchResult } from '../../../../shared/types/product.types';
import { ProductFinderService } from '../product-search/ProductFinderService';

export class ProductComparisonService {
    /**
     * Finds the best match for each product name, so they can be shown side by side.
     */
    public async compareProducts(productNames: string[]): Promise<ProductSearchResult[]> {
        console.log(`[ProductComparisonService] Comparing products: ${productNames.join(', ')}`);
        const results: ProductSearchResult[] = [];

        for (const name of productNames) {
            const catalogueMatch = ProductFinderService.findCatalogueProduct(name);
            if (catalogueMatch) {
                results.push(ProductFinderService.toSearchResult(catalogueMatch));
                continue;
            }
            try {
                const { products } = await ProductFinderService.find(name);
                if (products.length > 0) results.push(products[0]);
                else console.warn(`[ProductComparisonService] No results found for: ${name}`);
            } catch (error) {
                console.error(`[ProductComparisonService] Error searching for ${name}:`, error);
            }
        }

        return results;
    }
}
