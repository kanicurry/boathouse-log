import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function BoathouseTabIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} {...props}>
      <path d="M2.5 9.5L10 4l7.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.5 8.5V15h11V8.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 17.2c2-.8 4 .8 6 0s4 .8 6 0 3 .5 4 0" strokeLinecap="round" />
    </svg>
  );
}

export function RecordTabIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} {...props}>
      <rect x="4" y="3" width="12" height="14" rx="1.2" />
      <path d="M7 7.5h6M7 10.5h6M7 13.5h3.5" strokeLinecap="round" />
    </svg>
  );
}

export function EquipmentTabIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} {...props}>
      <path d="M3.5 6.5h13M3.5 13.5h13" strokeLinecap="round" />
      <path d="M6 4v12M14 4v12" strokeLinecap="round" />
      <path d="M8.5 10h3" strokeLinecap="round" />
    </svg>
  );
}

export function TimelineTabIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} {...props}>
      <path d="M6 3.5v13" strokeLinecap="round" />
      <circle cx="6" cy="5.5" r="1.6" fill="currentColor" />
      <circle cx="6" cy="10.5" r="1.6" fill="currentColor" />
      <circle cx="6" cy="15.2" r="1.4" />
      <path d="M10 5.5h6M10 10.5h5M10 15.2h4" strokeLinecap="round" />
    </svg>
  );
}

export function HelpIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} {...props}>
      <circle cx="10" cy="10" r="7.2" />
      <path
        d="M8.1 7.8a2 2 0 0 1 3.7 1c0 1.2-1.8 1.4-1.8 2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="14" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} {...props}>
      <circle cx="10" cy="10" r="2.6" />
      <path
        d="M10 3v1.8M10 15.2V17M3 10h1.8M15.2 10H17M5.05 5.05l1.27 1.27M13.68 13.68l1.27 1.27M14.95 5.05l-1.27 1.27M6.32 13.68l-1.27 1.27"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} {...props}>
      <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
    </svg>
  );
}
