import React from 'react';
import ProductCard from './ProductCard';
import type { ProductSearchResult } from '../../../shared/types/product.types';

interface ProductListProps {
    products: Partial<ProductSearchResult>[];
    onAddToCompare?: (product: ProductSearchResult) => void;
    onAddToBasket?: (product: ProductSearchResult) => Promise<boolean>;
}

const ProductList: React.FC<ProductListProps> = ({ products, onAddToCompare, onAddToBasket }) => {
    if (!products || products.length === 0) return null;

    return (
        <div className="my-8 w-full">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-5 pl-2">
                Recommended Products
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product, index) => (
                    <ProductCard
                        key={product.id || `${product.name}-${index}`}
                        {...product}
                        onAddToCompare={onAddToCompare}
                        onAddToBasket={onAddToBasket}
                    />
                ))}
            </div>
        </div>
    );
};

export default ProductList;
