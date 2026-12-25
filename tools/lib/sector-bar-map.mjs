// Which row of org/sector-bar.json each order sector reads (5af). The
// first id that is a row wins, so a row added later for a trade takes
// over from the nearest one. A row may also name its own `sectors`.
export const FALLBACK = 'tech-ai-saas';
export const ROW_OF = {
  automotive: ['automotive-mobility'],
  'beauty-salons': ['beauty-salons', 'healthcare-biotech-wellness'],
  construction: ['contracting-fit-out', 'real-estate-architecture-hospitality'],
  consultancy: ['law-professional-services', 'finance-commodities-web3'],
  consumer: ['retail-ecommerce', 'luxury-fashion-watchmaking'],
  education: ['schools-nurseries', 'museums-culture-education'],
  events: ['events', 'gaming-sports-entertainment'],
  'fashion-jewellery': ['luxury-fashion-watchmaking'],
  finance: ['finance-commodities-web3'],
  'fitness-wellness': ['healthcare-biotech-wellness'],
  'food-drink': ['food-beverage-culinary'],
  hardware: ['tech-ai-saas'],
  health: ['healthcare-biotech-wellness'],
  'home-services':
    ['contracting-fit-out', 'real-estate-architecture-hospitality'],
  'hotels-hospitality': ['real-estate-architecture-hospitality'],
  industrial: ['energy-industrial-engineering'],
  'interiors-architecture': ['real-estate-architecture-hospitality'],
  law: ['law-professional-services', 'finance-commodities-web3'],
  logistics: ['logistics', 'energy-industrial-engineering'],
  property: ['real-estate-architecture-hospitality'],
  software: ['tech-ai-saas'],
  'travel-tourism': ['real-estate-architecture-hospitality'],
};
