import { Tool } from './Tool';
import { ProductFinderService } from '../services/product-search/ProductFinderService';

export class ProductSearchTool implements Tool {
    public name = 'product_search';
    public description = 'Searches for products to buy. Checks the store catalogue first and falls back to a live Argos.co.uk search. Use this when the user is looking for a specific kind of product (e.g. "Sony headphones", "gaming laptop under 1000").';
    public parameters = {
        type: 'object',
        properties: {
            query: {
                type: 'string',
                description: 'The product name or keywords to search for, including any brand or budget (e.g., "iphone", "gaming laptop under 1000").'
            }
        },
        required: ['query']
    };

    public async execute(args: any): Promise<any> {
        const query = args.query;
        if (!query) throw new Error("Missing 'query' argument for product_search tool");
        console.log(`[ProductSearchTool] Searching for: "${query}"`);

        const { source, products } = await ProductFinderService.find(query);
        return { type: 'product_results', source, products };
    }
}
