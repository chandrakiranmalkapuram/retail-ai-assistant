import type { ReactNode } from 'react';

// Line drawings on a 64x64 grid, picked by product name keywords with a category fallback.
const ICONS: Record<string, ReactNode> = {
    phone: <><rect x="20" y="6" width="24" height="52" rx="5" /><path d="M28 12h8" /><circle cx="32" cy="50" r="2" /></>,
    laptop: <><rect x="12" y="14" width="40" height="27" rx="3" /><path d="M6 47h52l-3 5H9z" /></>,
    tv: <><rect x="6" y="10" width="52" height="34" rx="3" /><path d="M24 54h16M32 44v10" /></>,
    headphones: <><path d="M12 38v-6a20 20 0 0 1 40 0v6" /><rect x="8" y="36" width="10" height="16" rx="4" /><rect x="46" y="36" width="10" height="16" rx="4" /></>,
    earbuds: <><path d="M18 14a8 8 0 0 1 8 8v4a8 8 0 0 1-8 8h-2v20" /><path d="M46 14a8 8 0 0 0-8 8v4a8 8 0 0 0 8 8h2v20" /></>,
    speaker: <><rect x="10" y="20" width="44" height="24" rx="12" /><circle cx="24" cy="32" r="5" /><circle cx="40" cy="32" r="5" /></>,
    console: <><rect x="22" y="6" width="16" height="52" rx="4" /><path d="M38 14c6 1 10 6 10 18s-4 17-10 18M22 14c-6 1-10 6-10 18s4 17 10 18" /></>,
    handheld: <><rect x="6" y="18" width="52" height="28" rx="6" /><rect x="16" y="22" width="32" height="20" rx="2" /><circle cx="11" cy="28" r="1.5" /><circle cx="53" cy="36" r="1.5" /></>,
    controller: <><path d="M18 22h28c6 0 10 5 11 12l2 10c1 5-5 8-9 4l-6-6H20l-6 6c-4 4-10 1-9-4l2-10c1-7 5-12 11-12z" /><path d="M20 31v8M16 35h8" /><circle cx="44" cy="33" r="1.5" /><circle cx="48" cy="37" r="1.5" /></>,
    printer: <><path d="M18 24V8h28v16" /><rect x="8" y="24" width="48" height="20" rx="3" /><path d="M18 38h28v18H18z" /><path d="M24 46h16M24 51h10" /></>,
    cartridge: <><rect x="16" y="12" width="32" height="40" rx="3" /><path d="M16 24h32M26 52v6h12v-6" /><path d="M24 34h16" /></>,
    smartspeaker: <><ellipse cx="32" cy="38" rx="22" ry="14" /><path d="M10 38c0-8 10-14 22-14s22 6 22 14" /><path d="M24 30h16" /></>,
    doorbell: <><rect x="22" y="6" width="20" height="52" rx="10" /><circle cx="32" cy="20" r="5" /><circle cx="32" cy="42" r="6" /></>,
    thermostat: <><circle cx="32" cy="32" r="24" /><circle cx="32" cy="32" r="16" /><path d="M32 24v8l5 4" /></>,
    bulb: <><path d="M22 40c-4-4-6-8-6-13a16 16 0 0 1 32 0c0 5-2 9-6 13v6H22z" /><path d="M24 52h16M27 58h10" /></>,
    airfryer: <><path d="M14 10h36l4 44H10z" /><rect x="18" y="30" width="28" height="16" rx="3" /><path d="M28 38h8" /><circle cx="32" cy="20" r="4" /></>,
    coffee: <><rect x="12" y="6" width="40" height="52" rx="4" /><path d="M12 20h40M24 30h16v10a8 8 0 0 1-16 0z" /><path d="M20 52h24" /></>,
    kettle: <><path d="M16 22h28l4 32H12z" /><path d="M20 22c0-8 5-12 12-12s12 4 12 12" /><path d="M48 28c6 0 8 4 8 8s-2 8-8 10M12 30L6 24" /></>,
    vacuum: <><path d="M40 6 22 46" /><path d="M14 46h18l4 8H10z" /><rect x="34" y="16" width="12" height="20" rx="4" transform="rotate(24 40 26)" /></>,
    box: <><path d="M10 20 32 8l22 12v24L32 56 10 44z" /><path d="M10 20l22 12 22-12M32 32v24" /></>,
};

const pickIcon = (name = '', category = ''): string => {
    const n = name.toLowerCase();
    const byKeyword: [RegExp, string][] = [
        [/ink|cartridge/, 'cartridge'], [/printer|deskjet|pixma|ecotank/, 'printer'],
        [/airpods|buds|earbuds/, 'earbuds'], [/headphone|wh-1000/, 'headphones'], [/speaker|flip/, 'speaker'],
        [/echo|nest mini/, 'smartspeaker'], [/doorbell/, 'doorbell'], [/thermostat/, 'thermostat'], [/hue|bulb/, 'bulb'],
        [/controller|dualsense/, 'controller'], [/switch/, 'handheld'], [/playstation|xbox|console/, 'console'],
        [/air fryer/, 'airfryer'], [/coffee/, 'coffee'], [/kettle/, 'kettle'], [/vacuum/, 'vacuum'],
        [/macbook|laptop|chromebook|notebook/, 'laptop'], [/\btv\b|oled|television/, 'tv'], [/phone|galaxy|pixel|moto/, 'phone'],
    ];
    const match = byKeyword.find(([pattern]) => pattern.test(n));
    if (match) return match[1];
    const byCategory: Record<string, string> = {
        phones: 'phone', laptops: 'laptop', tvs: 'tv', audio: 'headphones', gaming: 'controller',
        'smart-home': 'smartspeaker', printers: 'printer', kitchen: 'kettle',
    };
    return byCategory[category] ?? 'box';
};

interface ProductArtProps {
    name?: string | null;
    category?: string;
    image?: string | null;
    className?: string;
}

/** A product photo when we have one (live Argos results), otherwise a line drawing. */
export function ProductArt({ name, category, image, className = '' }: ProductArtProps) {
    if (image) {
        return (
            <div className={`bg-white flex items-center justify-center ${className}`}>
                <img src={image} alt="" className="max-h-full max-w-full object-contain p-[8%]" />
            </div>
        );
    }
    return (
        <div className={`bg-mist text-forest flex items-center justify-center ${className}`} aria-hidden="true">
            <svg viewBox="0 0 64 64" className="w-1/2 h-1/2 max-w-40" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                {ICONS[pickIcon(name ?? '', category)]}
            </svg>
        </div>
    );
}
