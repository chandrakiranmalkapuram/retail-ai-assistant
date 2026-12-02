import { Tool, ToolContext } from './Tool';
import { BasketService } from '../services/basket/BasketService';
import { OrderService } from '../services/order/OrderService';
import { ProductFinderService } from '../services/product-search/ProductFinderService';

export class BasketTool implements Tool {
    name = 'basket';
    description = 'Manages the shopping basket: view it, add or remove a store product by name, clear it, or checkout (place the order for home delivery).';
    public parameters = {
        type: 'object',
        properties: {
            action: {
                type: 'string',
                enum: ['view', 'add', 'remove', 'clear', 'checkout']
            },
            productName: {
                type: 'string',
                description: 'The product name, for "add" or "remove" (e.g. "AirPods Pro", "PS5").'
            }
        },
        required: ['action']
    };

    async execute(args: any, context: ToolContext): Promise<any> {
        const { action, productName } = args;

        try {
            if (action === 'checkout') {
                const order = OrderService.placeOrder(context.customerId, { fulfilment: 'delivery' });
                return { type: 'order_placed', orders: [{ ...order, total: OrderService.getOrderTotal(order) }] };
            }

            let message = '';
            if (action === 'add' || action === 'remove') {
                const product = productName ? ProductFinderService.findCatalogueProduct(productName) : undefined;
                if (!product) {
                    message = `No store product matched "${productName}".`;
                } else if (action === 'add') {
                    BasketService.addItem(product.id);
                    message = `Added ${product.name} to the basket.`;
                } else {
                    BasketService.removeItem(product.id);
                    message = `Removed ${product.name} from the basket.`;
                }
            } else if (action === 'clear') {
                BasketService.clearBasket();
                message = 'The basket has been cleared.';
            }

            const basket = BasketService.getBasket();
            return {
                type: 'basket_update',
                message,
                basket: {
                    items: basket.items.map(i => ({ name: i.product.name, quantity: i.quantity, subtotal: i.subtotal })),
                    totalQuantity: basket.totalQuantity,
                    totalPrice: basket.totalPrice
                }
            };
        } catch (error: any) {
            return { type: 'basket_update', message: `Error: ${error.message}` };
        }
    }
}
