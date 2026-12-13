import './OzelGunGorseli.css';

/**
 * Her özel gün kategorisi için özgün, editoryal çizgi illüstrasyonlu görsel kartı.
 * Kırık beyaz, bej, antrasit ve soluk gül kurusu paletiyle tutarlıdır.
 */
export function OzelGunGorseli({ anahtar, zeminRengi, vurguRengi, sira }) {
  const cizimSec = () => {
    switch (anahtar) {
      case 'dogumGunu':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <rect x="26" y="42" width="68" height="26" rx="2" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
            <path d="M26 53c8 4 16 4 22 0s14-4 24 0 14 4 22 0" fill="none" stroke={vurguRengi} strokeWidth="1.2" />
            <line x1="48" y1="42" x2="48" y2="27" stroke="#22201E" strokeWidth="1.2" />
            <line x1="60" y1="42" x2="60" y2="24" stroke="#22201E" strokeWidth="1.2" />
            <line x1="72" y1="42" x2="72" y2="27" stroke="#22201E" strokeWidth="1.2" />
            <path d="M48 19c2.5 2.8 2.5 5.2 0 6.5-2.5-1.3-2.5-3.7 0-6.5Z" fill={vurguRengi} />
            <path d="M60 16c2.5 2.8 2.5 5.2 0 6.5-2.5-1.3-2.5-3.7 0-6.5Z" fill={vurguRengi} />
            <path d="M72 19c2.5 2.8 2.5 5.2 0 6.5-2.5-1.3-2.5-3.7 0-6.5Z" fill={vurguRengi} />
          </svg>
        );
      case 'yildonumu':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <circle cx="49" cy="42" r="18" fill="none" stroke="#22201E" strokeWidth="1.2" />
            <circle cx="71" cy="42" r="18" fill="none" stroke={vurguRengi} strokeWidth="1.3" />
            <circle cx="60" cy="42" r="2.2" fill="#22201E" />
            <line x1="28" y1="68" x2="92" y2="68" stroke="#D4C8BA" strokeWidth="1" />
          </svg>
        );
      case 'sevgililerGunu':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <rect x="26" y="23" width="68" height="42" rx="2" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
            <path d="M26 24l34 23 34-23" fill="none" stroke="#22201E" strokeWidth="1.2" />
            <circle cx="60" cy="46" r="7.5" fill={vurguRengi} />
            <path d="M60 49.5c-2.8-1.9-4.2-3.3-4.2-4.7a2.2 2.2 0 0 1 4.2-.8 2.2 2.2 0 0 1 4.2.8c0 1.4-1.4 2.8-4.2 4.7Z" fill="#FFFDF9" />
          </svg>
        );
      case 'annelerGunu':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <path d="M36 68V38a24 24 0 0 1 48 0v30" fill="#FFFDF9" stroke="#D4C8BA" strokeWidth="1" />
            <path d="M60 66c0-15 1-27 3-38" fill="none" stroke="#22201E" strokeWidth="1.2" />
            <path d="M60 52c-7-3-11-9-11-14 6 1 10 6 11 14Z" fill="none" stroke="#22201E" strokeWidth="1.15" />
            <path d="M61 45c7-3 11-9 11-14-6 1-10 6-11 14Z" fill="none" stroke="#22201E" strokeWidth="1.15" />
            <circle cx="63" cy="24" r="6.5" fill={vurguRengi} opacity="0.88" />
            <circle cx="63" cy="24" r="2.2" fill="#FFFDF9" />
          </svg>
        );
      case 'babalarGunu':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <circle cx="60" cy="43" r="22" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
            <circle cx="60" cy="43" r="17" fill="none" stroke="#D4C8BA" strokeWidth="1" />
            <path d="M60 43V31M60 43l9 5" stroke="#22201E" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="60" cy="43" r="2" fill={vurguRengi} />
            <rect x="56" y="16" width="8" height="5" rx="1" fill="none" stroke="#22201E" strokeWidth="1.2" />
          </svg>
        );
      case 'arkadaslik':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <g transform="rotate(-7 46 44)">
              <rect x="29" y="21" width="34" height="42" rx="1.5" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
              <rect x="34" y="26" width="24" height="24" fill="#EFEAE3" stroke="#D4C8BA" strokeWidth="0.9" />
            </g>
            <g transform="rotate(6 73 43)">
              <rect x="56" y="22" width="34" height="42" rx="1.5" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
              <rect x="61" y="27" width="24" height="24" fill={vurguRengi} opacity="0.28" stroke={vurguRengi} strokeWidth="0.9" />
            </g>
          </svg>
        );
      case 'mezuniyet':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <path d="M38 56c-8-10-8-26 2-36M82 56c8-10 8-26-2-36" fill="none" stroke="#22201E" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M34 45c-4-2-6-5-6-8 4 0 7 3 6 8ZM37 33c-4-2-5-5-4-8 4 1 6 4 4 8Z" fill="none" stroke={vurguRengi} strokeWidth="1.1" />
            <path d="M86 45c4-2 6-5 6-8-4 0-7 3-6 8ZM83 33c4-2 5-5 4-8-4 1-6 4-4 8Z" fill="none" stroke={vurguRengi} strokeWidth="1.1" />
            <rect x="44" y="54" width="32" height="10" rx="4" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
            <line x1="60" y1="54" x2="60" y2="64" stroke={vurguRengi} strokeWidth="1.6" />
          </svg>
        );
      case 'yeniIsBasari':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <rect x="34" y="54" width="13" height="14" fill="#EFEAE3" stroke="#22201E" strokeWidth="1.15" />
            <rect x="53" y="42" width="13" height="26" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.15" />
            <rect x="72" y="29" width="13" height="39" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.15" />
            <path d="M78.5 14v8M74.5 18h8" stroke={vurguRengi} strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );
      case 'tesekkur':
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <rect x="30" y="22" width="60" height="42" rx="2" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
            <line x1="42" y1="36" x2="78" y2="36" stroke="#D4C8BA" strokeWidth="1.2" />
            <line x1="42" y1="44" x2="72" y2="44" stroke="#D4C8BA" strokeWidth="1.2" />
            <line x1="42" y1="52" x2="62" y2="52" stroke="#D4C8BA" strokeWidth="1.2" />
            <circle cx="77" cy="52" r="5" fill={vurguRengi} opacity="0.85" />
          </svg>
        );
      case 'sanaOzel':
      default:
        return (
          <svg viewBox="0 0 120 84" className="ozel-gun-svg" aria-hidden="true">
            <path d="M40 66V39a20 20 0 0 1 40 0v27Z" fill="#FFFDF9" stroke="#22201E" strokeWidth="1.2" />
            <circle cx="60" cy="38" r="7" fill="none" stroke={vurguRengi} strokeWidth="1.25" />
            <path d="M60 25v4M60 47v4M47 38h4M69 38h4" stroke={vurguRengi} strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return (
    <div
      className="ozel-gun-gorsel-karti"
      style={{ backgroundColor: zeminRengi }}
    >
      <span className="ozel-gun-kart-sira" aria-hidden="true">
        {sira}
      </span>
      <div className="ozel-gun-svg-cerceve">{cizimSec()}</div>
    </div>
  );
}
