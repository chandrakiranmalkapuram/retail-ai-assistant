import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { StoreProvider } from './store/StoreContext';
import { AssistantProvider } from './assistant/AssistantContext';
import { SiteLayout } from './components/SiteLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { ProductListPage } from './pages/ProductListPage';
import { ProductPage } from './pages/ProductPage';
import { BasketPage } from './pages/BasketPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderDetailPage, OrdersPage } from './pages/OrdersPage';
import { WishlistPage } from './pages/WishlistPage';

function NotFound() {
  return (
    <div className="max-w-7xl mx-auto px-4 pt-8">
      <h1 className="font-display font-bold text-2xl">This page doesn't exist</h1>
      <Link to="/" className="text-forest font-semibold hover:underline mt-2 inline-block">Go to the home page</Link>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
    <BrowserRouter>
      <StoreProvider>
        <AssistantProvider>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<HomePage />} />
              <Route path="category/:slug" element={<ProductListPage />} />
              <Route path="search" element={<ProductListPage />} />
              <Route path="product/:id" element={<ProductPage />} />
              <Route path="basket" element={<BasketPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:orderId" element={<OrderDetailPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </AssistantProvider>
      </StoreProvider>
    </BrowserRouter>
    </ErrorBoundary>
  );
}
