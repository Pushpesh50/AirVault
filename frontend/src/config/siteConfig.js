/**
 * Central brand, Guildford warehouse, and navigation configuration for AirVault
 * (Advanced Air Parts Pty Ltd).
 *
 * NOTE: The ABN, street address, phone number, and email below contain
 * Guildford NSW 2161 placeholder details. Replace them with the company's
 * verified registration and trade counter contact details before production launch.
 */
export const siteConfig = {
  brandName: 'AirVault',
  brandSubtitle: 'by Advanced Air Parts',
  companyLegalName: 'Advanced Air Parts Pty Ltd',
  abn: '48 612 345 789',
  tradeEligibility: 'Supplying licensed Australian HVAC & refrigeration tradespeople',
  address: {
    street: '182 Woodville Road',
    suburb: 'Guildford',
    state: 'NSW',
    postcode: '2161',
    country: 'Australia',
    formatted: '182 Woodville Road, Guildford NSW 2161',
  },
  contact: {
    phoneDisplay: '(02) 9632 0100',
    phoneHref: 'tel:+61296320100',
    stickyButtonLabel: 'Call Trade Desk',
    email: 'trade@advancedairparts.com.au',
    counterHours: 'Mon–Fri 6:30 am – 5:00 pm · Sat 7:00 am – 12:00 pm',
  },
  dispatch: {
    carriers: 'Australia Post & StarTrack Express',
    cutoffNote: 'Same-day Sydney & national dispatch for orders placed before 3:30 pm AEST',
  },
  defaultNavItems: [
    { label: 'Home', to: '/' },
    { label: 'Spare Parts', to: '/catalogue' },
    { label: 'Trade Pricing', to: '/trade-pricing' },
    { label: 'Dispatch & Counter', to: '/dispatch' },
    { label: 'Trade Support', to: '/contact' },
    { label: 'Trade Login', to: '/login' },
  ],
  footerLinkGroups: [
    {
      title: 'HVAC & Parts Range',
      links: [
        { label: 'Air Filtration Media', to: '/catalogue?category=filtration' },
        { label: 'Compressors & Fan Motors', to: '/catalogue?category=compressors' },
        { label: 'Run Capacitors', to: '/catalogue?category=capacitors' },
        { label: 'Refrigeration Brassware', to: '/catalogue?category=brassware' },
      ],
    },
    {
      title: 'Trade Ecosystem',
      links: [
        { label: 'Trade Login', to: '/login' },
        { label: 'Create Trade Account', to: '/register' },
        { label: 'User Panel', to: '/account' },
        { label: 'Australia Post & StarTrack', to: '/dispatch' },
      ],
    },
  ],
};

export function getNavItems(user) {
  const publicItems = [
    { label: 'Home', to: '/' },
    { label: 'Spare Parts', to: '/catalogue' },
    { label: 'Trade Pricing', to: '/trade-pricing' },
    { label: 'Dispatch & Counter', to: '/dispatch' },
    { label: 'Trade Support', to: '/contact' },
  ];

  if (!user) {
    return [...publicItems, { label: 'Trade Login', to: '/login' }];
  }

  const portalItems = [{ label: 'User Panel', to: '/account' }];
  if (user.role === 'admin') {
    portalItems.push({ label: 'Web Admin', to: '/admin' });
  }

  return [...publicItems, ...portalItems];
}
