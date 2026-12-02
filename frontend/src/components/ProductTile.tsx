import { Link } from 'react-router';
import type { CatalogueProduct } from '../../../shared/types/store.types';
import { useStore } from '../store/StoreContext';
import { ProductArt } from './ProductArt';
import { PriceTag } from './PriceTag';
import { Rating } from './Rating';
import { HeartIcon } from './icons';

export function ProductTile({ product }: { product: CatalogueProduct }) {
    const { addToBasket, isWishlisted, toggleWishlist } = useStore();
    const saved = isWishlisted(product.id);

    return (
        <article className="relative flex flex-col border border-line rounded-lg bg-white overflow-hidden">
            <Link to={`/product/${product.id}`} className="block">
                <ProductArt name={product.name} category={product.category} className="aspect-[4/3]" />
            </Link>
            <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white border border-line flex items-center justify-center hover:border-forest ${saved ? 'text-sale' : 'text-muted'}`}
                aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                aria-pressed={saved}
            >
                <HeartIcon filled={saved} className="w-[18px] h-[18px]" />
            </button>

            <div className="flex flex-col flex-1 p-4 gap-2">
                <p className="text-sm text-muted">{product.brand}</p>
                <Link to={`/product/${product.id}`} className="font-semibold leading-snug line-clamp-2 hover:underline underline-offset-2">
                    {product.name}
                </Link>
                <Rating rating={product.rating} reviewCount={product.reviewCount} />
                <div className="mt-auto pt-2">
                    <PriceTag price={product.price} wasPrice={product.wasPrice} />
                </div>
                <button
                    type="button"
                    onClick={() => addToBasket(product.id)}
                    disabled={product.stock === 0}
                    className="mt-2 w-full rounded-md bg-forest hover:bg-forest-dark text-white font-semibold py-2.5 text-sm disabled:bg-line disabled:text-muted"
                >
                    {product.stock === 0 ? 'Out of stock' : 'Add to basket'}
                </button>
            </div>
        </article>
    );
}

export function ProductGrid({ products }: { products: CatalogueProduct[] }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {products.map(p => <ProductTile key={p.id} product={p} />)}
        </div>
    );
}
