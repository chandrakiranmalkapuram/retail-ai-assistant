import React, { useState } from 'react';
import type { ProductSearchResult } from '../../../shared/types/product.types';

interface ProductCardProps extends Partial<ProductSearchResult> {
    onAddToCompare?: (product: ProductSearchResult) => void;
    onAddToBasket?: (product: ProductSearchResult) => Promise<boolean>;
}

const ProductCard: React.FC<ProductCardProps> = (props) => {
    const { name, price, rating, description, url, image, brand: rawBrand, availability: rawAvailability, onAddToCompare, onAddToBasket, ...rest } = props;
    const brand = rawBrand || 'Argos';
    // The Argos parser returns `true` when it can't read the stock text, so show a friendly label
    const availability = rawAvailability === true || rawAvailability == null ? 'In Stock' : String(rawAvailability);
    const product = { ...rest, name, price, rating, description, url, image, brand: rawBrand, availability: rawAvailability } as ProductSearchResult;
    const [added, setAdded] = useState(false);

    const handleAddToBasket = async () => {
        if (onAddToBasket && await onAddToBasket(product)) {
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300 ease-out flex flex-col h-full animate-fade-in-up group">
            {/* Image */}
            <div className="relative h-64 w-full bg-gray-50 dark:bg-slate-800 flex items-center justify-center p-6 border-b border-gray-100 dark:border-slate-700">
                <img
                    src={image || 'https://placehold.co/400x400/png?text=No+Image'}
                    alt={name || undefined}
                    className="object-contain max-h-full max-w-full drop-shadow-sm mix-blend-multiply dark:mix-blend-normal transform group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-2.5 py-1.5 rounded-full text-xs font-semibold text-gray-800 dark:text-gray-100 shadow-sm flex items-center gap-1.5 border border-gray-100 dark:border-slate-700">
                    <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    {rating || 'N/A'}
                </div>
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg leading-snug line-clamp-2">{name}</h3>
                    <span className="font-bold text-xl text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                        {price == null ? 'Price unavailable' : `£${price}`}
                    </span>
                </div>

                <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2 font-medium">
                    <span>{brand}</span>
                    <span>•</span>
                    <span className={availability.toLowerCase().includes('stock') ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                        {availability}
                    </span>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-6 flex-1 leading-relaxed">
                    {description}
                </p>

                <div className="mt-auto flex flex-col gap-3">
                    <button
                        onClick={handleAddToBasket}
                        disabled={!onAddToBasket}
                        className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors duration-200 text-sm shadow-sm focus:outline-none disabled:opacity-50"
                    >
                        {added ? 'Added ✓' : 'Add to basket'}
                    </button>
                    <div className="flex gap-3">
                        <button
                            onClick={() => onAddToCompare?.(product)}
                            disabled={!onAddToCompare}
                            className="flex-1 py-2.5 px-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl transition-colors duration-200 text-sm focus:outline-none disabled:opacity-50"
                        >
                            Compare
                        </button>
                        <a
                            href={url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2.5 px-4 text-center bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-medium rounded-xl transition-colors duration-200 text-sm"
                        >
                            View on Argos
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
