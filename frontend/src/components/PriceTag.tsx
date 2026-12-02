import { formatPrice } from '../lib/format';

interface PriceTagProps {
    price: number;
    wasPrice?: number;
    size?: 'sm' | 'md' | 'lg';
}

const SIZES = {
    sm: { pounds: 'text-xl', pence: 'text-[11px]', pad: 'pl-2 pr-3 py-0.5' },
    md: { pounds: 'text-2xl', pence: 'text-xs', pad: 'pl-2.5 pr-3.5 py-1' },
    lg: { pounds: 'text-5xl', pence: 'text-lg', pad: 'pl-4 pr-6 py-2' },
};

/**
 * The yellow shelf-edge price tag: big pounds, raised pence, notched right edge.
 */
export function PriceTag({ price, wasPrice, size = 'md' }: PriceTagProps) {
    const [pounds, pence] = price.toFixed(2).split('.');
    const s = SIZES[size];
    const saving = wasPrice && wasPrice > price ? wasPrice - price : 0;

    return (
        <div className={size === 'lg' ? 'flex items-end gap-x-3 gap-y-1 flex-wrap' : 'flex flex-col items-start gap-1'}>
            <span
                className={`inline-flex items-start bg-sun text-ink font-display font-extrabold leading-none tabular ${s.pad}`}
                style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)' }}
                aria-label={formatPrice(price)}
            >
                <span className={`${s.pence} mt-[0.15em] mr-px`}>£</span>
                <span className={s.pounds}>{Number(pounds).toLocaleString('en-GB')}</span>
                {pence !== '00' && <span className={`${s.pence} mt-[0.15em] ml-px`}>.{pence}</span>}
            </span>
            {saving > 0 && (
                <span className="text-sm leading-tight pb-0.5 whitespace-nowrap">
                    <span className="text-muted line-through tabular mr-1.5">{formatPrice(wasPrice)}</span>
                    <span className="text-sale font-semibold tabular">Save {formatPrice(saving)}</span>
                </span>
            )}
        </div>
    );
}
