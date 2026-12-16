// Menu data synced with Ủ LAB latest menu
// Categories: Cold Brew, Matcha, Cold Brew Chai

export interface MenuItemSize {
  label: string;
  price: number;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export const MENU_ADDONS: MenuAddon[] = [
  { id: 'kem-beo', name: 'Kem Béo', price: 5000 },
  { id: '1g-matcha-fuji', name: '1g Matcha Fuji', price: 5000 },
];

export function isMatchaItem(item: {
  categorySlug?: string;
  category?: string;
  name?: string;
}): boolean {
  const slug = (item.categorySlug || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  return slug === 'matcha' || cat.includes('matcha') || name.includes('matcha');
}

export function getAddonsForItem(item: {
  categorySlug?: string;
  category?: string;
  name?: string;
}): MenuAddon[] {
  const matcha = isMatchaItem(item);
  return MENU_ADDONS.filter((addon) => (addon.id === '1g-matcha-fuji' ? matcha : true));
}

export const MILK_OPTIONS = ['Sữa thanh trùng', 'Sữa Oat'] as const;
export type MilkOption = (typeof MILK_OPTIONS)[number];

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  category: string;
  categorySlug: string;
  sizes: MenuItemSize[];
  imageUrl?: string;
  isSignature?: boolean;
  badgeLabel?: string; // 'Signature' | 'Special'
  hasMilkChoice?: boolean; // Free switch between Sữa thanh trùng & Sữa Oat
  shelfLife?: string; // For bottled products
  tag?: string;
  isAvailable?: boolean;
  posOnly?: boolean;
}

export interface MenuCategory {
  name: string;
  slug: string;
  icon: string;
  subtitle?: string;
  items: MenuItem[];
}

export const menuData: MenuCategory[] = [
  {
    name: 'Cold Brew',
    slug: 'cold-brew',
    icon: '🧊',
    subtitle: 'Size M / Size L · Chiết xuất lạnh chậm 18 giờ từ hạt Arabica Cầu Đất',
    items: [
      {
        id: 'original-cold-brew',
        name: 'Original Cold Brew',
        description: 'Cà phê ủ lạnh 18h',
        category: 'Cold Brew',
        categorySlug: 'cold-brew',
        imageUrl: '/menu/original-cold-brew.png',
        tag: '18h Steeped',
        sizes: [
          { label: 'M', price: 30000 },
          { label: 'L', price: 35000 },
        ],
      },
      {
        id: 'cold-brew-cam-sa',
        name: 'Cold Brew Cam Sả',
        description: 'Hương cam vàng kết hợp sả thanh nhẹ',
        category: 'Cold Brew',
        categorySlug: 'cold-brew',
        imageUrl: '/menu/cold-brew-cam-sa.png',
        tag: 'Signature',
        isSignature: true,
        badgeLabel: 'Signature',
        sizes: [
          { label: 'M', price: 35000 },
          { label: 'L', price: 40000 },
        ],
      },
      {
        id: 'cold-brew-dau-tam',
        name: 'Cold Brew Dâu Tằm',
        description: 'Vị ngọt thanh từ dâu tằm tự nhiên',
        category: 'Cold Brew',
        categorySlug: 'cold-brew',
        imageUrl: '/menu/cold-brew-dau-tam.png',
        tag: 'Dâu Tằm',
        sizes: [
          { label: 'M', price: 35000 },
          { label: 'L', price: 40000 },
        ],
      },
      {
        id: 'cold-brew-buoi-hong',
        name: 'Cold Brew Bưởi Hồng',
        description: 'Hương bưởi hồng tươi mới, sảng khoái',
        category: 'Cold Brew',
        categorySlug: 'cold-brew',
        imageUrl: '/menu/cold-brew-buoi-hong.png',
        tag: 'Bưởi Hồng',
        sizes: [
          { label: 'M', price: 35000 },
          { label: 'L', price: 40000 },
        ],
      },
      {
        id: 'cold-brew-vai',
        name: 'Cold Brew Vải',
        description: 'Hương vải thiều ngọt thanh, thơm mát',
        category: 'Cold Brew',
        categorySlug: 'cold-brew',
        imageUrl: '/menu/cold-brew-vai.png',
        tag: 'Vải Thiều',
        sizes: [
          { label: 'M', price: 35000 },
          { label: 'L', price: 40000 },
        ],
      },
      {
        id: 'cold-brew-chanh-vang',
        name: 'Cold Brew Chanh Vàng',
        description: 'Cà phê ủ lạnh dùng với syrup chanh vàng',
        category: 'Cold Brew',
        categorySlug: 'cold-brew',
        imageUrl: '/menu/cold-brew-chanh-vang.png',
        tag: 'Refreshing',
        sizes: [
          { label: 'M', price: 30000 },
          { label: 'L', price: 35000 },
        ],
      },
    ],
  },
  {
    name: 'Matcha',
    slug: 'matcha',
    icon: '🍵',
    subtitle: 'Size M · Bột trà xanh Fuji MK4 nguyên chất · Miễn phí đổi Sữa thanh trùng / Sữa Oat',
    items: [
      {
        id: 'matcha-latte',
        name: 'Matcha Latte',
        description: '5g matcha · Sữa thanh trùng / Sữa Oat',
        category: 'Matcha',
        categorySlug: 'matcha',
        imageUrl: '/menu/matcha-latte.png',
        tag: 'Fuji MK4',
        hasMilkChoice: true,
        sizes: [
          { label: 'M', price: 40000 },
        ],
      },
      {
        id: 'matcha-kem-beo',
        name: 'Matcha Kem Béo',
        description: '5g matcha · Sữa thanh trùng / Sữa Oat',
        category: 'Matcha',
        categorySlug: 'matcha',
        imageUrl: '/menu/matcha-kem-beo.png',
        tag: 'Signature',
        isSignature: true,
        badgeLabel: 'Signature',
        hasMilkChoice: true,
        sizes: [
          { label: 'M', price: 45000 },
        ],
      },
      {
        id: 'strawberry-matcha',
        name: 'Strawberry Matcha',
        description: '5g matcha · Sữa thanh trùng / Sữa Oat',
        category: 'Matcha',
        categorySlug: 'matcha',
        imageUrl: '/menu/strawberry-matcha.png',
        tag: 'Dâu Tươi',
        hasMilkChoice: true,
        sizes: [
          { label: 'M', price: 45000 },
        ],
      },
      {
        id: 'matcha-cold-whisk',
        name: 'Matcha Cold Whisk',
        description: '7g matcha đánh lạnh · Sữa thanh trùng / Sữa Oat',
        category: 'Matcha',
        categorySlug: 'matcha',
        imageUrl: '/menu/matcha-cold-whisk.png',
        tag: 'Special',
        isSignature: true,
        badgeLabel: 'Special',
        hasMilkChoice: true,
        sizes: [
          { label: 'M', price: 45000 },
        ],
      },
    ],
  },
  {
    name: 'Cold Brew Chai',
    slug: 'cold-brew-chai',
    icon: '🍾',
    subtitle: 'Chai đóng sẵn tiện lợi · Ủ lạnh thủ công 18 giờ',
    items: [
      {
        id: 'cold-brew-chanh-vang-chai',
        name: 'Cold Brew Chanh Vàng',
        description: 'Bottled Craft · Cà phê ủ lạnh chanh vàng đóng chai',
        category: 'Cold Brew Chai',
        categorySlug: 'cold-brew-chai',
        imageUrl: '/menu/cold-brew-chanh-vang-chai.png',
        tag: 'Bottled Craft',
        sizes: [
          { label: 'Chai', price: 75000 },
        ],
      },
      {
        id: 'pure-black-cold-brew',
        name: 'Pure Black Cold Brew',
        description: 'Zero Sugar · Cà phê ủ lạnh nguyên bản đóng chai',
        category: 'Cold Brew Chai',
        categorySlug: 'cold-brew-chai',
        imageUrl: '/menu/pure-black-cold-brew.png',
        tag: 'Zero Sugar',
        sizes: [
          { label: 'Chai', price: 70000 },
        ],
      },
      {
        id: 'cold-brew-dau-tam-chai',
        name: 'Cold Brew Dâu Tằm',
        description: 'Bottled Craft · Cà phê ủ lạnh dâu tằm đóng chai',
        category: 'Cold Brew Chai',
        categorySlug: 'cold-brew-chai',
        tag: 'Dâu Tằm',
        sizes: [
          { label: 'Chai', price: 80000 },
        ],
      },
      {
        id: 'cold-brew-vanilla-chai',
        name: 'Cold Brew Vanilla',
        description: 'Bottled Craft · Cà phê ủ lạnh hương vani béo dịu đóng chai',
        category: 'Cold Brew Chai',
        categorySlug: 'cold-brew-chai',
        tag: 'Vanilla',
        sizes: [
          { label: 'Chai', price: 85000 },
        ],
      },
      {
        id: 'cold-brew-salted-caramel-chai',
        name: 'Cold Brew Salted Caramel',
        description: 'Bottled Craft · Cà phê ủ lạnh caramel muối đóng chai',
        category: 'Cold Brew Chai',
        categorySlug: 'cold-brew-chai',
        tag: 'Salted Caramel',
        sizes: [
          { label: 'Chai', price: 80000 },
        ],
      },
      {
        id: 'cold-brew-pistachio-chai',
        name: 'Cold Brew Pistachio',
        description: 'Bottled Craft · Cà phê ủ lạnh hạt dẻ cười pistachio đóng chai',
        category: 'Cold Brew Chai',
        categorySlug: 'cold-brew-chai',
        tag: 'Pistachio',
        sizes: [
          { label: 'Chai', price: 85000 },
        ],
      },
    ],
  },
];

// Flatten all items for easy search/filter (public storefront menu only)
export const allMenuItems: MenuItem[] = menuData.flatMap((cat) => cat.items);

// POS-only items (available in POS counter catalog, never displayed on public storefront menu)
export const POS_ONLY_MENU_ITEMS: MenuItem[] = [
  {
    id: 'special-order-cold-brew-chai',
    name: 'Special Order Cold Brew Chai',
    description: 'Đặt riêng tại quầy POS · Cà phê ủ lạnh đóng chai theo yêu cầu',
    category: 'Cold Brew Chai',
    categorySlug: 'cold-brew-chai',
    tag: 'POS Only',
    badgeLabel: 'POS Only',
    posOnly: true,
    isAvailable: true,
    sizes: [
      { label: 'Chai', price: 85000 },
    ],
  },
];

// Return cloned categories with POS-only items merged into their matching categories
export function buildPosMenuCategories(
  baseCategories: MenuCategory[] = menuData
): MenuCategory[] {
  return baseCategories.map((cat) => {
    const extraItems = POS_ONLY_MENU_ITEMS.filter(
      (posItem) =>
        posItem.categorySlug === cat.slug &&
        !cat.items.some(
          (existing) =>
            existing.id === posItem.id ||
            existing.name.trim().toLowerCase() === posItem.name.trim().toLowerCase()
        )
    ).map((posItem) => ({
      ...posItem,
      sizes: posItem.sizes.map((s) => ({ ...s })),
    }));

    return {
      ...cat,
      items: [
        ...cat.items.map((item) => ({
          ...item,
          sizes: item.sizes.map((s) => ({ ...s })),
        })),
        ...extraItems,
      ],
    };
  });
}

// Helper: format VND
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + 'đ';
}

// Helper: get all unique price values for POS quick buttons
export function getQuickPrices(): number[] {
  const prices = new Set<number>();
  allMenuItems.forEach((item) => {
    item.sizes.forEach((size) => {
      prices.add(size.price);
    });
  });
  return Array.from(prices).sort((a, b) => a - b);
}
