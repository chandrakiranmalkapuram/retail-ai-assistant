import { Link } from 'react-router';
import { useStore } from '../store/StoreContext';
import { ProductGrid } from '../components/ProductTile';

export function WishlistPage() {
    const { wishlist } = useStore();

    return (
        <div className="max-w-7xl mx-auto px-4 pt-8">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">Your wishlist</h1>
            {wishlist.length === 0 ? (
                <div className="mt-6">
                    <p className="text-muted">Tap the heart on any product to save it here for later.</p>
                    <Link to="/" className="mt-4 inline-block rounded-md bg-forest text-white font-semibold px-5 py-3 hover:bg-forest-dark">Browse products</Link>
                </div>
            ) : (
                <>
                    <p className="text-muted mt-2 mb-6 tabular">{wishlist.length} saved {wishlist.length === 1 ? 'item' : 'items'}</p>
                    <ProductGrid products={wishlist.map(w => w.product)} />
                </>
            )}
        </div>
    );
}
