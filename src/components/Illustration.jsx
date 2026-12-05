export default function Illustration({ type }) {
  return (
    <svg className="art" viewBox="0 0 220 160" aria-hidden="true">
      <circle cx="110" cy="80" r="72" fill="#fff" opacity=".35" />
      <rect x="45" y="35" width="130" height="90" rx="14" fill="#fff" />
      <rect x="45" y="35" width="130" height="20" rx="10" fill="var(--accent)" />
      {type === 'Transactions' && (
        <>
          <rect x="62" y="70" width="70" height="40" rx="8" fill="#ffc94d" />
          <rect x="62" y="80" width="70" height="8" fill="#221c35" />
          <circle cx="148" cy="100" r="18" fill="none" stroke="var(--accent)" strokeWidth="7" />
          <path d="M160 113l18 18" stroke="var(--accent)" strokeWidth="8" strokeLinecap="round" />
        </>
      )}
      {type === 'Sales' && (
        <>
          <path d="M65 110V90M90 110V78M115 110V94M140 110V68" stroke="var(--accent)" strokeWidth="14" strokeLinecap="round" />
          <path d="M60 78l30-14 25 12 40-30" fill="none" stroke="#ff7aa8" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {type === 'Monitoring' && (
        <path d="M58 92h25l10-24 18 44 14-32 8 12h28" fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {type === 'Home' && (
        <>
          <rect x="60" y="68" width="45" height="42" rx="8" fill="#ffc94d" />
          <rect x="115" y="68" width="45" height="18" rx="8" fill="#ff7aa8" />
          <rect x="115" y="92" width="45" height="18" rx="8" fill="var(--accent)" />
        </>
      )}
      <circle cx="40" cy="40" r="9" fill="#ffc94d" />
      <circle cx="188" cy="120" r="12" fill="#ff7aa8" />
    </svg>
  )
}