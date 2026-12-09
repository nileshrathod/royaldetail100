export type GalleryCategory =
  | 'all'
  | 'detailing-paint-correction'
  | 'paint-protection-film'
  | 'vinyl-wraps'
  | 'ceramic-coating';

export interface IllustrativeGalleryItem {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  title: string;
  caption: string;
  focusNotes: string;
  image: string;
  imageAlt: string;
  aspect: '16:9' | '4:3';
  sourceType: 'illustrative-studio';
}

export interface AuthenticPortfolioSlot {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  slotTitle: string;
  recommendedPhotos: string;
}

/**
 * IMPORTANT SEPARATION POLICY
 * ---------------------------
 * `ILLUSTRATIVE_STUDIO_GALLERY` contains licensed/generated illustrative studio
 * imagery used strictly to illustrate service disciplines prior to publication.
 * Replace with authentic Royal Detail 100 client vehicle photographs in
 * `AUTHENTIC_CLIENT_PORTFOLIO` once supplied by the business owner.
 */
export const ILLUSTRATIVE_STUDIO_GALLERY: IllustrativeGalleryItem[] = [
  {
    id: 'studio-hero-overview',
    category: 'detailing-paint-correction',
    categoryLabel: 'Studio & Detailing',
    title: 'Controlled-Lighting Inspection Environment',
    caption:
      'Illustrative studio image showing linear overhead lighting used to reveal paintwork clarity and surface reflections.',
    focusNotes: 'Linear lighting · Reflection uniformity · Controlled bay finish',
    image: '/src/assets/images/hero_detailing_studio_1796837352489.jpg',
    imageAlt:
      'Illustrative studio photograph of an obsidian black luxury grand tourer under linear detailing inspection lights',
    aspect: '16:9',
    sourceType: 'illustrative-studio',
  },
  {
    id: 'studio-paint-correction',
    category: 'detailing-paint-correction',
    categoryLabel: 'Detailing & Paint Correction',
    title: 'Machine Polishing & Clarity Refinement',
    caption:
      'Illustrative studio image representing single and multi-stage rotary/dual-action paint correction under overhead LED bars.',
    focusNotes: 'Swirl reduction · Clear-coat preservation · Gloss restoration',
    image: '/src/assets/images/service_paint_correction_1796837353018.jpg',
    imageAlt:
      'Illustrative studio photograph of a technician refining metallic dark graphite paintwork with a machine polisher',
    aspect: '4:3',
    sourceType: 'illustrative-studio',
  },
  {
    id: 'studio-ppf-install',
    category: 'paint-protection-film',
    categoryLabel: 'Paint Protection Film (PPF)',
    title: 'Front-End Clear Urethane Film Alignment',
    caption:
      'Illustrative studio image representing wet-application alignment of optically clear PPF over complex front bumper and fender contours.',
    focusNotes: 'Impact barrier · Contoured alignment · Discreet edge finish',
    image: '/src/assets/images/service_ppf_installation_1796837356964.jpg',
    imageAlt:
      'Illustrative studio photograph of clear paint protection film being squeegeed onto a silver coupe front fender',
    aspect: '4:3',
    sourceType: 'illustrative-studio',
  },
  {
    id: 'studio-vinyl-wrap',
    category: 'vinyl-wraps',
    categoryLabel: 'Vinyl Wraps & Colour Changes',
    title: 'Satin Colour-Change & Stealth Contrast',
    caption:
      'Illustrative studio image demonstrating how satin metallic and matte charcoal vinyl wraps accentuate modern body creases.',
    focusNotes: 'Reversible colour change · Satin sheen · Panel-gap precision',
    image: '/src/assets/images/service_vinyl_wrap_1796837353691.jpg',
    imageAlt:
      'Illustrative studio photograph of a performance coupe wrapped in satin champagne-bronze and matte charcoal vinyl',
    aspect: '4:3',
    sourceType: 'illustrative-studio',
  },
  {
    id: 'studio-ceramic-coating',
    category: 'ceramic-coating',
    categoryLabel: 'Ceramic Coating',
    title: 'Hydrophobic Surface Behaviour & Depth',
    caption:
      'Illustrative studio macro photograph depicting uniform water beading and optical depth on prepared, ceramic-coated black paint.',
    focusNotes: 'Hydrophobic tension · UV & chemical resistance · Easier washing',
    image: '/src/assets/images/service_ceramic_coating_1796837355126.jpg',
    imageAlt:
      'Illustrative macro studio photograph of crisp water beads resting on glossy jet-black ceramic-coated paint',
    aspect: '4:3',
    sourceType: 'illustrative-studio',
  },
];

/**
 * Ready-to-populate authentic Royal Detail 100 client project entries.
 * Intentionally kept separate from illustrative studio imagery so visitors
 * never confuse stock/studio illustrations with real customer vehicles.
 */
export const AUTHENTIC_PORTFOLIO_SLOTS: AuthenticPortfolioSlot[] = [
  {
    id: 'client-slot-correction',
    category: 'detailing-paint-correction',
    categoryLabel: 'Detailing & Paint Correction',
    slotTitle: 'Owner Photo Slot — Paint Correction Before & After',
    recommendedPhotos:
      'Supply real 50/50 inspection-light shots and final reflection photos of a completed Cape Town client vehicle.',
  },
  {
    id: 'client-slot-ppf',
    category: 'paint-protection-film',
    categoryLabel: 'Paint Protection Film (PPF)',
    slotTitle: 'Owner Photo Slot — Full Front or Full-Body PPF Build',
    recommendedPhotos:
      'Supply real installation shots showing clean wrapped edges, front bumper alignment, and finished gloss or stealth clarity.',
  },
  {
    id: 'client-slot-wrap',
    category: 'vinyl-wraps',
    categoryLabel: 'Vinyl Wraps & Colour Changes',
    slotTitle: 'Owner Photo Slot — Colour Change or De-Chrome Transformation',
    recommendedPhotos:
      'Supply real before-and-after exterior angles plus close-ups of door edges, mirrors, and trim finishes.',
  },
  {
    id: 'client-slot-ceramic',
    category: 'ceramic-coating',
    categoryLabel: 'Ceramic Coating',
    slotTitle: 'Owner Photo Slot — Ceramic Coating Handover',
    recommendedPhotos:
      'Supply real completed studio handover photography showing gloss clarity, wheels, and coated trim.',
  },
];

export const GALLERY_FILTERS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'detailing-paint-correction', label: 'Detailing & Correction' },
  { id: 'paint-protection-film', label: 'PPF' },
  { id: 'vinyl-wraps', label: 'Vinyl Wraps' },
  { id: 'ceramic-coating', label: 'Ceramic Coating' },
];
