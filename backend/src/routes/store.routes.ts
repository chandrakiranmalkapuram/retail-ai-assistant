import { Router } from 'express';
import { RetailDataService } from '../services/RetailDataService';
import { OrderService } from '../services/order/OrderService';
import { WishlistService } from '../services/wishlist/WishlistService';
import { CATEGORIES, CURRENT_CUSTOMER_ID } from '../config/store.config';
import { CheckoutRequest } from '../../../shared/types/store.types';

// Express 5 forwards thrown errors (including async ones) to the error middleware.
const router = Router();

// Catalogue
router.get('/categories', (_req, res) => {
    res.json(CATEGORIES);
});

router.get('/products', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    res.json(RetailDataService.searchProducts(q, category));
});

router.get('/products/:id', (req, res) => {
    const product = RetailDataService.getProductById(req.params.id);
    if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
    }
    res.json(product);
});

router.get('/stores', (_req, res) => {
    res.json(RetailDataService.getStores());
});

// Signed-in customer
router.get('/me', (_req, res) => {
    res.json(RetailDataService.getCustomer(CURRENT_CUSTOMER_ID));
});

// Orders
router.get('/orders', (_req, res) => {
    res.json(OrderService.getCustomerOrders(CURRENT_CUSTOMER_ID));
});

router.get('/orders/:orderId', (req, res) => {
    const order = OrderService.getOrderByNumber(req.params.orderId);
    if (!order || order.customerId !== CURRENT_CUSTOMER_ID) {
        res.status(404).json({ error: 'Order not found' });
        return;
    }
    res.json(order);
});

router.post('/orders', (req, res) => {
    const body = req.body as CheckoutRequest;
    if (body.fulfilment !== 'delivery' && body.fulfilment !== 'collection') {
        res.status(400).json({ error: 'fulfilment must be "delivery" or "collection"' });
        return;
    }
    try {
        res.status(201).json(OrderService.placeOrder(CURRENT_CUSTOMER_ID, body));
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

// Wishlist
router.get('/wishlist', (_req, res) => {
    res.json(WishlistService.getWishlist(CURRENT_CUSTOMER_ID));
});

router.post('/wishlist', (req, res) => {
    const { productId } = req.body;
    if (!productId) {
        res.status(400).json({ error: 'productId is required' });
        return;
    }
    res.json(WishlistService.add(CURRENT_CUSTOMER_ID, productId));
});

router.delete('/wishlist/:productId', (req, res) => {
    res.json(WishlistService.remove(CURRENT_CUSTOMER_ID, req.params.productId));
});

export default router;
