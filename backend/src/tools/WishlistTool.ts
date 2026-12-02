import { Tool, ToolContext } from './Tool';
import { WishlistService } from '../services/wishlist/WishlistService';
import { ProductFinderService } from '../services/product-search/ProductFinderService';

export class WishlistTool implements Tool {
    public name = 'wishlist';
    public description = 'Views the signed-in customer\'s wishlist, or adds/removes a store product by name (e.g. "save the PS5 to my wishlist", "what\'s on my wishlist?").';
    public parameters = {
        type: 'object',
        properties: {
            action: { type: 'string', enum: ['view', 'add', 'remove'] },
            productName: { type: 'string', description: 'The product name, for "add" or "remove".' }
        },
        required: ['action']
    };

    public async execute(args: any, context: ToolContext): Promise<any> {
        const { action, productName } = args;
        let message = '';

        if (action === 'add' || action === 'remove') {
            const product = productName ? ProductFinderService.findCatalogueProduct(productName) : undefined;
            if (!product) {
                message = `No store product matched "${productName}".`;
            } else if (action === 'add') {
                WishlistService.add(context.customerId, product.id);
                message = `Added ${product.name} to the wishlist.`;
            } else {
                WishlistService.remove(context.customerId, product.id);
                message = `Removed ${product.name} from the wishlist.`;
            }
        }

        const items = WishlistService.getWishlist(context.customerId);
        return {
            type: 'wishlist_results',
            message,
            products: items.map(i => ProductFinderService.toSearchResult(i.product))
        };
    }
}
