import { RetailDataService } from '../RetailDataService';
import { WishlistEntry } from '../../../../shared/types/store.types';

export class WishlistService {
    /** The customer's wishlist, most recently added first. */
    public static getWishlist(customerId: string): WishlistEntry[] {
        return RetailDataService.getWishlist()
            .filter(r => r.customerId === customerId)
            .map(r => ({ productId: r.productId, addedAt: r.addedAt, product: RetailDataService.getProductById(r.productId)! }))
            .filter(entry => entry.product)
            .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
    }

    public static add(customerId: string, productId: string): WishlistEntry[] {
        if (!RetailDataService.getProductById(productId)) {
            throw new Error(`Product ${productId} not found.`);
        }
        const records = RetailDataService.getWishlist();
        if (!records.some(r => r.customerId === customerId && r.productId === productId)) {
            records.push({ customerId, productId, addedAt: new Date().toISOString() });
            RetailDataService.saveWishlist(records);
        }
        return this.getWishlist(customerId);
    }

    public static remove(customerId: string, productId: string): WishlistEntry[] {
        const records = RetailDataService.getWishlist()
            .filter(r => !(r.customerId === customerId && r.productId === productId));
        RetailDataService.saveWishlist(records);
        return this.getWishlist(customerId);
    }
}
