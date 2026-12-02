interface RatingProps {
    rating: number;
    reviewCount?: number;
}

export function Rating({ rating, reviewCount }: RatingProps) {
    const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
    return (
        <div className="flex items-center gap-1.5 text-sm text-muted" aria-label={`Rated ${rating} out of 5${reviewCount ? ` from ${reviewCount} reviews` : ''}`}>
            <span className="relative inline-block text-line leading-none tracking-[0.05em]" aria-hidden="true">
                ★★★★★
                <span className="absolute inset-0 overflow-hidden text-forest" style={{ width: `${percent}%` }}>★★★★★</span>
            </span>
            <span className="tabular">{rating.toFixed(1)}</span>
            {reviewCount !== undefined && <span className="tabular">({reviewCount.toLocaleString('en-GB')})</span>}
        </div>
    );
}
