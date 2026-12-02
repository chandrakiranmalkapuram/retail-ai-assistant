import { RetailDataService } from '../RetailDataService';
import { BasketService } from '../basket/BasketService';
import { CheckoutRequest, Order } from '../../../../shared/types/store.types';

const DAY = 24 * 60 * 60 * 1000;

export class OrderService {
    public static getOrderByNumber(orderNumber: string): Order | undefined {
        const normalized = orderNumber.trim().toUpperCase();
        return RetailDataService.getOrders().find(o => o.orderId === normalized);
    }

    /** All orders for a customer, newest first. */
    public static getCustomerOrders(customerId: string): Order[] {
        return RetailDataService.getOrders()
            .filter(o => o.customerId === customerId)
            .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    }

    public static getOrderTotal(order: Order): number {
        const total = order.products.reduce((sum, item) => sum + item.priceAtTime * item.quantity, 0) + (order.deliveryCharge ?? 0);
        return Math.round(total * 100) / 100;
    }

    /** Free click & collect, and free delivery over £30 (see STORE_POLICIES). */
    public static getDeliveryCharge(subtotal: number, fulfilment: CheckoutRequest['fulfilment']): number {
        return fulfilment === 'collection' || subtotal >= 30 ? 0 : 3.95;
    }

    /** Turns the current basket into an order and empties the basket. */
    public static placeOrder(customerId: string, request: CheckoutRequest): Order {
        const basket = BasketService.getBasket();
        if (basket.items.length === 0) {
            throw new Error('Your basket is empty.');
        }

        const orders = RetailDataService.getOrders();
        const lastNumber = Math.max(10000, ...orders.map(o => parseInt(o.orderId.replace(/\D/g, ''), 10) || 0));
        const now = Date.now();
        const isCollection = request.fulfilment === 'collection';
        const store = isCollection ? RetailDataService.getStores().find(s => s.storeId === request.storeId) : undefined;
        if (isCollection && !store) {
            throw new Error('Choose a store to collect from.');
        }

        const order: Order = {
            orderId: `ORD-${lastNumber + 1}`,
            customerId,
            products: basket.items.map(item => ({
                productId: item.product.id,
                name: item.product.name || 'Product',
                category: item.product.category,
                image: item.product.image,
                quantity: item.quantity,
                priceAtTime: item.price
            })),
            status: 'Processing',
            orderDate: new Date(now).toISOString(),
            deliveryDate: new Date(now + (isCollection ? 0.2 : 2) * DAY).toISOString(),
            trackingNumber: null,
            courier: null,
            paymentMethod: 'Visa ending 4242',
            deliveryCharge: this.getDeliveryCharge(basket.totalPrice, request.fulfilment),
            fulfilment: request.fulfilment,
            ...(store ? { collectionStore: store.name } : {})
        };

        RetailDataService.saveOrders([...orders, order]);
        BasketService.clearBasket();
        return order;
    }
}
