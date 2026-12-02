import { Tool } from './Tool';
import { CompatibilityService } from '../services/product-search/CompatibilityService';
import { ProductFinderService } from '../services/product-search/ProductFinderService';

export class AccessoryRecommendationTool implements Tool {
    public name = 'accessory_recommendation';
    public description = 'Recommends compatible accessories for a specific device (e.g. ink for an HP DeskJet 2720, a case for an iPhone 16, a controller for a PS5). Use this whenever the user asks for an accessory for a device they own or are buying.';
    public parameters = {
        type: 'object',
        properties: {
            baseProduct: {
                type: 'string',
                description: 'The specific model of the main product (e.g., "HP DeskJet 2720", "iPhone 16")'
            },
            accessoryType: {
                type: 'string',
                description: 'The type of accessory needed (e.g., "ink", "charger", "case")'
            }
        },
        required: ['baseProduct', 'accessoryType']
    };

    private compatibilityService = new CompatibilityService();

    public async execute(args: any): Promise<any> {
        const { baseProduct, accessoryType } = args;
        if (!baseProduct || !accessoryType) {
            throw new Error("Missing 'baseProduct' or 'accessoryType' for accessory_recommendation tool");
        }

        const mapped = this.compatibilityService.resolveAccessory(baseProduct, accessoryType);
        console.log(`[AccessoryRecommendationTool] ${accessoryType} for ${baseProduct} -> "${mapped.query}"`);
        const { source, products } = await ProductFinderService.find(mapped.query, { isAccessorySearch: true });

        return {
            type: 'product_results',
            source,
            baseProduct,
            accessoryType,
            explanation: mapped.explanation,
            products
        };
    }
}
