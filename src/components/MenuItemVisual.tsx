import { useState } from 'react';
import { MenuItem } from '../data/cafeData';

interface MenuItemVisualProps {
  item: MenuItem;
}

function CupVisual({
  topColor,
  bottomColor,
  layerMid,
  whip = false,
  caramel = false,
  fruitColor,
  bubbles = false,
  strawColor = '#5C554E',
}: {
  topColor: string;
  bottomColor: string;
  layerMid?: string;
  whip?: boolean;
  caramel?: boolean;
  fruitColor?: string;
  bubbles?: boolean;
  strawColor?: string;
}) {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
      <rect width="240" height="180" fill="#F2F0EA" />
      <ellipse cx="120" cy="154" rx="46" ry="8" fill="#E3E0D6" />
      {/* Straw */}
      <line x1="138" y1="20" x2="124" y2="96" stroke={strawColor} strokeWidth="3.5" strokeLinecap="round" />
      {/* Cup Body */}
      <path d="M84,48 L156,48 L144,148 L96,148 Z" fill="#FFFFFF" stroke="#1F1B18" strokeWidth="1.5" />
      {/* Top layer */}
      <path d="M87,56 L153,56 L149,96 L91,96 Z" fill={topColor} />
      {/* Middle layer if 3-tone */}
      {layerMid && <path d="M91,96 L149,96 L146,122 L94,122 Z" fill={layerMid} />}
      {/* Bottom layer */}
      <path
        d={layerMid ? 'M94,122 L146,122 L141,144 L99,144 Z' : 'M91,96 L149,96 L141,144 L99,144 Z'}
        fill={bottomColor}
      />
      {/* Ice cubes */}
      <rect x="100" y="62" width="12" height="12" rx="2" fill="#FFFFFF" fillOpacity="0.34" />
      <rect x="122" y="66" width="11" height="11" rx="2" fill="#FFFFFF" fillOpacity="0.34" />
      {/* Bubbles for soda */}
      {bubbles && (
        <>
          <circle cx="106" cy="112" r="2.2" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="128" cy="102" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="116" cy="128" r="2.5" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="134" cy="120" r="1.6" fill="#FFFFFF" fillOpacity="0.7" />
        </>
      )}
      {/* Fruit garnish */}
      {fruitColor && <circle cx="144" cy="52" r="10" fill={fruitColor} stroke="#FFFFFF" strokeWidth="1.2" />}
      {/* Whip / Soft serve */}
      {whip && (
        <path
          d="M92,48 Q120,18 148,48 Z"
          fill="#FAF6EC"
          stroke="#DFDDD4"
          strokeWidth="1.2"
        />
      )}
      {caramel && <path d="M104,40 Q120,30 136,40" stroke="#B45309" strokeWidth="2.5" fill="none" />}
      {/* Subtle KŌRI mark */}
      <text x="120" y="114" textAnchor="middle" fontSize="8" fill="#1F1B18" fillOpacity="0.45" fontFamily="sans-serif">
        KŌRI
      </text>
    </svg>
  );
}

function SvgIllustrationForItem({ item }: { item: MenuItem }) {
  switch (item.id) {
    // Coffee
    case 'm01': // Espresso
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="146" rx="48" ry="8" fill="#E3E0D6" />
          <path d="M150,82 Q174,82 174,102 Q174,120 147,120" fill="none" stroke="#1F1B18" strokeWidth="3" />
          <path d="M88,68 L152,68 L145,138 L95,138 Z" fill="#FFFFFF" stroke="#1F1B18" strokeWidth="1.5" />
          <path d="M92,84 L148,84 L143,134 L97,134 Z" fill="#2A1C13" />
          <path d="M92,77 L148,77 L148,85 L92,85 Z" fill="#B57B45" />
        </svg>
      );
    case 'm03': // Honey Americano
      return <CupVisual topColor="#2F1F15" bottomColor="#D99B26" />;
    case 'm04': // Orange Americano
      return <CupVisual topColor="#2F1F15" bottomColor="#F59E0B" fruitColor="#EA580C" />;
    case 'm05': // Latte
      return <CupVisual topColor="#7D5132" bottomColor="#EFE7D8" />;
    case 'm06': // Cappuccino
      return <CupVisual topColor="#85583A" bottomColor="#F3ECE0" whip />;
    case 'm07': // Mocha
      return <CupVisual topColor="#4F2F1D" bottomColor="#D6BFA9" />;
    case 'm08': // Caramel Macchiato
      return <CupVisual topColor="#8D5A36" bottomColor="#F4ECE0" whip caramel />;
    case 'm09': // Vanilla Latte
      return <CupVisual topColor="#8A5E3E" bottomColor="#FAF3E3" />;
    case 'm10': // Coconut Latte
      return <CupVisual topColor="#7A4F30" bottomColor="#F7F5EE" />;

    // Matcha & Tea
    case 'm11': // Matcha Latte
      return <CupVisual topColor="#3E6B3E" bottomColor="#EFECE2" />;
    case 'm13': // Strawberry Matcha
      return <CupVisual topColor="#2D5A36" layerMid="#FAF6EC" bottomColor="#DC2626" fruitColor="#DC2626" />;
    case 'm14': // Coconut Matcha
      return <CupVisual topColor="#2D5A36" bottomColor="#F4F4EE" />;
    case 'm15': // Honey Matcha
      return <CupVisual topColor="#2D5A36" bottomColor="#D99B26" />;
    case 'm16': // Matcha Float
      return <CupVisual topColor="#3B693B" bottomColor="#ECE9DF" whip />;
    case 'm17': // Hojicha Latte
      return <CupVisual topColor="#7D5A3F" bottomColor="#ECE4D5" />;
    case 'm18': // Thai Milk Tea
      return <CupVisual topColor="#D96B27" bottomColor="#F4E4D1" />;
    case 'm19': // Green Tea Latte
      return <CupVisual topColor="#689F52" bottomColor="#E8EFE0" />;
    case 'm20': // Peach Tea
      return <CupVisual topColor="#E16B5A" bottomColor="#F8C2B4" fruitColor="#F97316" />;

    // Special Drinks
    case 'm21': // Strawberry Milk
      return <CupVisual topColor="#FAF6EC" bottomColor="#E11D48" fruitColor="#E11D48" />;
    case 'm22': // Fresh Milk
      return <CupVisual topColor="#FFFFFF" bottomColor="#F5F1E6" />;
    case 'm23': // Cocoa Latte
      return <CupVisual topColor="#5C3622" bottomColor="#DFCBBB" />;
    case 'm24': // Dark Chocolate
      return <CupVisual topColor="#2E1B12" bottomColor="#4A2E20" />;
    case 'm25': // Vanilla Milk
      return <CupVisual topColor="#FFFDF7" bottomColor="#F3E5AB" />;
    case 'm26': // Yuzu Honey
      return <CupVisual topColor="#FACC15" bottomColor="#D97706" fruitColor="#EAB308" />;
    case 'm27': // Lychee Rose
      return <CupVisual topColor="#FDA4AF" bottomColor="#FFE4E6" fruitColor="#F43F5E" />;
    case 'm28': // Mango Smoothie
      return <CupVisual topColor="#F59E0B" bottomColor="#FDE047" whip />;
    case 'm30': // Blueberry Yogurt
      return <CupVisual topColor="#6366F1" bottomColor="#FAF5FF" fruitColor="#4338CA" />;

    // Sodas
    case 'm31': // Strawberry Soda
      return <CupVisual topColor="#EF4444" bottomColor="#FECACA" bubbles fruitColor="#DC2626" />;
    case 'm32': // Blue Hawaii Soda
      return <CupVisual topColor="#0EA5E9" bottomColor="#BAE6FD" bubbles fruitColor="#FACC15" />;
    case 'm33': // Lemon Soda
      return <CupVisual topColor="#FDE047" bottomColor="#FEF9C3" bubbles fruitColor="#EAB308" />;
    case 'm34': // Honey Lemon Soda
      return <CupVisual topColor="#FACC15" bottomColor="#D97706" bubbles fruitColor="#FDE047" />;
    case 'm36': // Lychee Soda
      return <CupVisual topColor="#FDE68A" bottomColor="#FEF3C7" bubbles fruitColor="#FCA5A5" />;
    case 'm37': // Apple Soda
      return <CupVisual topColor="#84CC16" bottomColor="#ECFCCB" bubbles fruitColor="#65A30D" />;
    case 'm38': // Grape Soda
      return <CupVisual topColor="#9333EA" bottomColor="#E9D5FF" bubbles fruitColor="#7E22CE" />;
    case 'm39': // Passion Fruit Soda
      return <CupVisual topColor="#F59E0B" bottomColor="#FEF08A" bubbles fruitColor="#D97706" />;
    case 'm40': // Plum Soda
      return <CupVisual topColor="#E11D48" bottomColor="#FDE68A" bubbles fruitColor="#BE123C" />;

    // Bakery
    case 'm42': // Matcha Roll Cake
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <circle cx="120" cy="96" r="36" fill="#2D4A36" />
          <circle cx="120" cy="96" r="23" fill="#FAF6EC" />
          <path d="M120,84 A12,12 0 1,1 108,96" fill="none" stroke="#2D4A36" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'm43': // Strawberry Shortcake
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <polygon points="72,126 168,126 160,72 80,72" fill="#FAF6EC" stroke="#E5DEC9" strokeWidth="1.2" />
          <rect x="76" y="96" width="88" height="8" fill="#DC2626" />
          <circle cx="120" cy="64" r="9" fill="#DC2626" />
          <path d="M116,56 L124,56 L120,60 Z" fill="#2D4A36" />
        </svg>
      );
    case 'm44': // Chocolate Brownie
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <rect x="74" y="84" width="92" height="40" rx="4" fill="#3B2316" />
          <rect x="74" y="84" width="92" height="10" rx="3" fill="#543322" />
        </svg>
      );
    case 'm45': // Butter Croissant
    case 'm46': // Chocolate Croissant
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="72" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <path d="M62,118 Q120,66 178,118 Q154,130 120,124 Q86,130 62,118 Z" fill="#C98A4B" stroke="#9B622C" strokeWidth="1.5" />
          <line x1="96" y1="90" x2="90" y2="124" stroke="#9B622C" strokeWidth="1.5" />
          <line x1="120" y1="84" x2="120" y2="124" stroke="#9B622C" strokeWidth="1.5" />
          <line x1="144" y1="90" x2="150" y2="124" stroke="#9B622C" strokeWidth="1.5" />
          {item.id === 'm46' && <path d="M88,104 Q120,90 152,104" stroke="#3B2316" strokeWidth="5" fill="none" strokeLinecap="round" />}
        </svg>
      );
    case 'm47': // Japanese Pancake
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="72" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <rect x="74" y="106" width="92" height="22" rx="11" fill="#E6B87A" />
          <rect x="78" y="82" width="84" height="22" rx="11" fill="#ECC38A" />
          <rect x="108" y="72" width="24" height="10" rx="2" fill="#FDE047" />
        </svg>
      );
    case 'm48': // Blueberry Cheesecake
    case 'm49': // Chocolate Cake
    case 'm50': // Matcha Cheesecake
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <polygon
            points="70,124 170,124 160,72 80,72"
            fill={item.id === 'm49' ? '#4A2C1D' : item.id === 'm50' ? '#588157' : '#F4E7C5'}
          />
          <polygon
            points="80,72 160,72 150,62 90,62"
            fill={item.id === 'm48' ? '#4338CA' : item.id === 'm49' ? '#2A1810' : '#2D4A36'}
          />
          <rect x="70" y="118" width="100" height="6" fill="#B58B5E" />
        </svg>
      );

    // Japanese Desserts
    case 'm51': // Dorayaki
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <ellipse cx="120" cy="112" rx="50" ry="16" fill="#B87333" />
          <ellipse cx="120" cy="102" rx="48" ry="10" fill="#5B1E24" />
          <ellipse cx="120" cy="92" rx="50" ry="16" fill="#C9823E" />
        </svg>
      );
    case 'm52': // Matcha Mochi
    case 'm53': // Strawberry Mochi
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="68" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <path
            d="M78,124 Q78,74 120,74 Q162,74 162,124 Z"
            fill={item.id === 'm52' ? '#6A994E' : '#FDE2E4'}
            stroke="#DFDDD4"
            strokeWidth="1.2"
          />
          {item.id === 'm53' && <circle cx="120" cy="74" r="10" fill="#DC2626" />}
        </svg>
      );
    case 'm54': // Taiyaki
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="72" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <path d="M68,100 Q108,66 154,96 L176,82 L170,118 L154,104 Q108,134 68,100 Z" fill="#C98A4B" stroke="#9B622C" strokeWidth="1.5" />
          <circle cx="88" cy="96" r="3" fill="#4A2C18" />
        </svg>
      );
    case 'm55': // Japanese Dango
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <line x1="60" y1="116" x2="180" y2="76" stroke="#8C6239" strokeWidth="4" strokeLinecap="round" />
          <circle cx="94" cy="105" r="15" fill="#F9BEC7" />
          <circle cx="122" cy="96" r="15" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1" />
          <circle cx="150" cy="87" r="15" fill="#588157" />
        </svg>
      );
    case 'm56': // Warabi Mochi
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="68" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <rect x="84" y="98" width="26" height="22" rx="4" fill="#C79A5B" />
          <rect x="114" y="102" width="26" height="22" rx="4" fill="#B68749" />
          <rect x="102" y="80" width="26" height="22" rx="4" fill="#D4A76A" />
        </svg>
      );
    case 'm57': // Japanese Waffle
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="70" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <rect x="74" y="88" width="92" height="36" rx="8" fill="#C98A4B" stroke="#9B622C" strokeWidth="1.5" />
          <line x1="96" y1="88" x2="96" y2="124" stroke="#9B622C" strokeWidth="1.2" />
          <line x1="120" y1="88" x2="120" y2="124" stroke="#9B622C" strokeWidth="1.2" />
          <line x1="144" y1="88" x2="144" y2="124" stroke="#9B622C" strokeWidth="1.2" />
          <line x1="74" y1="106" x2="166" y2="106" stroke="#9B622C" strokeWidth="1.2" />
          <path d="M100,88 Q120,66 140,88 Z" fill="#FAF6EC" stroke="#DFDDD4" strokeWidth="1" />
          <circle cx="94" cy="84" r="6" fill="#B91C1C" />
          <circle cx="146" cy="84" r="5" fill="#1E3A8A" />
        </svg>
      );
    case 'm59': // Japanese Pudding
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="136" rx="68" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <polygon points="84,126 156,126 144,74 96,74" fill="#FDE047" />
          <polygon points="96,74 144,74 141,88 99,88" fill="#5C2D12" />
        </svg>
      );
    case 'm60': // Anmitsu
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <path d="M62,102 Q120,154 178,102 Z" fill="#FFFFFF" stroke="#1F1B18" strokeWidth="1.5" />
          <circle cx="96" cy="96" r="11" fill="#FDE68A" />
          <circle cx="120" cy="90" r="12" fill="#5B1E24" />
          <circle cx="144" cy="96" r="10" fill="#588157" />
          <circle cx="110" cy="100" r="8" fill="#F9BEC7" />
        </svg>
      );

    // Food Delivery
    case 'm61': // Katsu Sando
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="138" rx="74" ry="12" fill="#FFFFFF" stroke="#DFDDD4" strokeWidth="1.5" />
          <rect x="66" y="74" width="108" height="14" rx="3" fill="#EBD7B7" stroke="#C4A374" strokeWidth="1.5" />
          <rect x="68" y="88" width="104" height="22" rx="3" fill="#8C522E" />
          <rect x="68" y="110" width="104" height="5" fill="#5F8D4E" />
          <rect x="66" y="115" width="108" height="14" rx="3" fill="#EBD7B7" stroke="#C4A374" strokeWidth="1.5" />
        </svg>
      );
    case 'm62': // Japanese Beef Curry Rice
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F0EA" />
          <ellipse cx="120" cy="118" rx="76" ry="26" fill="#FFFFFF" stroke="#1F1B18" strokeWidth="1.5" />
          <path d="M56,114 Q120,140 184,114 Q165,94 120,96 Q75,94 56,114 Z" fill="#7C4D25" />
          <ellipse cx="94" cy="102" rx="32" ry="16" fill="#FAF9F6" stroke="#DFDDD4" strokeWidth="1" />
          <ellipse cx="140" cy="104" rx="22" ry="11" fill="#F2C14E" />
        </svg>
      );

    default:
      return <CupVisual topColor="#2D4A36" bottomColor="#EFECE2" />;
  }
}

export function MenuItemVisual({ item }: MenuItemVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.image && !imgFailed) {
    return (
      <img
        src={item.image}
        alt={`${item.name} — ${item.englishName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    );
  }

  return <SvgIllustrationForItem item={item} />;
}
