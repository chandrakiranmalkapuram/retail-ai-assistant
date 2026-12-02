// Types shared by the backend API and the storefront.

export interface Category {
    slug: string;
    name: string;
}

export interface CatalogueProduct {
    id: string;
    name: string;
    brand: string;
    category: string;
    price: number;
    wasPrice?: number;
    rating: number;
    reviewCount: number;
    description: string;
    features: string[];
    stock: number;
}

export interface Address {
    line1: string;
    city: string;
    postcode: string;
}

export interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: Address;
}

export interface Store {
    storeId: string;
    name: string;
    postcode: string;
    city: string;
}

export type OrderStatus = 'Processing' | 'Packed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Returned';

export interface OrderItem {
    productId: string;
    name: string;
    category?: string;
    image?: string | null;
    quantity: number;
    priceAtTime: number;
}

export interface Order {
    orderId: string;
    customerId: string;
    products: OrderItem[];
    status: OrderStatus;
    orderDate: string;
    deliveryDate: string | null;
    trackingNumber?: string | null;
    courier?: string | null;
    paymentMethod: string;
    deliveryCharge?: number;
    fulfilment: 'delivery' | 'collection';
    collectionStore?: string;
}

export interface CheckoutRequest {
    fulfilment: 'delivery' | 'collection';
    storeId?: string;
}

export interface WishlistEntry {
    productId: string;
    addedAt: string;
    product: CatalogueProduct;
}
