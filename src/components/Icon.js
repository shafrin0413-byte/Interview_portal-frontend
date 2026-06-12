const paths = {
  home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10.5Z',
  user: 'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-8 9a8 8 0 0 1 16 0',
  briefcase: 'M9 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1m-11 4h16M5 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
  clipboard: 'M9 4h6l1 2h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2l1-2Zm0 8h6m-6 4h6',
  fileText: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Zm0 0v6h6M8 13h8M8 17h6',
  mic: 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm-7-3a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
  bot: 'M12 3v3m-7 5a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-5Zm3 1h.01M16 12h.01M9 16h6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  logOut: 'M10 17l5-5-5-5m5 5H3m10-8h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5',
  camera: 'M7 7l1.5-2h7L17 7h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2Zm5 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  mapPin: 'M12 21s7-5.2 7-11a7 7 0 0 0-14 0c0 5.8 7 11 7 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  edit: 'M4 20h4l10.5-10.5a2.8 2.8 0 0 0-4-4L4 16v4Zm12-13 3 3',
  link: 'M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20.1l1.1-1.1',
  folder: 'M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z',
  check: 'M20 6 9 17l-5-5',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-3 3-3-3 3-3Z',
  graduation: 'M3 8l9-4 9 4-9 4-9-4Zm4 3v5c2 2 8 2 10 0v-5',
  users: 'M16 11a3 3 0 1 0-2.8-4M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 10a6 6 0 0 0-12 0m16 0a5 5 0 0 0-5-5',
  calendar: 'M7 3v4m10-4v4M4 9h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z',
  chevronDown: 'm6 9 6 6 6-6',
  chevronUp: 'm18 15-6-6-6 6',
  x: 'M6 6l12 12M18 6 6 18',
  trendingUp: 'M23 6l-9.5 9.5-5-5L1 18m22-12h-6m6 0v6',
  award: 'M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm0 0v6m-3-3h6',
  barChart: 'M18 20V10M12 20V4M6 20v-6',
  zap: 'M13 2 3 14h9l-1 8 10-12h-9l1-8Z',
  plusCircle: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm5-10h-10m5-5v10',
  trash: 'M3 6h18m-2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7Z',
};

const Icon = ({ name, size = 18, className = '', title }) => (
  <svg
    className={`icon ${className}`}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden={title ? undefined : true}
    role={title ? 'img' : undefined}
  >
    {title && <title>{title}</title>}
    <path d={paths[name] || paths.fileText} />
  </svg>
);

export default Icon;
