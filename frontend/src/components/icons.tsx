import type { SVGProps } from 'react';

const base = (props: SVGProps<SVGSVGElement>) => ({
    viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
    strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, ...props,
});

export const HeartIcon = ({ filled, ...props }: SVGProps<SVGSVGElement> & { filled?: boolean }) => (
    <svg {...base(props)} fill={filled ? 'currentColor' : 'none'}><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z" /></svg>
);
export const BasketIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M5 9h14l-1.5 10.5a2 2 0 0 1-2 1.5h-7a2 2 0 0 1-2-1.5z" /><path d="M9 9V7a3 3 0 0 1 6 0v2" /></svg>
);
export const BoxIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="m3 8 9 5 9-5M12 13v8" /></svg>
);
export const SearchIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const SparkIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></svg>
);
export const ChatIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z" /></svg>
);
export const CloseIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const PlusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M12 5v14M5 12h14" /></svg>
);
export const HistoryIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></svg>
);
export const ExpandIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
);
export const ShrinkIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" /></svg>
);
export const SendIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M12 19V5M5 12l7-7 7 7" /></svg>
);
export const TrashIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);
export const TruckIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
);
export const StoreIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M4 10v10h16V10M3 4h18l-1 6H4zM10 20v-5h4v5" /></svg>
);
export const ReturnIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg {...base(props)}><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></svg>
);
