export const Logo = ({ light = false, size = 40 }) => (
  <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
    <path d="M32 4c2.4 4.6 5.6 5.8 5.6 10.2a5.6 5.6 0 0 1-11.2 0C26.4 9.8 29.6 8.6 32 4z" fill="#D9661F" />
    <path d="M12 60V38c0-11 9-20 20-20s20 9 20 20v22" fill="none" stroke={light ? "#D9B870" : "#7A1F12"} strokeWidth="3.5" />
    <path d="M22 60V43a10 10 0 0 1 20 0v17" fill="none" stroke="#B8892B" strokeWidth="3" />
    <circle cx="32" cy="46" r="3.2" fill="#C2361F" />
    <path d="M6 60h52" stroke={light ? "#D9B870" : "#7A1F12"} strokeWidth="3.5" />
  </svg>
);

export const Lotus = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 4c3 5 3 11 0 16c-3-5-3-11 0-16z" fill="#D9661F" />
    <path d="M16 20c-6 0-10-4-12-9c5 0 9 3 12 9zm0 0c6 0 10-4 12-9c-5 0-9 3-12 9z" fill="#B8892B" />
    <path d="M5 24h22" stroke="#C2361F" strokeWidth="1.5" />
  </svg>
);

export const Diya = () => (
  <svg className="diya" viewBox="0 0 100 80" aria-hidden="true">
    <path d="M10 50h80c-4 14-20 22-40 22S14 64 10 50z" fill="#B8892B" />
    <path d="M50 8c7 12 8 22 0 32c-8-10-7-20 0-32z" fill="#D9661F">
      <animate attributeName="d" dur="1.4s" repeatCount="indefinite" values="M50 8c7 12 8 22 0 32c-8-10-7-20 0-32z;M50 5c9 13 7 24 0 35c-7-11-9-22 0-35z;M50 8c7 12 8 22 0 32c-8-10-7-20 0-32z" />
    </path>
    <circle cx="50" cy="32" r="16" fill="#FFD48A" opacity=".25" />
  </svg>
);
