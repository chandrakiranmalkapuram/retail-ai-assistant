/**
 * Generates the demo store's data files in src/data.
 * Run with `npm run seed`. Order dates are relative to "now", so re-run it
 * before a demo to keep "recent orders" looking recent.
 */
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(__dirname, '../src/data');
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number, hour = 10) => {
    const d = new Date(Date.now() - n * DAY);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
};

// -------------------------------------------------------------
// Stores (used for click & collect)
// -------------------------------------------------------------
const stores = [
    { storeId: 'STR-001', name: 'Stratford', postcode: 'E15 1XQ', city: 'London', latitude: 51.5430, longitude: -0.0036 },
    { storeId: 'STR-002', name: 'Canary Wharf', postcode: 'E14 5AB', city: 'London', latitude: 51.5054, longitude: -0.0235 },
    { storeId: 'STR-003', name: 'Ilford', postcode: 'IG1 1RS', city: 'Ilford', latitude: 51.5588, longitude: 0.0711 },
    { storeId: 'STR-004', name: 'Walthamstow', postcode: 'E17 7JN', city: 'London', latitude: 51.5830, longitude: -0.0199 },
    { storeId: 'STR-005', name: 'Romford', postcode: 'RM1 3ER', city: 'Romford', latitude: 51.5768, longitude: 0.1801 }
];

// -------------------------------------------------------------
// Products
// -------------------------------------------------------------
type SeedProduct = {
    id: string; name: string; brand: string; category: string; price: number; wasPrice?: number;
    rating: number; reviewCount: number; description: string; features: string[];
};

const products: SeedProduct[] = [
    // Phones
    { id: 'PRD-101', name: 'Apple iPhone 16 128GB', brand: 'Apple', category: 'phones', price: 799, rating: 4.7, reviewCount: 1843, description: 'A18 chip, 48MP Fusion camera and the new Camera Control button, in a durable aluminium design.', features: ['6.1-inch Super Retina XDR display', 'A18 chip', '48MP Fusion camera', 'USB-C charging'] },
    { id: 'PRD-102', name: 'Samsung Galaxy S25 256GB', brand: 'Samsung', category: 'phones', price: 859, wasPrice: 959, rating: 4.6, reviewCount: 912, description: 'Compact flagship with Galaxy AI features, a bright 6.2-inch display and all-day battery.', features: ['6.2-inch Dynamic AMOLED 2X', 'Snapdragon 8 Elite', '50MP triple camera', '7 years of OS updates', 'Android 15'] },
    { id: 'PRD-103', name: 'Google Pixel 9a 128GB', brand: 'Google', category: 'phones', price: 499, rating: 4.5, reviewCount: 604, description: 'Pixel camera smarts and Gemini built in, at a mid-range price.', features: ['6.3-inch Actua display', 'Google Tensor G4', '48MP main camera', 'IP68 water resistance', 'Android 15'] },
    { id: 'PRD-104', name: 'Samsung Galaxy A56 5G 128GB', brand: 'Samsung', category: 'phones', price: 379, wasPrice: 429, rating: 4.4, reviewCount: 388, description: 'Big screen, big battery and a capable 50MP camera for everyday use.', features: ['6.7-inch Super AMOLED', '5000mAh battery', '50MP camera', '45W fast charging', 'Android 15'] },
    { id: 'PRD-105', name: 'Motorola moto g85 5G 256GB', brand: 'Motorola', category: 'phones', price: 199, rating: 4.3, reviewCount: 271, description: 'Curved pOLED display and plenty of storage at a budget-friendly price.', features: ['6.67-inch pOLED', '256GB storage', '50MP OIS camera', 'Dolby Atmos speakers', 'Android 15'] },

    // Laptops
    { id: 'PRD-201', name: 'Apple MacBook Air 13-inch M4 16GB 256GB', brand: 'Apple', category: 'laptops', price: 999, rating: 4.8, reviewCount: 1120, description: 'Thin, silent and fast, with up to 18 hours of battery life.', features: ['Apple M4 chip', '16GB unified memory', '13.6-inch Liquid Retina display', 'Up to 18 hours battery'] },
    { id: 'PRD-202', name: 'HP 15-inch Laptop Intel Core i5 16GB 512GB', brand: 'HP', category: 'laptops', price: 549, wasPrice: 649, rating: 4.4, reviewCount: 732, description: 'A dependable everyday laptop for work, study and streaming.', features: ['Intel Core i5-1334U', '16GB RAM', '512GB SSD', '15.6-inch Full HD'] },
    { id: 'PRD-203', name: 'Lenovo IdeaPad Slim 3 14-inch Ryzen 5 8GB 512GB', brand: 'Lenovo', category: 'laptops', price: 429, rating: 4.3, reviewCount: 455, description: 'Light and slim with a fast SSD, ideal for students.', features: ['AMD Ryzen 5 7520U', '8GB RAM', '512GB SSD', '14-inch Full HD'] },
    { id: 'PRD-204', name: 'ASUS TUF Gaming A15 RTX 4060 16GB 1TB', brand: 'ASUS', category: 'laptops', price: 999, wasPrice: 1149, rating: 4.6, reviewCount: 389, description: 'Serious gaming performance with a 144Hz display and military-grade durability.', features: ['AMD Ryzen 7 7435HS', 'NVIDIA RTX 4060', '16GB RAM, 1TB SSD', '15.6-inch 144Hz'] },
    { id: 'PRD-205', name: 'Acer Chromebook Plus 515 15.6-inch 8GB 128GB', brand: 'Acer', category: 'laptops', price: 299, rating: 4.2, reviewCount: 214, description: 'Fast-booting Chromebook with Google AI tools built in.', features: ['Intel Core i3', '8GB RAM', '128GB storage', 'ChromeOS'] },

    // TVs
    { id: 'PRD-301', name: 'Samsung 55-inch Crystal UHD 4K Smart TV', brand: 'Samsung', category: 'tvs', price: 429, wasPrice: 499, rating: 4.5, reviewCount: 1504, description: 'Crisp 4K picture with HDR and every major streaming app built in.', features: ['55-inch 4K UHD', 'HDR10+', 'Tizen smart platform', 'Works with Alexa and Google Assistant'] },
    { id: 'PRD-302', name: 'LG 65-inch OLED evo C4 4K Smart TV', brand: 'LG', category: 'tvs', price: 1599, wasPrice: 1999, rating: 4.8, reviewCount: 488, description: 'Self-lit OLED pixels for perfect blacks, with a 144Hz panel for gaming.', features: ['65-inch OLED evo', 'α9 Gen7 AI processor', '144Hz, 4x HDMI 2.1', 'Dolby Vision and Atmos'] },
    { id: 'PRD-303', name: 'Hisense 43-inch 4K UHD Smart TV', brand: 'Hisense', category: 'tvs', price: 229, rating: 4.3, reviewCount: 846, description: 'Great-value 4K for bedrooms and smaller living rooms.', features: ['43-inch 4K UHD', 'Dolby Vision', 'VIDAA smart platform', 'Freely built in'] },
    { id: 'PRD-304', name: 'Sony BRAVIA 7 55-inch Mini LED 4K TV', brand: 'Sony', category: 'tvs', price: 1199, rating: 4.7, reviewCount: 203, description: 'Bright Mini LED picture with Sony\'s cognitive processor and Google TV.', features: ['55-inch Mini LED', 'XR Processor', 'Google TV', 'Perfect for PlayStation 5'] },

    // Audio
    { id: 'PRD-401', name: 'Apple AirPods Pro 2 with USB-C', brand: 'Apple', category: 'audio', price: 219, wasPrice: 229, rating: 4.8, reviewCount: 2310, description: 'Active noise cancellation, adaptive audio and a hearing health feature.', features: ['Active noise cancellation', 'Adaptive audio', 'USB-C MagSafe case', 'Up to 30 hours with case'] },
    { id: 'PRD-402', name: 'Sony WH-1000XM5 Wireless Headphones', brand: 'Sony', category: 'audio', price: 279, wasPrice: 349, rating: 4.7, reviewCount: 1277, description: 'Industry-leading noise cancelling with 30 hours of battery.', features: ['8 microphones for ANC', '30-hour battery', 'Multipoint Bluetooth', 'Quick charge: 3 min = 3 hours'] },
    { id: 'PRD-403', name: 'JBL Flip 6 Portable Bluetooth Speaker', brand: 'JBL', category: 'audio', price: 99, wasPrice: 129, rating: 4.7, reviewCount: 1980, description: 'Bold sound in a waterproof, dustproof speaker you can take anywhere.', features: ['IP67 waterproof', '12-hour battery', 'PartyBoost pairing', 'USB-C charging'] },
    { id: 'PRD-404', name: 'Samsung Galaxy Buds3 Pro', brand: 'Samsung', category: 'audio', price: 199, rating: 4.4, reviewCount: 356, description: 'Hi-fi sound with intelligent noise cancelling and real-time interpreter.', features: ['Adaptive ANC', '24-bit Hi-Fi audio', 'IP57', 'Galaxy AI interpreter'] },

    // Printers & ink
    { id: 'PRD-501', name: 'HP DeskJet 2720e All-in-One Wireless Printer', brand: 'HP', category: 'printers', price: 49.99, rating: 4.2, reviewCount: 3021, description: 'Print, scan and copy from your phone. Includes 3 months of Instant Ink.', features: ['Print, scan, copy', 'Wi-Fi and HP Smart app', 'Uses HP 305 ink', '3 months Instant Ink trial'] },
    { id: 'PRD-502', name: 'Canon PIXMA TS5350i All-in-One Wireless Printer', brand: 'Canon', category: 'printers', price: 69.99, rating: 4.3, reviewCount: 962, description: 'Compact home printer with two-sided printing and five-ink quality.', features: ['Auto two-sided printing', '5-ink system', 'Wi-Fi and Bluetooth', 'Uses PG-560 / CL-561 ink'] },
    { id: 'PRD-503', name: 'Epson EcoTank ET-2856 All-in-One Printer', brand: 'Epson', category: 'printers', price: 199, wasPrice: 229, rating: 4.5, reviewCount: 1408, description: 'Refillable ink tanks with up to three years of ink in the box.', features: ['Cartridge-free EcoTank', 'Up to 3 years of ink included', 'Wi-Fi Direct', 'Uses Epson 104 ink bottles'] },
    { id: 'PRD-511', name: 'HP 305 Black Original Ink Cartridge', brand: 'HP', category: 'printers', price: 13.99, rating: 4.5, reviewCount: 2740, description: 'Original HP black ink for DeskJet 2700 series printers.', features: ['Approx. 120 pages', 'Fits HP DeskJet 2710, 2720, 4120', 'Original HP ink'] },
    { id: 'PRD-512', name: 'HP 305 Tri-colour Original Ink Cartridge', brand: 'HP', category: 'printers', price: 15.99, rating: 4.4, reviewCount: 2133, description: 'Original HP tri-colour ink for DeskJet 2700 series printers.', features: ['Approx. 100 pages', 'Fits HP DeskJet 2710, 2720, 4120', 'Original HP ink'] },
    { id: 'PRD-513', name: 'Canon PG-560 Black Ink Cartridge', brand: 'Canon', category: 'printers', price: 17.99, rating: 4.4, reviewCount: 640, description: 'Original Canon black ink for PIXMA TS5350 series.', features: ['Approx. 180 pages', 'Fits PIXMA TS5350, TS5351, TS7450', 'Original Canon ink'] },

    // Smart home
    { id: 'PRD-601', name: 'Amazon Echo Dot (5th Gen) Smart Speaker', brand: 'Amazon', category: 'smart-home', price: 54.99, wasPrice: 64.99, rating: 4.7, reviewCount: 4520, description: 'Alexa-powered smart speaker with clearer vocals and a temperature sensor.', features: ['Alexa built in', 'Temperature sensor', 'Controls smart home devices', 'Compact design'] },
    { id: 'PRD-602', name: 'Ring Video Doorbell (2nd Gen)', brand: 'Ring', category: 'smart-home', price: 99.99, rating: 4.5, reviewCount: 2210, description: 'See, hear and speak to visitors from your phone.', features: ['1080p HD video', 'Two-way talk', 'Motion alerts', 'Battery or wired'] },
    { id: 'PRD-603', name: 'Google Nest Learning Thermostat (4th Gen)', brand: 'Google', category: 'smart-home', price: 279, rating: 4.4, reviewCount: 318, description: 'Learns your schedule and helps you save energy automatically.', features: ['Learns your schedule', 'Energy history', 'Works with Google Home', 'Includes temperature sensor'] },
    { id: 'PRD-604', name: 'Philips Hue White and Colour Starter Kit (3 bulbs)', brand: 'Philips Hue', category: 'smart-home', price: 129.99, wasPrice: 149.99, rating: 4.6, reviewCount: 1032, description: 'Sixteen million colours, controlled from your phone or voice assistant.', features: ['3 E27 colour bulbs', 'Hue Bridge included', 'Works with Alexa and Google', 'Schedules and scenes'] },

    // Gaming
    { id: 'PRD-701', name: 'Sony PlayStation 5 (PS5) Slim Digital Edition Console', brand: 'Sony', category: 'gaming', price: 389.99, wasPrice: 429.99, rating: 4.8, reviewCount: 3302, description: 'Lightning-fast loading, haptic feedback and stunning 4K games.', features: ['1TB SSD', 'DualSense controller', 'Up to 120fps', 'Digital edition'] },
    { id: 'PRD-702', name: 'Nintendo Switch OLED Console', brand: 'Nintendo', category: 'gaming', price: 309.99, rating: 4.8, reviewCount: 2764, description: 'Vivid 7-inch OLED screen, play at home or on the go.', features: ['7-inch OLED screen', '64GB storage', 'Wide adjustable stand', 'Docked or handheld play'] },
    { id: 'PRD-703', name: 'Xbox Series S 512GB Console', brand: 'Microsoft', category: 'gaming', price: 249.99, rating: 4.6, reviewCount: 1890, description: 'Compact, all-digital next-gen gaming at a great price.', features: ['512GB SSD', 'Up to 120fps', 'Xbox Game Pass ready', 'Quick Resume'] },
    { id: 'PRD-704', name: 'PlayStation DualSense Wireless Controller', brand: 'Sony', category: 'gaming', price: 54.99, wasPrice: 64.99, rating: 4.7, reviewCount: 1544, description: 'Haptic feedback and adaptive triggers for PS5.', features: ['Haptic feedback', 'Adaptive triggers', 'Built-in microphone', 'USB-C charging'] },

    // Kitchen
    { id: 'PRD-801', name: 'Ninja Air Fryer MAX AF160UK 5.2L', brand: 'Ninja', category: 'kitchen', price: 129.99, wasPrice: 169.99, rating: 4.8, reviewCount: 5120, description: 'Crispy results with up to 75% less fat, with a large 5.2L basket.', features: ['5.2L capacity', '6 cooking functions', 'Dishwasher-safe basket', 'Up to 75% less fat'] },
    { id: 'PRD-802', name: 'De\'Longhi Magnifica S Bean to Cup Coffee Machine', brand: 'De\'Longhi', category: 'kitchen', price: 299, wasPrice: 399, rating: 4.6, reviewCount: 1408, description: 'Freshly ground espresso and cappuccino at the touch of a button.', features: ['Built-in grinder', 'Manual milk frother', '15 bar pump', 'Removable brew unit'] },
    { id: 'PRD-803', name: 'Breville Edge 1.7L Kettle', brand: 'Breville', category: 'kitchen', price: 34.99, rating: 4.5, reviewCount: 2208, description: 'Fast-boil kettle with a stainless steel finish.', features: ['1.7L capacity', '3kW rapid boil', 'Limescale filter', '360-degree base'] },
    { id: 'PRD-804', name: 'Shark Cordless Stick Vacuum Cleaner IZ202UK', brand: 'Shark', category: 'kitchen', price: 249, wasPrice: 299, rating: 4.6, reviewCount: 1730, description: 'Anti hair wrap and flexible wand for easy cleaning under furniture.', features: ['Up to 40 mins runtime', 'Anti Hair Wrap', 'Flexology wand', 'Converts to handheld'] }
];

// -------------------------------------------------------------
// Inventory (stock per store)
// -------------------------------------------------------------
let seed = 7;
const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
};
const inventory = products.flatMap(p =>
    stores.map(s => ({ productId: p.id, storeId: s.storeId, quantity: Math.floor(random() * 12) }))
);

// -------------------------------------------------------------
// Customers (CUS-001 is the signed-in demo customer)
// -------------------------------------------------------------
const customers = [
    { id: 'CUS-001', name: 'Alex Morgan', email: 'alex.morgan@example.com', phone: '07700 900123', address: { line1: '14 Carpenters Road', city: 'London', postcode: 'E15 2DU' } },
    { id: 'CUS-002', name: 'Priya Shah', email: 'priya.shah@example.com', phone: '07700 900456', address: { line1: '3 Mill Lane', city: 'Ilford', postcode: 'IG1 2PL' } },
    { id: 'CUS-003', name: 'Tom Hughes', email: 'tom.hughes@example.com', phone: '07700 900789', address: { line1: '88 Hoe Street', city: 'London', postcode: 'E17 4QR' } }
];

// -------------------------------------------------------------
// Orders
// -------------------------------------------------------------
const byId = (id: string) => products.find(p => p.id === id)!;
const line = (id: string, quantity = 1) => ({ productId: id, name: byId(id).name, category: byId(id).category, quantity, priceAtTime: byId(id).price });

const orders = [
    { orderId: 'ORD-10412', customerId: 'CUS-001', products: [line('PRD-501'), line('PRD-511', 2)], status: 'Delivered', orderDate: daysAgo(34), deliveryDate: daysAgo(32, 14), trackingNumber: 'DPD48120571', courier: 'DPD', paymentMethod: 'Visa ending 4242', fulfilment: 'delivery' },
    { orderId: 'ORD-10467', customerId: 'CUS-001', products: [line('PRD-403')], status: 'Delivered', orderDate: daysAgo(19), deliveryDate: daysAgo(19, 16), trackingNumber: null, courier: null, paymentMethod: 'Visa ending 4242', fulfilment: 'collection', collectionStore: 'Stratford' },
    { orderId: 'ORD-10498', customerId: 'CUS-001', products: [line('PRD-801'), line('PRD-803')], status: 'Delivered', orderDate: daysAgo(9), deliveryDate: daysAgo(7, 11), trackingNumber: 'RM7731904GB', courier: 'Royal Mail', paymentMethod: 'PayPal', fulfilment: 'delivery' },
    { orderId: 'ORD-10531', customerId: 'CUS-001', products: [line('PRD-402')], status: 'Shipped', orderDate: daysAgo(2), deliveryDate: daysAgo(-1, 13), trackingNumber: 'DPD48177260', courier: 'DPD', paymentMethod: 'Visa ending 4242', fulfilment: 'delivery' },
    { orderId: 'ORD-10540', customerId: 'CUS-001', products: [line('PRD-704'), line('PRD-602')], status: 'Out for Delivery', orderDate: daysAgo(1), deliveryDate: daysAgo(0, 17), trackingNumber: 'EVR9921034', courier: 'Evri', paymentMethod: 'Visa ending 4242', fulfilment: 'delivery' },
    { orderId: 'ORD-10455', customerId: 'CUS-002', products: [line('PRD-301')], status: 'Delivered', orderDate: daysAgo(22), deliveryDate: daysAgo(20, 12), trackingNumber: 'DPD48155002', courier: 'DPD', paymentMethod: 'Mastercard ending 8812', fulfilment: 'delivery' },
    { orderId: 'ORD-10520', customerId: 'CUS-003', products: [line('PRD-702')], status: 'Processing', orderDate: daysAgo(0, 9), deliveryDate: daysAgo(-2, 13), trackingNumber: null, courier: null, paymentMethod: 'PayPal', fulfilment: 'delivery' }
];

const wishlist = [
    { customerId: 'CUS-001', productId: 'PRD-302', addedAt: daysAgo(12) },
    { customerId: 'CUS-001', productId: 'PRD-201', addedAt: daysAgo(5) }
];

// -------------------------------------------------------------
// Write files
// -------------------------------------------------------------
const write = (name: string, data: unknown) =>
    fs.writeFileSync(path.join(DATA_DIR, name), JSON.stringify(data, null, 2) + '\n');

write('stores.json', stores);
write('products.json', products.map(p => ({ ...p, stock: inventory.filter(i => i.productId === p.id).reduce((n, i) => n + i.quantity, 0) })));
write('inventory.json', inventory);
write('customers.json', customers);
write('orders.json', orders);
write('wishlist.json', wishlist);
write('basket.json', []);

console.log(`Generated demo store data in ${DATA_DIR}`);
