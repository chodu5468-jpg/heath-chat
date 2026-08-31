const wrap = (path, extra) => (props) => (
  <svg viewBox="0 0 24 24" className="icon" {...props}>
    {path}
    {extra}
  </svg>
);

export const SendIcon = wrap(<path d="M4 12l16-8-6 16-3-7-7-1z" />);

export const SunIcon = wrap(
  <>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.6M12 18.9v2.6M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12h2.6M18.9 12h2.6M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
  </>
);

export const MoonIcon = wrap(<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />);

export const SearchIcon = wrap(
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M20 20l-4.5-4.5" />
  </>
);

export const BackIcon = wrap(<path d="M15 5l-8 7 8 7" />);

export const CheckIcon = wrap(<path d="M4 12l5 5L20 6" />);

export const DoubleCheckIcon = wrap(
  <>
    <path d="M2 12.5l4.5 4.5L15 8" />
    <path d="M10 12.5l4.5 4.5L23 8" />
  </>
);

export const PaletteIcon = wrap(
  <path d="M12 3a9 8.5 0 1 0 0 17c1.1 0 1.7-.9 1.2-1.8-.4-.7.1-1.7 1-1.7H16c2.8 0 4.5-2.6 3.6-5A9 8.5 0 0 0 12 3z" />,
  <>
    <circle cx="8" cy="10.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="8" r="1" fill="currentColor" stroke="none" />
    <circle cx="16" cy="10.5" r="1" fill="currentColor" stroke="none" />
  </>
);

export const LogoutIcon = wrap(
  <>
    <path d="M9 4H5v16h4" />
    <path d="M13 12h9M18 8l4 4-4 4" />
  </>
);

export const CloseIcon = wrap(
  <>
    <path d="M6 6l12 12" />
    <path d="M18 6L6 18" />
  </>
);
