import { Tool, ToolContext } from './Tool';
import { OrderService } from '../services/order/OrderService';

export class OrderTool implements Tool {
    public name = 'order_support';
    public description = 'Looks up the signed-in customer\'s orders: their recent order history, their latest order, or a specific order by number (e.g. ORD-10531). Use for questions like "where is my order", "what did I buy recently", "when will my headphones arrive".';
    public parameters = {
        type: 'object',
        properties: {
            action: {
                type: 'string',
                enum: ['track', 'history', 'latest'],
                description: '"track" when the user gives an order number, "latest" for their most recent order, "history" for past purchases.'
            },
            orderNumber: {
                type: 'string',
                description: 'The order number, only for "track".'
            }
        },
        required: ['action']
    };

    public async execute(args: any, context: ToolContext): Promise<any> {
        const { action, orderNumber } = args;
        const customerOrders = OrderService.getCustomerOrders(context.customerId);

        let orders = customerOrders;
        if (action === 'track') {
            const order = orderNumber ? OrderService.getOrderByNumber(orderNumber) : undefined;
            // Customers can only see their own orders
            orders = order && order.customerId === context.customerId ? [order] : [];
        } else if (action === 'latest') {
            orders = customerOrders.slice(0, 1);
        } else {
            orders = customerOrders.slice(0, 5);
        }

        return {
            type: 'order_results',
            orders: orders.map(o => ({ ...o, total: OrderService.getOrderTotal(o) }))
        };
    }
}
