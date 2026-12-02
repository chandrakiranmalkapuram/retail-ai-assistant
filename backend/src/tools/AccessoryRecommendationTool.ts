import { Tool } from './Tool';
import { ArgosProductSearchService } from '../services/product-search/ArgosProductSearchService';
import { ProductRankerService } from '../services/product-search/ProductRankerService';
import { CompatibilityService } from '../services/product-search/CompatibilityService';

export class AccessoryRecommendationTool implements Tool {
    public name = 'accessory_recommendation';
    public description = 'Recommends compatible accessories for a specific base product (e.g., finding a case for an iPhone 17, or ink for a specific printer). Use this whenever the user asks for an accessory for a device they own or are buying.';
    public parameters = {
        type: 'object',
        properties: {
            baseProduct: {
                type: 'string',
                description: 'The specific model of the main product (e.g., "Sony Alpha A7 III", "iPhone 17")'
            },
            accessoryType: {
                type: 'string',
                description: 'The type of accessory needed (e.g., "memory card", "charger", "case")'
            }
        },
        required: ['baseProduct', 'accessoryType']
    };

    private searchService: ArgosProductSearchService;
    private rankerService: ProductRankerService;
    private compatibilityService: CompatibilityService;

    constructor() {
        this.searchService = new ArgosProductSearchService();
        this.rankerService = new ProductRankerService();
        this.compatibilityService = new CompatibilityService();
    }

    public async execute(args: any): Promise<any> {
        const { baseProduct, accessoryType } = args;
        if (!baseProduct || !accessoryType) {
            throw new Error("Missing 'baseProduct' or 'accessoryType' for accessory_recommendation tool");
        }

        console.log(`[AccessoryRecommendationTool] Resolving compatibility for: ${accessoryType} for ${baseProduct}`);
        const mapped = this.compatibilityService.resolveAccessory(baseProduct, accessoryType);
        
        console.log(`[AccessoryRecommendationTool] Resolved query: "${mapped.query}"`);
        const results = await this.searchService.searchProducts(mapped.query);
        
        const rankedResults = this.rankerService.rankAndFilter(mapped.query, results, { isAccessorySearch: true });

        return {
            type: 'product_results',
            baseProduct,
            accessoryType,
            explanation: mapped.explanation,
            products: rankedResults
        };
    }
}
