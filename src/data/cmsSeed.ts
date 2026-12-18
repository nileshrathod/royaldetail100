import type { CmsState } from '../types/cms';
import { SERVICES as BASE_SERVICES } from './services';
import { HOME_FAQS } from './homeFaqs';
import { MIGRATED_BLOG_POSTS } from './blogPosts';

export const ASSETS = {
  heroStudio: '/src/assets/images/hero_detailing_studio_1796837352489.jpg',
  paintCorrection: '/src/assets/images/service_paint_correction_1796837353018.jpg',
  ppfInstall: '/src/assets/images/service_ppf_installation_1796837356964.jpg',
  vinylWrap: '/src/assets/images/service_vinyl_wrap_1796837353691.jpg',
  ceramicBeading: '/src/assets/images/service_ceramic_coating_1796837355126.jpg',
  swirlsBefore: '/src/assets/images/compare_swirls_before_1796839285924.jpg',
  swirlsAfter: '/src/assets/images/compare_swirls_after_1796839288685.jpg',
  wrapBefore: '/src/assets/images/compare_wrap_before_1796839289858.jpg',
  wrapAfter: '/src/assets/images/compare_wrap_after_1796839293708.jpg',
  interiorDetailing: '/src/assets/images/gallery_interior_detailing_1796839291139.jpg',
  wheelCeramic: '/src/assets/images/gallery_wheel_ceramic_1796839291492.jpg',
  brandLogo: '/src/assets/images/royal-detail-100-logo.webp',
} as const;

export const INITIAL_CMS_STATE: CmsState = {
  version: 4,
  updatedAt: '2026-12-09T12:30:00.000Z',
  siteSettings: {
    businessName: 'Royal Detail 100',
    googleBusinessProfileName: 'Royal Detail 100',
    logoUrl: ASSETS.brandLogo,
    defaultSeoTitle: 'Royal Detail 100 | Detailing, PPF & Wraps Cape Town',
    defaultSeoDescription:
      'Royal Detail 100 in Brackenfell, Cape Town offers automotive detailing, paint correction, PPF, vinyl wraps, and ceramic coating. Call 067 815 7949.',
    defaultOgImage: ASSETS.heroStudio,
    defaultTheme: 'dark',
    accentPreset: 'champagne',
    announcementEnabled: false,
    announcementText:
      'Brackenfell, Cape Town & Surrounding Areas — Mobile & Studio Detailing. Call or WhatsApp 067 815 7949.',
    announcementLinkLabel: 'Book Your Detail',
    announcementLinkUrl: '/contact',
    headerCtaLabel: 'Request Quote',
    headerCtaPath: '/contact',
    footerDescription:
      'Cape Town’s premier automotive detailing and vehicle protection specialists — paint correction, paint protection film (PPF), vinyl wraps, and ceramic coating.',
    copyrightText: 'Royal Detail 100. All rights reserved.',
    googleSiteVerification: '',
    bingSiteVerification: '',
  },
  contact: {
    phoneConfirmed: true,
    phoneDisplay: '067 815 7949',
    whatsappConfirmed: true,
    whatsappNumber: '+27678157949',
    whatsappDisplay: '067 815 7949',
    defaultWhatsappMessage:
      'Hello Royal Detail 100, I would like to request a quote for my vehicle.',
    emailConfirmed: true,
    email: 'royaldetailer100@gmail.com',
    addressConfirmed: true,
    streetAddress: 'Mobile & Appointment Service — We Come To You',
    suburb: 'Brackenfell',
    city: 'Cape Town',
    province: 'Western Cape',
    postalCode: '7560',
    country: 'South Africa',
    googleMapsDirectionsUrl: '',
    latitude: null,
    longitude: null,
    serviceAreaConfirmed: true,
    confirmedAreas: ['Brackenfell', 'Cape Town', 'Surrounding Areas (Western Cape)'],
    hoursConfirmed: true,
    hoursNotice:
      'We come to you across Brackenfell, Cape Town & surrounding areas. Enquiries are answered within 24 hours.',
    schedule: [
      {
        id: 'mon-fri',
        dayLabel: 'Monday – Friday',
        schemaDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '07:00',
        closes: '19:00',
        displayHours: '7:00 AM – 7:00 PM',
      },
      {
        id: 'sat',
        dayLabel: 'Saturday',
        schemaDays: ['Saturday'],
        opens: '07:00',
        closes: '13:00',
        displayHours: '7:00 AM – 1:00 PM',
      },
      {
        id: 'sun',
        dayLabel: 'Sunday & Public Holidays',
        schemaDays: ['Sunday'],
        opens: '',
        closes: '',
        displayHours: 'Closed',
      },
    ],
    contactPageHeading: 'Contact & Book Your Detail',
    contactPageIntro:
      'Ready to transform or protect your vehicle? Call or WhatsApp 067 815 7949 directly, or complete the quote builder below and we will get back to you within 24 hours.',
    quoteCtaLabel: 'Request a Vehicle Quote',
  },
  socialLinks: [
    {
      id: 'social-instagram',
      platform: 'instagram',
      displayName: 'Instagram',
      url: 'https://www.instagram.com/royaldetail100',
      visible: true,
      showInHeader: false,
      showInFooter: true,
      showInContact: true,
      order: 1,
    },
    {
      id: 'social-facebook',
      platform: 'facebook',
      displayName: 'Facebook',
      url: 'https://www.facebook.com/royaldetail100',
      visible: true,
      showInHeader: false,
      showInFooter: true,
      showInContact: true,
      order: 2,
    },
    {
      id: 'social-tiktok',
      platform: 'tiktok',
      displayName: 'TikTok',
      url: '',
      visible: false,
      showInHeader: false,
      showInFooter: true,
      showInContact: true,
      order: 3,
    },
    {
      id: 'social-youtube',
      platform: 'youtube',
      displayName: 'YouTube',
      url: '',
      visible: false,
      showInHeader: false,
      showInFooter: true,
      showInContact: true,
      order: 4,
    },
  ],
  navigation: {
    headerItems: [
      {
        id: 'nav-services',
        label: 'Services',
        path: '/services',
        visible: true,
        order: 1,
        isSystemProtected: true,
        children: [
          {
            id: 'nav-services-all',
            label: 'All Services Overview',
            path: '/services',
            visible: true,
            order: 0,
            isSystemProtected: true,
          },
          {
            id: 'nav-svc-detailing',
            label: 'Detailing & Paint Correction',
            path: '/services/detailing-paint-correction',
            visible: true,
            order: 1,
          },
          {
            id: 'nav-svc-ppf',
            label: 'Paint Protection Film (PPF)',
            path: '/services/paint-protection-film',
            visible: true,
            order: 2,
          },
          {
            id: 'nav-svc-wraps',
            label: 'Vinyl Wraps & Colour Changes',
            path: '/services/vinyl-wraps',
            visible: true,
            order: 3,
          },
          {
            id: 'nav-svc-ceramic',
            label: 'Ceramic Coating',
            path: '/services/ceramic-coating',
            visible: true,
            order: 4,
          },
        ],
      },
      {
        id: 'nav-gallery',
        label: 'Gallery',
        path: '/gallery',
        visible: true,
        order: 2,
        isSystemProtected: true,
      },
      {
        id: 'nav-comparisons',
        label: 'Before & After',
        path: '/comparisons',
        visible: true,
        order: 3,
      },
      {
        id: 'nav-blog',
        label: 'Blog',
        path: '/blog',
        visible: true,
        order: 4,
        isSystemProtected: true,
      },
      {
        id: 'nav-about',
        label: 'About',
        path: '/about',
        visible: true,
        order: 5,
      },
      {
        id: 'nav-contact',
        label: 'Contact',
        path: '/contact',
        visible: true,
        order: 6,
        isSystemProtected: true,
      },
    ],
    footerStudioItems: [
      { id: 'ft-home', label: 'Home', path: '/', visible: true, order: 1, isSystemProtected: true },
      { id: 'ft-services', label: 'Services Overview', path: '/services', visible: true, order: 2 },
      { id: 'ft-gallery', label: 'Gallery & Portfolio', path: '/gallery', visible: true, order: 3 },
      {
        id: 'ft-comparisons',
        label: 'Before & After Comparisons',
        path: '/comparisons',
        visible: true,
        order: 4,
      },
      { id: 'ft-blog', label: 'Detailing Blog', path: '/blog', visible: true, order: 5, isSystemProtected: true },
      { id: 'ft-about', label: 'About Us', path: '/about', visible: true, order: 6 },
      {
        id: 'ft-contact',
        label: 'Contact & Location',
        path: '/contact',
        visible: true,
        order: 7,
        isSystemProtected: true,
      },
      {
        id: 'ft-privacy',
        label: 'Privacy Policy',
        path: '/privacy-policy',
        visible: true,
        order: 8,
        isSystemProtected: true,
      },
    ],
  },
  homePage: {
    heroKicker: 'Brackenfell, Cape Town & Surrounding Areas',
    heroTitle: 'Precision Paint Restoration & Vehicle Protection',
    heroSubtitle:
      'Royal Detail 100 delivers methodical automotive detailing, paint correction, paint protection film (PPF), vinyl colour-change wraps, and ceramic coating for discerning Cape Town drivers.',
    heroImage: ASSETS.heroStudio,
    heroImageAlt:
      'Demonstration studio photograph of an obsidian black luxury grand tourer under linear overhead inspection lights',
    heroOverlayOpacity: 75,
    heroPrimaryCtaLabel: 'Request a Vehicle Quote',
    heroPrimaryCtaPath: '/contact',
    heroSecondaryCtaLabel: 'Explore Four Services',
    heroSecondaryCtaPath: '/services',
    servicesHeading: 'Four Specialist Services Under One Roof',
    servicesIntro:
      'Whether refining worn clear coat, shielding new paint from Western Cape highway gravel, or changing your vehicle’s colour without respraying, each discipline follows a structured studio workflow.',
    comparisonHeading: 'Interactive Before & After Comparisons',
    comparisonIntro:
      'Drag the divider or use keyboard arrow keys to inspect illustrative studio transformations. Genuine customer vehicle comparisons will replace these demonstrations once supplied by the owner.',
    standardsHeading: 'Straightforward Advice, Disciplined Surface Care',
    standardsIntro:
      'Vehicle protection is a long-term investment in your car’s finish. Rather than making exaggerated durability claims, Royal Detail 100 focuses on clear consultation, proper preparation, and realistic aftercare.',
    processHeading: 'From First Enquiry to Handover',
    processIntro:
      'Every project follows a clear four-step workflow so you know what is happening to your vehicle before work begins.',
    faqs: HOME_FAQS,
  },
  aboutPage: {
    kicker: 'About Royal Detail 100 · Cape Town',
    heading: 'Dedicated Craft for Automotive Surfaces',
    introParagraphs: [
      'Royal Detail 100 is a Cape Town automotive detailing and vehicle protection studio focused on four core disciplines: automotive detailing and paint correction, paint protection film (PPF), vinyl colour-change wraps, and ceramic coating.',
      'Rather than operating as a high-volume express wash bay, the studio approach centres on careful assessment, patient preparation, and honest communication around what each protection system achieves on South African roads.',
    ],
    heroImage: ASSETS.heroStudio,
    heroImageCaption:
      'Demonstration studio visual — replaceable in the Admin CMS once authentic Royal Detail 100 workshop photography is supplied.',
    pillars: [
      {
        number: '01',
        title: 'Clear-Coat First Mentality',
        description:
          'Factory clear coat is finite. Every detailing and paint-correction step is selected to maximise optical clarity while respecting long-term paint thickness.',
      },
      {
        number: '02',
        title: 'Honest Scope & Product Fit',
        description:
          'Every driver uses their vehicle differently. We explain practical trade-offs between paint correction, PPF, vinyl wraps, and ceramic coating so you invest in what genuinely suits your car.',
      },
      {
        number: '03',
        title: 'Disciplined Preparation',
        description:
          'Adhesion, clarity, and seam longevity are won during decontamination, degreasing, and panel prep — never rushed before laying film or coating.',
      },
    ],
    verificationNoticeHeading: 'Contact & Portfolio Transparency',
    verificationNoticeBody:
      'Contact details, trading hours, and official social links on this website reflect the published details on www.royaldetail100.co.za. Illustrative studio photography in the gallery and before/after sections remains clearly labelled until replaced with authentic Royal Detail 100 customer vehicle photos in the Admin CMS.',
  },
  privacyPage: {
    effectiveNotice:
      'Applies to www.royaldetail100.co.za upon production publication (demo environment uses browser-local review storage only).',
    sections: [
      {
        id: 'priv-1',
        heading: '1. Who We Are',
        body: 'This website represents Royal Detail 100, an automotive detailing and vehicle protection service based in Brackenfell, Cape Town, South Africa. This Privacy Policy explains how personal information is handled in accordance with South Africa’s Protection of Personal Information Act, 4 of 2013 (POPIA).',
      },
      {
        id: 'priv-2',
        heading: '2. How Our Enquiry Form Works',
        body: 'In the current demonstration and static deployment configuration, this website does not store customer enquiries in a remote database. Details entered into the quote enquiry form are validated locally in your browser solely to format a direct WhatsApp or email message that you review and send yourself.',
      },
      {
        id: 'priv-3',
        heading: '3. Direct WhatsApp, Telephone & Email Communications',
        body: 'When you contact Royal Detail 100 directly via WhatsApp, telephone (067 815 7949), or email (royaldetailer100@gmail.com), the personal and vehicle information you provide is used solely to respond to your enquiry, arrange inspections, prepare quotes, and communicate service aftercare. WhatsApp messages are also governed by Meta / WhatsApp’s privacy policies.',
      },
      {
        id: 'priv-4',
        heading: '4. Local Theme Preferences & Demonstration CMS Storage',
        body: 'On first visit, the website automatically matches your device’s Light or Dark mode preference. If you manually toggle Light or Dark mode, your browser stores that choice locally so the website remembers it on future visits. During client review, changes made inside the /admin preview workspace are saved strictly inside your browser’s local storage.',
      },
      {
        id: 'priv-5',
        heading: '5. Analytics & Server Logs',
        body: 'No Google Analytics 4 scripts, advertising pixels, or marketing trackers are currently active. Static hosting infrastructure may retain standard technical access logs for uptime and security. If analytics are approved by the owner prior to production launch, this notice will be updated before activation.',
      },
      {
        id: 'priv-6',
        heading: '6. Your Rights Under POPIA',
        body: 'You have the right to request confirmation of personal information held from direct enquiries, request correction of inaccurate records, or request deletion where retention is not legally required. Please contact Royal Detail 100 via royaldetailer100@gmail.com or 067 815 7949 with any POPIA requests.',
      },
    ],
  },
  services: BASE_SERVICES.map((svc, idx) => ({
    ...svc,
    status: 'published',
    order: idx + 1,
  })),
  galleryCategories: [
    { id: 'cat-detailing', slug: 'detailing', name: 'Detailing', visible: true, order: 1 },
    {
      id: 'cat-correction',
      slug: 'paint-correction',
      name: 'Paint Correction',
      visible: true,
      order: 2,
    },
    {
      id: 'cat-ppf',
      slug: 'paint-protection-film',
      name: 'PPF',
      visible: true,
      order: 3,
    },
    {
      id: 'cat-wraps',
      slug: 'vinyl-wraps',
      name: 'Vinyl Wraps',
      visible: true,
      order: 4,
    },
    {
      id: 'cat-ceramic',
      slug: 'ceramic-coating',
      name: 'Ceramic Coating',
      visible: true,
      order: 5,
    },
    {
      id: 'cat-interior-wheels',
      slug: 'interior-wheels',
      name: 'Interior & Wheels',
      visible: true,
      order: 6,
    },
  ],
  galleryImages: [
    // Detailing (2 photos)
    {
      id: 'gal-det-1',
      categorySlug: 'detailing',
      projectGroup: 'Grand Tourer Full Studio Detail (Demo)',
      title: 'Controlled-Lighting Studio Inspection',
      caption: 'Demonstration studio reference showing linear overhead LED lighting for panel inspection.',
      altText:
        'Demonstration studio photograph of an obsidian black grand tourer under linear detailing inspection lights',
      projectDescription:
        'Illustrative demonstration entry representing full exterior decontamination, safe wash preparation, and studio inspection lighting.',
      imageUrl: ASSETS.heroStudio,
      aspect: '16:9',
      isDemoAsset: true,
      status: 'published',
      order: 1,
    },
    {
      id: 'gal-det-2',
      categorySlug: 'detailing',
      projectGroup: 'Grand Tourer Full Studio Detail (Demo)',
      title: 'Cabin Leather & Brushed Trim Conditioning',
      caption: 'Demonstration interior reference illustrating matte leather care and spotless console trim.',
      altText:
        'Demonstration studio close-up of conditioned charcoal leather sport seats and brushed aluminium console',
      projectDescription:
        'Illustrative demonstration entry representing deep cabin vacuuming, pH-neutral leather cleaning, and non-greasy trim protection.',
      imageUrl: ASSETS.interiorDetailing,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 2,
    },
    // Paint Correction (3 photos)
    {
      id: 'gal-cor-1',
      categorySlug: 'paint-correction',
      projectGroup: 'Obsidian Bonnet Refinement (Demo)',
      title: 'Dual-Action Machine Polishing Pass',
      caption: 'Demonstration studio photo illustrating calibrated rotary/dual-action paint refinement.',
      altText:
        'Demonstration studio photo of a technician polishing a dark graphite bonnet with a dual-action machine polisher',
      projectDescription:
        'Illustrative reference for test-spot calibration and controlled clear-coat levelling.',
      imageUrl: ASSETS.paintCorrection,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 3,
    },
    {
      id: 'gal-cor-2',
      categorySlug: 'paint-correction',
      projectGroup: 'Obsidian Bonnet Refinement (Demo)',
      title: 'Pre-Correction Wash Swirl Inspection',
      caption: 'Demonstration macro shot showing circular wash marring revealed under an inspection bar.',
      altText:
        'Demonstration close-up of black car bonnet paint showing wash swirl marks under linear LED lighting',
      projectDescription:
        'Illustrative defect documentation showing why inspection lighting is critical before selecting pads and compounds.',
      imageUrl: ASSETS.swirlsBefore,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 4,
    },
    {
      id: 'gal-cor-3',
      categorySlug: 'paint-correction',
      projectGroup: 'Obsidian Bonnet Refinement (Demo)',
      title: 'Post-Correction Optical Clarity Check',
      caption: 'Demonstration macro shot showing clear linear reflection after multi-stage refinement.',
      altText:
        'Demonstration close-up of mirror-gloss black bonnet paint reflecting a clean linear inspection light without swirls',
      projectDescription:
        'Illustrative post-correction verification following panel wipe to confirm genuine defect removal.',
      imageUrl: ASSETS.swirlsAfter,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 5,
    },
    // PPF (2 photos)
    {
      id: 'gal-ppf-1',
      categorySlug: 'paint-protection-film',
      projectGroup: 'Front-End Impact Protection (Demo)',
      title: 'Clear Urethane Film Fender Alignment',
      caption: 'Demonstration studio photo of optically clear PPF alignment along a sculpted front fender.',
      altText:
        'Demonstration studio photograph of a technician applying clear paint protection film to a silver coupe fender',
      projectDescription:
        'Illustrative reference for wet-application squeegee technique and wrapped-edge planning.',
      imageUrl: ASSETS.ppfInstall,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 6,
    },
    {
      id: 'gal-ppf-2',
      categorySlug: 'paint-protection-film',
      projectGroup: 'Front-End Impact Protection (Demo)',
      title: 'High-Impact Front Bumper & Bonnet Readiness',
      caption: 'Demonstration reference illustrating clean gloss finish over metallic silver front bodywork.',
      altText:
        'Demonstration studio photograph of a metallic silver sports coupe front bumper and bonnet under studio lighting',
      projectDescription:
        'Illustrative reference for high-strike front-end coverage protecting against Western Cape gravel.',
      imageUrl: ASSETS.wrapBefore,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 7,
    },
    // Vinyl Wraps (3 photos)
    {
      id: 'gal-wrap-1',
      categorySlug: 'vinyl-wraps',
      projectGroup: 'Satin Colour-Change Study (Demo)',
      title: 'Satin Champagne-Bronze & Matte Charcoal Contrast',
      caption: 'Demonstration studio reference showing satin metallic vinyl sheen across sculpted bodywork.',
      altText:
        'Demonstration studio photograph of a coupe wrapped in satin champagne-bronze and matte charcoal vinyl',
      projectDescription:
        'Illustrative example of reversible colour-change film with contrasting bonnet and roof panels.',
      imageUrl: ASSETS.vinylWrap,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 8,
    },
    {
      id: 'gal-wrap-2',
      categorySlug: 'vinyl-wraps',
      projectGroup: 'Stealth Satin De-Chrome Study (Demo)',
      title: 'Stealth Satin Charcoal Full Exterior Finish',
      caption: 'Demonstration studio reference of matte-satin charcoal vinyl paired with gloss-black trim.',
      altText:
        'Demonstration studio photograph of a performance coupe wrapped in stealth satin charcoal with blacked-out trim',
      projectDescription:
        'Illustrative demonstration of full colour-change wrapping combined with window trim de-chroming.',
      imageUrl: ASSETS.wrapAfter,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 9,
    },
    {
      id: 'gal-wrap-3',
      categorySlug: 'vinyl-wraps',
      projectGroup: 'Stealth Satin De-Chrome Study (Demo)',
      title: 'Factory Gloss Silver Pre-Wrap Baseline',
      caption: 'Demonstration pre-wrap reference illustrating baseline factory gloss finish before styling.',
      altText:
        'Demonstration studio photograph of a silver coupe prior to satin vinyl colour change',
      projectDescription:
        'Illustrative baseline reference before disassembly, degreasing, and cast film application.',
      imageUrl: ASSETS.wrapBefore,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 10,
    },
    // Ceramic Coating (2 photos)
    {
      id: 'gal-cer-1',
      categorySlug: 'ceramic-coating',
      projectGroup: 'Hydrophobic Paint & Wheel Protection (Demo)',
      title: 'Uniform Hydrophobic Water Beading',
      caption: 'Demonstration macro reference of tight water beading on prepared ceramic-coated paint.',
      altText:
        'Demonstration macro studio photograph of crisp uniform water beads on jet-black ceramic coated paintwork',
      projectDescription:
        'Illustrative ceramic coating surface tension showing water and grime release characteristics.',
      imageUrl: ASSETS.ceramicBeading,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 11,
    },
    {
      id: 'gal-cer-2',
      categorySlug: 'ceramic-coating',
      projectGroup: 'Hydrophobic Paint & Wheel Protection (Demo)',
      title: 'Forged Alloy Wheel & Brake Caliper Coating',
      caption: 'Demonstration reference of high-temperature ceramic protection on satin-black alloy wheels.',
      altText:
        'Demonstration close-up of a ceramic-coated forged satin-black alloy wheel and bronze brake caliper with water beading on the arch',
      projectDescription:
        'Illustrative wheel and brake caliper coating helping simplify brake-dust removal.',
      imageUrl: ASSETS.wheelCeramic,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 12,
    },
    // Interior & Wheels (2 photos — shares interior & wheel showcases so category has multiple items)
    {
      id: 'gal-iw-1',
      categorySlug: 'interior-wheels',
      projectGroup: 'Cabin & Wheel Detail Showcase (Demo)',
      title: 'Matte-Finish Leather & Stitching Care',
      caption: 'Demonstration cabin reference showcasing residue-free conditioning on dark leather upholstery.',
      altText:
        'Demonstration photograph of detailed charcoal diamond-stitched leather car seats and centre console',
      projectDescription:
        'Illustrative cabin detailing focused on preserving OEM satin leather sheen without slippery dressings.',
      imageUrl: ASSETS.interiorDetailing,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 13,
    },
    {
      id: 'gal-iw-2',
      categorySlug: 'interior-wheels',
      projectGroup: 'Cabin & Wheel Detail Showcase (Demo)',
      title: 'Wheel Barrel, Arch & Caliper Detailing',
      caption: 'Demonstration close-up illustrating decontaminated wheel spokes, calipers, and coated fender lip.',
      altText:
        'Demonstration photograph of a freshly detailed satin-black multi-spoke performance wheel and bronze caliper',
      projectDescription:
        'Illustrative wheel-off decontamination and protective coating reference.',
      imageUrl: ASSETS.wheelCeramic,
      aspect: '4:3',
      isDemoAsset: true,
      status: 'published',
      order: 14,
    },
  ],
  comparisons: [
    {
      id: 'cmp-paint-correction',
      serviceCategorySlug: 'detailing-paint-correction',
      serviceCategoryLabel: 'Detailing & Paint Correction',
      title: 'Multi-Stage Swirl & Wash Marring Correction (Illustrative Demo)',
      description:
        'Illustrative comparison showing how wash-induced spider-webbing diffuses overhead inspection light versus a refined, corrected clear coat. Replace with authentic Royal Detail 100 before-and-after panel photos upon approval.',
      vehicleDetails: 'Demonstration Studio Reference — Jet-Black Bonnet Panel',
      projectDate: 'Illustrative Demonstration',
      beforeImageUrl: ASSETS.swirlsBefore,
      beforeAltText:
        'Illustrative before photo of jet-black car bonnet covered in circular wash swirl marks under LED inspection light',
      afterImageUrl: ASSETS.swirlsAfter,
      afterAltText:
        'Illustrative after photo of corrected jet-black car bonnet showing crisp distortion-free mirror gloss under LED light',
      initialPosition: 50,
      isDemoAsset: true,
      status: 'published',
      order: 1,
    },
    {
      id: 'cmp-vinyl-wrap',
      serviceCategorySlug: 'vinyl-wraps',
      serviceCategoryLabel: 'Vinyl Wraps & Colour Changes',
      title: 'Factory Gloss Silver to Stealth Satin Charcoal Wrap (Illustrative Demo)',
      description:
        'Illustrative visual demonstration contrasting factory gloss metallic paintwork with a reversible stealth satin charcoal vinyl wrap and de-chromed trim. Replace with real client wrap transformations once supplied.',
      vehicleDetails: 'Demonstration Studio Reference — Performance Coupe Exterior',
      projectDate: 'Illustrative Demonstration',
      beforeImageUrl: ASSETS.wrapBefore,
      beforeAltText:
        'Illustrative before photo of a metallic silver European coupe with chrome window trim in a dark studio',
      afterImageUrl: ASSETS.wrapAfter,
      afterAltText:
        'Illustrative after photo of a performance coupe finished in stealth satin charcoal vinyl wrap with gloss-black trim',
      initialPosition: 50,
      isDemoAsset: true,
      status: 'published',
      order: 2,
    },
    {
      id: 'cmp-ceramic-finish',
      serviceCategorySlug: 'ceramic-coating',
      serviceCategoryLabel: 'Ceramic Coating',
      title: 'Polished Clear Coat to Hydrophobic Ceramic Surface (Illustrative Demo)',
      description:
        'Illustrative comparison contrasting bare machine-polished paint preparation with uniform hydrophobic water beading on ceramic-coated paintwork. Replace with authentic client vehicle photos before launch.',
      vehicleDetails: 'Demonstration Studio Reference — Prepared Dark Metallic Panel',
      projectDate: 'Illustrative Demonstration',
      beforeImageUrl: ASSETS.paintCorrection,
      beforeAltText:
        'Illustrative before photo showing machine polishing preparation on dark metallic automotive paintwork',
      afterImageUrl: ASSETS.ceramicBeading,
      afterAltText:
        'Illustrative after photo showing crisp uniform hydrophobic water beads on jet-black ceramic coated paintwork',
      initialPosition: 50,
      isDemoAsset: true,
      status: 'published',
      order: 3,
    },
  ],
  pageSeo: [
    {
      path: '/',
      label: 'Home',
      seoTitle: 'Royal Detail 100 | Detailing, PPF & Wraps Cape Town',
      metaDescription:
        'Royal Detail 100 in Cape Town offers automotive detailing, paint correction, PPF, vinyl wraps, and ceramic coating. Request a tailored vehicle quote.',
      canonicalPath: '/',
      noIndex: false,
      ogTitle: 'Royal Detail 100 | Detailing & Vehicle Protection Cape Town',
      ogDescription:
        'Precision paint restoration, PPF, vinyl wraps, and ceramic coating in Brackenfell, Cape Town.',
      ogImage: ASSETS.heroStudio,
      focusKeyword: 'detailing Cape Town',
      secondaryKeywords: [
        'PPF Cape Town',
        'ceramic coating Cape Town',
        'vinyl wraps Cape Town',
        'Brackenfell auto detailing',
      ],
    },
    {
      path: '/services',
      label: 'Services Overview',
      seoTitle: 'Detailing, PPF & Wrap Services Cape Town | Royal Detail 100',
      metaDescription:
        'Compare all four Royal Detail 100 services in Cape Town: automotive detailing & paint correction, PPF, vinyl colour-change wraps, and ceramic coating.',
      canonicalPath: '/services',
      noIndex: false,
      ogTitle: 'Services | Royal Detail 100 Cape Town',
      ogDescription:
        'Four specialist automotive protection and restoration services tailored to Cape Town vehicles.',
      ogImage: ASSETS.heroStudio,
      focusKeyword: 'detailing services Cape Town',
      secondaryKeywords: ['paint correction', 'paint protection film', 'vinyl wraps', 'ceramic coating'],
    },
    ...BASE_SERVICES.map((svc) => ({
      path: svc.path,
      label: svc.shortName,
      seoTitle: svc.metaTitle,
      metaDescription: svc.metaDescription,
      canonicalPath: svc.path,
      noIndex: false,
      ogTitle: svc.metaTitle,
      ogDescription: svc.metaDescription,
      ogImage: svc.image,
      focusKeyword: `${svc.shortName.toLowerCase()} Cape Town`,
      secondaryKeywords: [svc.name, 'Brackenfell', 'Cape Town vehicle protection'],
    })),
    {
      path: '/gallery',
      label: 'Gallery & Portfolio',
      seoTitle: 'Detailing Gallery & Portfolio | Royal Detail 100 Cape Town',
      metaDescription:
        'Browse our Cape Town automotive detailing portfolio across paint correction, PPF, vinyl wraps, ceramic coating, and interior restoration at Royal Detail 100.',
      canonicalPath: '/gallery',
      noIndex: false,
      ogTitle: 'Gallery & Portfolio | Royal Detail 100',
      ogDescription:
        'Explore automotive detailing, paint correction, PPF, vinyl wrap, and ceramic coating studio visuals.',
      ogImage: ASSETS.vinylWrap,
      focusKeyword: 'detailing portfolio Cape Town',
      secondaryKeywords: ['paint correction gallery', 'PPF portfolio', 'vinyl wrap finishes'],
    },
    {
      path: '/comparisons',
      label: 'Before & After Comparisons',
      seoTitle: 'Before & After Detailing Comparisons | Royal Detail 100',
      metaDescription:
        'Interactive before-and-after detailing comparisons showing paint correction, satin vinyl wraps, and ceramic coating finishes by Royal Detail 100 in Cape Town.',
      canonicalPath: '/comparisons',
      noIndex: false,
      ogTitle: 'Before & After Comparisons | Royal Detail 100',
      ogDescription:
        'Compare paint correction, vinyl colour changes, and ceramic surface finishes interactively.',
      ogImage: ASSETS.swirlsAfter,
      focusKeyword: 'before and after detailing',
      secondaryKeywords: ['paint correction results', 'swirl mark removal', 'vinyl wrap transformation'],
    },
    {
      path: '/blog',
      label: 'Blog (Detailing Insights)',
      seoTitle: 'Auto Detailing Blog & Guides | Royal Detail 100 Cape Town',
      metaDescription:
        'Expert auto detailing blog guides on PPF, ceramic coatings, vinyl wrapping, and paint correction from Royal Detail 100 in Brackenfell, Cape Town.',
      canonicalPath: '/blog',
      noIndex: false,
      ogTitle: 'Detailing Insights | Royal Detail 100',
      ogDescription:
        'Practical guides on auto detailing, paint protection film (PPF), ceramic coating, and vinyl wraps for Cape Town drivers.',
      ogImage: '/src/assets/images/blog/auto-detailing-snow-foam-studio.webp',
      focusKeyword: 'auto detailing blog',
      secondaryKeywords: ['PPF guide', 'ceramic coating myths', 'vinyl wrapping tips'],
    },
    {
      path: '/about',
      label: 'About Us',
      seoTitle: 'About Royal Detail 100 | Detailing & Protection Cape Town',
      metaDescription:
        'Learn about Royal Detail 100 in Brackenfell, Cape Town — our methodical approach to paint correction, PPF, vinyl wraps, and ceramic coating.',
      canonicalPath: '/about',
      noIndex: false,
      ogTitle: 'About Royal Detail 100 | Cape Town',
      ogDescription:
        'Dedicated automotive paint restoration and vehicle protection craft in Brackenfell, Cape Town.',
      ogImage: ASSETS.heroStudio,
      focusKeyword: 'Royal Detail 100 Cape Town',
      secondaryKeywords: ['Brackenfell car detailing', 'vehicle protection specialists'],
    },
    {
      path: '/contact',
      label: 'Contact & Location',
      seoTitle: 'Contact & Car Detailing Booking | Royal Detail 100 Cape Town',
      metaDescription:
        'Contact Royal Detail 100 for car detailing booking, paint correction, PPF, vinyl wraps, or ceramic coating in Brackenfell, Cape Town. Call 067 815 7949.',
      canonicalPath: '/contact',
      noIndex: false,
      ogTitle: 'Contact Royal Detail 100 | Cape Town',
      ogDescription:
        'Call or WhatsApp 067 815 7949 or prepare a tailored vehicle quote enquiry.',
      ogImage: ASSETS.heroStudio,
      focusKeyword: 'car detailing booking Cape Town',
      secondaryKeywords: ['Brackenfell detailing quote', 'WhatsApp detailing enquiry'],
    },
    {
      path: '/privacy-policy',
      label: 'Privacy Policy',
      seoTitle: 'Privacy Policy | Royal Detail 100 Cape Town',
      metaDescription:
        'POPIA-aligned Privacy Policy for Royal Detail 100 in Cape Town covering direct vehicle enquiries, browser preferences, and data protection practices.',
      canonicalPath: '/privacy-policy',
      noIndex: false,
      ogTitle: 'Privacy Policy | Royal Detail 100',
      ogDescription:
        'How Royal Detail 100 handles personal information under South Africa’s POPIA framework.',
      ogImage: ASSETS.heroStudio,
      focusKeyword: 'Royal Detail 100 privacy policy',
      secondaryKeywords: ['POPIA compliance', 'South Africa data privacy'],
    },
  ],
  blogPosts: MIGRATED_BLOG_POSTS,
};
