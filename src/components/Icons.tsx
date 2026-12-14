/** Small inline icons (no icon library, to keep the bundle light). */
interface IconProps {
  size?: number;
  className?: string;
}

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const CheckIcon = ({ size = 14, className }: IconProps) => (
  <svg {...base(size)} className={className} strokeWidth={3}><path d="M20 6 9 17l-5-5" /></svg>
);
export const CrossIcon = ({ size = 14, className }: IconProps) => (
  <svg {...base(size)} className={className} strokeWidth={3}><path d="M18 6 6 18M6 6l12 12" /></svg>
);
export const PinIcon = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
);
export const PhoneIcon = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" /></svg>
);
export const ClockIcon = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
);
export const TruckIcon = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="M10 17h4V5H2v12h3M14 8h4l4 4v5h-3" /><circle cx="7.5" cy="17.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></svg>
);
export const AlertIcon = ({ size = 16, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z" /><path d="M12 9v4M12 17h.01" /></svg>
);
export const SearchIcon = ({ size = 18, className }: IconProps) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
);
export const ChevronIcon = ({ size = 18, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="m9 18 6-6-6-6" /></svg>
);
export const BackIcon = ({ size = 18, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="m15 18-6-6 6-6" /></svg>
);
export const PumpIcon = ({ size = 22, className }: IconProps) => (
  <svg {...base(size)} className={className}><path d="M3 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M2 22h14M15 10h2a2 2 0 0 1 2 2v4a2 2 0 0 0 4 0V8l-3-3M7 7h4" /></svg>
);
