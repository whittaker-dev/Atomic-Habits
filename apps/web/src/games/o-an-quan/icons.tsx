import type { SVGProps } from 'react';

// Biểu tượng vẽ tay cho Ô Ăn Quan: nét tròn đầu, dày 2.4 trên khung 24, cùng một kiểu cho cả bộ.

type P = SVGProps<SVGSVGElement>;

function Svg({ children, ...p }: P) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...p}
    >
      {children}
    </svg>
  );
}

/** Mũi tên rải quân: một hàng ba viên sỏi nhỏ dẫn tới đầu mũi tên. */
export const IconSow = (p: P) => (
  <Svg {...p}>
    <path d="M14 6l6 6-6 6" />
    <circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="9" cy="12" r="1.6" fill="currentColor" stroke="none" />
    <path d="M13 12h6" />
  </Svg>
);

export const IconBack = (p: P) => (
  <Svg {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Svg>
);

export const IconMenu = (p: P) => (
  <Svg {...p}>
    <path d="M5 7h14M5 12h14M5 17h14" />
  </Svg>
);

export const IconBook = (p: P) => (
  <Svg {...p}>
    <path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" />
    <path d="M12 6v13" />
  </Svg>
);

export const IconSound = ({ off, ...p }: P & { off?: boolean }) => (
  <Svg {...p}>
    <path d="M4 10v4h4l5 4V6L8 10z" />
    {off ? (
      <path d="M17 9l4 6M21 9l-4 6" />
    ) : (
      <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />
    )}
  </Svg>
);

export const IconRecenter = (p: P) => (
  <Svg {...p}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    <circle cx="12" cy="12" r="2.4" />
  </Svg>
);

export const IconRestart = (p: P) => (
  <Svg {...p}>
    <path d="M4.5 12a7.5 7.5 0 112.2 5.3" />
    <path d="M4 20v-5h5" />
  </Svg>
);

export const IconHome = (p: P) => (
  <Svg {...p}>
    <path d="M4 11l8-6.5 8 6.5" />
    <path d="M6.5 9.5V19h11V9.5" />
  </Svg>
);

export const IconClose = (p: P) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

export const IconPlus = (p: P) => (
  <Svg {...p}>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

export const IconMinus = (p: P) => (
  <Svg {...p}>
    <path d="M5 12h14" />
  </Svg>
);
