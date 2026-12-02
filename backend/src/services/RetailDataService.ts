import * as fs from 'fs';
import * as path from 'path';
import { CatalogueProduct, Customer, Order, Store } from '../../../shared/types/store.types';

const DATA_DIR = path.join(__dirname, '../data');

const readJson = <T>(file: string, fallback: T): T => {
    const filePath = path.join(DATA_DIR, file);
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
};

const writeJson = (file: string, data: unknown) => {
    fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2) + '\n', 'utf-8');
};

export interface WishlistRecord {
    customerId: string;
    productId: string;
    addedAt: string;
}

/**
 * The demo store's JSON "database". Read-only data is cached in memory;
 * orders and wishlists are written back to disk so they survive restarts.
 */
export class RetailDataService {
    private static products: CatalogueProduct[] | null = null;

    public static getProducts(): CatalogueProduct[] {
        if (!this.products) this.products = readJson<CatalogueProduct[]>('products.json', []);
        return this.products;
    }

    public static getProductById(id: string): CatalogueProduct | undefined {
        return this.getProducts().find(p => p.id === id);
    }

    /** Matches every word of the query against name, brand and category. */
    public static searchProducts(query = '', category?: string): CatalogueProduct[] {
        const words = query.toLowerCase().split(/\s+/).filter(Boolean);
        return this.getProducts().filter(p => {
            if (category && p.category !== category) return false;
            const haystack = `${p.name} ${p.brand} ${p.category} ${p.description}`.toLowerCase();
            return words.every(w => haystack.includes(w));
        });
    }

    public static getCustomer(id: string): Customer | undefined {
        return readJson<Customer[]>('customers.json', []).find(c => c.id === id);
    }

    public static getStores(): Store[] {
        return readJson<Store[]>('stores.json', []);
    }

    public static getOrders(): Order[] {
        return readJson<Order[]>('orders.json', []);
    }

    public static saveOrders(orders: Order[]) {
        writeJson('orders.json', orders);
    }

    public static getWishlist(): WishlistRecord[] {
        return readJson<WishlistRecord[]>('wishlist.json', []);
    }

    public static saveWishlist(records: WishlistRecord[]) {
        writeJson('wishlist.json', records);
    }
}
