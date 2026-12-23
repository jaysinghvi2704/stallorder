import { useState } from 'react';
import type { MenuItem } from '../shared/types.ts';

export const HERO_FOOD_CORNER_IMAGE = '/src/assets/images/hero_food_corner_1798052229642.jpg';

const SLUG_PHOTO_MAP: Record<string, string> = {
  'brownie-ice-cream': '/src/assets/images/menu_brownie_ice_cream_1797440238683.jpg',
  'hot-coffee': '/src/assets/images/menu_regular_hot_coffee_1798052227449.jpg',
  'regular-hot-coffee': '/src/assets/images/menu_regular_hot_coffee_1798052227449.jpg',
  'flavoured-hot-coffee': '/src/assets/images/menu_flavoured_hot_coffee_1798052228271.jpg',
  'cold-coffee': '/src/assets/images/menu_cold_coffee_1797440238946.jpg',
  'flavoured-cold-coffee': '/src/assets/images/menu_flavoured_cold_coffee_1798052229596.jpg',
  'hot-cocoa': '/src/assets/images/menu_hot_cocoa_1797440235886.jpg',
  'cold-cocoa': '/src/assets/images/menu_cold_cocoa_1798052228585.jpg',
  'mint-mojito-soda': '/src/assets/images/menu_mint_mojito_1797440239364.jpg',
  'lemon-mojito-soda': '/src/assets/images/menu_lemon_mojito_1798052230224.jpg',
  'khakra-pizza': '/src/assets/images/menu_khakra_pizza_1797440240162.jpg',
  'nachos-salsa-cheese-dip': '/src/assets/images/menu_nachos_salsa_cheese_1797440240016.jpg',
  'nachos-salsa-cheese': '/src/assets/images/menu_nachos_salsa_cheese_1797440240016.jpg',
};

interface MenuArtworkProps {
  item: MenuItem;
  className?: string;
}

function FallbackPlate({ name, category }: { name: string; category: string }) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#F7ECDC] via-[#F0DEC5] to-[#E6CCA8] flex flex-col items-center justify-center p-5 text-center">
      <svg viewBox="0 0 120 88" className="w-24 h-16 mb-2" aria-hidden="true">
        <ellipse cx="60" cy="68" rx="44" ry="10" fill="#D5B089" opacity="0.45" />
        <ellipse cx="60" cy="58" rx="42" ry="14" fill="#FFFDF9" stroke="#C59362" strokeWidth="2.5" />
        <ellipse cx="60" cy="56" rx="28" ry="8" fill="#F6E2C5" />
        <path d="M48 36 c-3 -6 4 -10 2 -16" fill="none" stroke="#B67642" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        <path d="M60 32 c-3 -7 4 -11 2 -17" fill="none" stroke="#B67642" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <path d="M72 36 c-3 -6 4 -10 2 -16" fill="none" stroke="#B67642" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
      </svg>
      <p className="text-xs font-medium text-[#6B5347]">{category}</p>
      <p className="text-sm font-semibold text-[#2B1810] leading-snug mt-0.5 line-clamp-2">{name}</p>
    </div>
  );
}

export function MenuArtwork({ item, className = '' }: MenuArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedUrl = item.imageUrl || SLUG_PHOTO_MAP[item.slug] || null;

  if (resolvedUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F5ECE0] ${className}`}>
        <img
          src={resolvedUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F5ECE0] ${className}`}>
      <FallbackPlate name={item.name} category={item.category} />
    </div>
  );
}
