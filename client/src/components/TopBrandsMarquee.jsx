import { Link } from 'react-router-dom';
import {
  siAdidas,
  siApple,
  siAcer,
  siAsus,
  siHp,
  siLenovo,
  siMsi,
  siPlaystation,
  siOppo,
  siVivo,
  siXiaomi,
  siOneplus,
  siSamsung,
  siMotorola,
  siSony,
  siNike,
  siPuma,
  siDell,
  siJbl,
  siBoat,
} from 'simple-icons';

function SimpleIconMark({ icon, color, size = 28 }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color || `#${icon.hex}`}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d={icon.path} />
    </svg>
  );
}

const BRANDS = [
  {
    name: 'Trends',
    query: 'Trends',
    render: () => (
      <img
        src="/images/brands/trends.png"
        alt="Reliance Trends"
        style={{ height: 16, width: 'auto', display: 'block', objectFit: 'contain' }}
      />
    ),
  },
  {
    name: 'Adidas',
    query: 'Adidas',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siAdidas} color="#0f172a" size={26} />
        <span className="fw-bold" style={{ color: '#0f172a', fontSize: '0.98rem', letterSpacing: '-0.02em' }}>
          adidas
        </span>
      </span>
    ),
  },
  {
    name: 'MacBook',
    query: 'MacBook',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siApple} color="#0f172a" size={22} />
        <span className="fw-semibold" style={{ color: '#0f172a', fontSize: '0.96rem', letterSpacing: '-0.02em' }}>
          MacBook
        </span>
      </span>
    ),
  },
  {
    name: 'Acer',
    query: 'Acer',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siAcer} color="#6ea800" size={44} />
      </span>
    ),
  },
  {
    name: 'ASUS',
    query: 'ASUS',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siAsus} color="#00539B" size={50} />
      </span>
    ),
  },
  {
    name: 'HP',
    query: 'HP',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siHp} color="#0096D6" size={28} />
        <span className="fw-bold" style={{ color: '#0096D6', fontSize: '0.95rem' }}>
          HP
        </span>
      </span>
    ),
  },
  {
    name: 'Lenovo',
    query: 'Lenovo',
    render: () => (
      <span
        className="d-inline-flex align-items-center justify-content-center px-2 rounded-1"
        style={{ background: '#E2231A', height: 28 }}
      >
        <SimpleIconMark icon={siLenovo} color="#FFFFFF" size={48} />
      </span>
    ),
  },
  {
    name: 'MSI',
    query: 'MSI',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <svg
          viewBox="0 0 28 32"
          width="24"
          height="28"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <path
            d="M14 1.2 C19.5 1.2 24.4 3.4 26.2 6.2 C26.8 14.2 22.8 24.6 14 30.8 C5.2 24.6 1.2 14.2 1.8 6.2 C3.6 3.4 8.5 1.2 14 1.2 Z"
            fill="#FF0000"
            stroke="#9CA3AF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <g transform="translate(3.8, 4.4) scale(0.85)">
            <path d={siMsi.path} fill="#FFFFFF" />
          </g>
        </svg>
        <span
          className="fw-bold fst-italic"
          style={{
            color: '#000000',
            fontSize: '1.08rem',
            letterSpacing: '0.03em',
            lineHeight: 1,
            fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
          }}
        >
          msi
        </span>
      </span>
    ),
  },
  {
    name: 'Zebronics',
    query: 'Zebronics',
    render: () => (
      <img
        src="/images/brands/zebronics.png"
        alt="Zebronics"
        style={{ height: 16, width: 'auto', display: 'block', objectFit: 'contain' }}
      />
    ),
  },
  {
    name: 'PlayStation',
    query: 'PlayStation',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siPlaystation} color="#00439C" size={27} />
        <span className="fw-bold" style={{ color: '#00439C', fontSize: '0.9rem', letterSpacing: '-0.01em' }}>
          PlayStation
        </span>
      </span>
    ),
  },
  {
    name: 'OPPO',
    query: 'OPPO',
    render: () => (
      <span className="d-inline-flex align-items-center">
        <SimpleIconMark icon={siOppo} color="#0F6B43" size={50} />
      </span>
    ),
  },
  {
    name: 'vivo',
    query: 'vivo',
    render: () => (
      <span className="d-inline-flex align-items-center">
        <SimpleIconMark icon={siVivo} color="#415FFF" size={44} />
      </span>
    ),
  },
  {
    name: 'POCO',
    query: 'POCO',
    render: () => (
      <span
        className="d-inline-flex align-items-center justify-content-center px-3 rounded-2 fw-bold"
        style={{
          background: '#FFD400',
          color: '#111827',
          height: 28,
          fontSize: '0.9rem',
          letterSpacing: '0.09em',
        }}
      >
        POCO
      </span>
    ),
  },
  {
    name: 'Redmi',
    query: 'Redmi',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siXiaomi} color="#FF6900" size={24} />
        <span className="fw-bold" style={{ color: '#FF6900', fontSize: '0.98rem', letterSpacing: '-0.01em' }}>
          Redmi
        </span>
      </span>
    ),
  },
  {
    name: 'realme',
    query: 'realme',
    render: () => (
      <span
        className="d-inline-flex align-items-center justify-content-center px-3 rounded-2 fw-bold"
        style={{
          background: '#FFC915',
          color: '#111827',
          height: 28,
          fontSize: '0.9rem',
          letterSpacing: '-0.01em',
        }}
      >
        realme
      </span>
    ),
  },
  {
    name: 'Nothing',
    query: 'Nothing',
    render: () => (
      <span
        className="fw-bold d-inline-flex align-items-center gap-1"
        style={{
          color: '#111827',
          fontSize: '0.88rem',
          letterSpacing: '0.18em',
          fontFamily: "'Courier New', monospace",
        }}
      >
        NOTHING
        <span
          className="rounded-circle d-inline-block"
          style={{ width: 6, height: 6, background: '#dc2626' }}
        />
      </span>
    ),
  },
  {
    name: 'OnePlus',
    query: 'OnePlus',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siOneplus} color="#F5010C" size={25} />
        <span className="fw-bold" style={{ color: '#F5010C', fontSize: '0.92rem', letterSpacing: '0.01em' }}>
          OnePlus
        </span>
      </span>
    ),
  },
  {
    name: 'LAVA',
    query: 'LAVA',
    render: () => (
      <span className="d-inline-flex align-items-center gap-1">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M4 19 L12 4 L20 19 Z" fill="#E61E2A" />
          <path d="M9.5 19 L12 13 L14.5 19 Z" fill="#FFFFFF" />
        </svg>
        <span
          className="fw-bold"
          style={{ color: '#E61E2A', fontSize: '0.96rem', letterSpacing: '0.12em' }}
        >
          LAVA
        </span>
      </span>
    ),
  },
  {
    name: 'Samsung',
    query: 'Samsung',
    render: () => (
      <span className="d-inline-flex align-items-center">
        <SimpleIconMark icon={siSamsung} color="#1428A0" size={62} />
      </span>
    ),
  },
  {
    name: 'Motorola',
    query: 'Motorola',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siMotorola} color="#E1140A" size={25} />
        <span className="fw-semibold" style={{ color: '#0f172a', fontSize: '0.9rem', letterSpacing: '-0.01em' }}>
          motorola
        </span>
      </span>
    ),
  },
  {
    name: 'Sony',
    query: 'Sony',
    render: () => (
      <span className="d-inline-flex align-items-center">
        <SimpleIconMark icon={siSony} color="#0f172a" size={50} />
      </span>
    ),
  },
  {
    name: 'Dell',
    query: 'Dell',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siDell} color="#007DB8" size={26} />
        <span className="fw-bold" style={{ color: '#007DB8', fontSize: '0.94rem', letterSpacing: '0.04em' }}>
          DELL
        </span>
      </span>
    ),
  },
  {
    name: 'Nike',
    query: 'Nike',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siNike} color="#111111" size={32} />
        <span className="fw-bold fst-italic" style={{ color: '#111111', fontSize: '0.92rem' }}>
          NIKE
        </span>
      </span>
    ),
  },
  {
    name: 'Puma',
    query: 'Puma',
    render: () => (
      <span className="d-inline-flex align-items-center gap-2">
        <SimpleIconMark icon={siPuma} color="#111827" size={28} />
        <span className="fw-bold" style={{ color: '#111827', fontSize: '0.9rem', letterSpacing: '0.08em' }}>
          PUMA
        </span>
      </span>
    ),
  },
  {
    name: 'JBL',
    query: 'JBL',
    render: () => (
      <span className="d-inline-flex align-items-center">
        <SimpleIconMark icon={siJbl} color="#FF3300" size={36} />
      </span>
    ),
  },
  {
    name: 'boAt',
    query: 'boAt',
    render: () => (
      <span className="d-inline-flex align-items-center gap-1">
        <SimpleIconMark icon={siBoat} color="#E20722" size={22} />
        <span className="fw-bold" style={{ color: '#111827', fontSize: '0.95rem', letterSpacing: '-0.02em' }}>
          bo<span style={{ color: '#E20722' }}>A</span>t
        </span>
      </span>
    ),
  },
];

export default function TopBrandsMarquee() {
  return (
    <section className="sz-brands-section py-4 py-md-5 border-bottom">
      <div className="container mb-3 mb-md-4 text-center">
        <div
          className="fw-semibold small text-uppercase mb-1"
          style={{ letterSpacing: '0.06em', color: '#0d9488' }}
        >
          Official &amp; Popular Labels
        </div>
        <h2 className="fw-bold h3 mb-0">Top Brands</h2>
      </div>

      <div className="sz-marquee-wrap" aria-label="Top Brands marquee">
        <div className="sz-marquee-track">
          {/* Render twice for seamless infinite loop */}
          {[0, 1].map((dup) => (
            <div className="sz-marquee-group" key={dup} aria-hidden={dup === 1}>
              {BRANDS.map((brand) => (
                <Link
                  key={`${dup}-${brand.name}`}
                  to={`/shop?q=${encodeURIComponent(brand.query)}`}
                  className="sz-brand-pill"
                  title={`Shop ${brand.name}`}
                  tabIndex={dup === 1 ? -1 : 0}
                >
                  {brand.render()}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
