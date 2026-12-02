import { Category } from '../../../shared/types/store.types';

export const STORE_NAME = 'Stockroom';

// The demo has no sign-in: every request acts as this customer.
export const CURRENT_CUSTOMER_ID = 'CUS-001';

export const CATEGORIES: Category[] = [
    { slug: 'phones', name: 'Phones' },
    { slug: 'laptops', name: 'Laptops' },
    { slug: 'tvs', name: 'TVs' },
    { slug: 'audio', name: 'Headphones & speakers' },
    { slug: 'gaming', name: 'Gaming' },
    { slug: 'smart-home', name: 'Smart home' },
    { slug: 'printers', name: 'Printers & ink' },
    { slug: 'kitchen', name: 'Home & kitchen' }
];

// Facts the assistant can quote when customers ask general questions.
export const STORE_POLICIES = `- Delivery: free standard delivery on orders over £30 (otherwise £3.95), usually 2 working days. Next-day delivery is £6.95 if ordered by 10pm.
- Click & collect: free from any of our 5 East London stores (Stratford, Canary Wharf, Ilford, Walthamstow, Romford), usually ready within 4 hours.
- Returns: 30 days for a full refund with proof of purchase; opened tech can be returned within 30 days if it's faulty or unused with all packaging.
- Price promise: if you find the same product cheaper at a major UK retailer within 7 days, we'll refund the difference.
- Store opening hours: Monday to Saturday 9am to 8pm, Sunday 10am to 4pm.
- Payment: Visa, Mastercard, Amex and PayPal.`;
