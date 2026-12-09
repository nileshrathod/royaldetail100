export interface ServiceProcessStep {
  stepNumber: string;
  title: string;
  description: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceDefinition {
  id: string;
  number: string;
  slug: string;
  path: string;
  name: string;
  shortName: string;
  categoryLabel: string;
  metaTitle: string;
  metaDescription: string;
  heroSummary: string;
  cardSummary: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  whatItIs: string[];
  whoItBenefits: {
    heading: string;
    detail: string;
  }[];
  processSteps: ServiceProcessStep[];
  maintenanceConsiderations: string[];
  quoteChecklist: string[];
  faqs: ServiceFaqItem[];
  whatsappPrefill: string;
}

export const SERVICES: ServiceDefinition[] = [
  {
    id: 'detailing-paint-correction',
    number: '01',
    slug: 'detailing-paint-correction',
    path: '/services/detailing-paint-correction',
    name: 'Automotive Detailing & Paint Correction',
    shortName: 'Detailing & Paint Correction',
    categoryLabel: 'Surface Restoration',
    metaTitle: 'Automotive Detailing & Paint Correction Cape Town | Royal Detail 100',
    metaDescription:
      'Precision automotive detailing and multi-stage paint correction in Cape Town. Remove swirl marks, oxidation, and wash marring safely with Royal Detail 100.',
    heroSummary:
      'Methodical decontamination and machine polishing designed to restore optical clarity, depth, and reflection without compromising clear-coat integrity.',
    cardSummary:
      'Safe multi-stage wash preparation, surface decontamination, and machine polishing to reduce swirl marks, haze, and wash marring.',
    image: '/src/assets/images/service_paint_correction_1796837353018.jpg',
    imageAlt:
      'Illustrative studio photograph showing precision machine polishing on a dark metallic bonnet under linear detailing inspection lights',
    imageCaption: 'Illustrative studio reference — machine paint refinement under inspection lighting.',
    whatItIs: [
      'Automotive detailing goes far beyond a conventional wash. Every exterior and interior surface is cleaned using pH-balanced chemistry, safe agitation tools, and thorough decontamination steps to remove embedded iron fallout, road tar, tree sap, and mineral residue.',
      'Paint correction is the controlled mechanical levelling of the vehicle’s clear coat using calibrated polishing machines, pads, and abrasive compounds. Rather than masking defects with temporary fillers, correction removes micro-marring, swirl marks, light scratches, and dullness so light reflects cleanly off the finish.',
      'The number of correction stages is always decided after inspecting the vehicle in person under dedicated lighting, taking paint hardness, panel history, and clear-coat condition into account.',
    ],
    whoItBenefits: [
      {
        heading: 'Pre-owned vehicles with wash swirls or haze',
        detail:
          'Cars that have been through automatic brush washes or improper hand washing often carry fine spider-webbing that dulls gloss in direct Cape Town sunlight.',
      },
      {
        heading: 'New vehicles prior to protection',
        detail:
          'Even brand-new deliveries frequently arrive with dealership transit marks or light polishing holograms that are best refined before applying PPF or ceramic coating.',
      },
      {
        heading: 'Enthusiast and collector vehicles',
        detail:
          'Owners preparing a car for long-term preservation, valuation, or private sale benefit from a disciplined, clear-coat-conscious restoration rather than aggressive quick buffing.',
      },
    ],
    processSteps: [
      {
        stepNumber: '01',
        title: 'Inspection & Lighting Assessment',
        description:
          'Panels are assessed under high-CRI inspection lighting to identify swirl depth, previous repaints, and clear-coat sensitivity before selecting a polishing approach.',
      },
      {
        stepNumber: '02',
        title: 'Safe Wash & Chemical Decontamination',
        description:
          'Pre-wash foam, contact wash with clean microfibre mitts, iron-fallout removal, tar treatment, and clay-bar decontamination clear the surface of bonded grit.',
      },
      {
        stepNumber: '03',
        title: 'Masking & Test-Spot Calibration',
        description:
          'Sensitive trim, badges, and rubber seals are masked. A test section confirms the least aggressive pad and polish combination that achieves the desired refinement.',
      },
      {
        stepNumber: '04',
        title: 'Single or Multi-Stage Machine Polishing',
        description:
          'Controlled compounding and jewelling passes level surface defects while preserving clear-coat longevity.',
      },
      {
        stepNumber: '05',
        title: 'Panel Wipe & Protection Readiness',
        description:
          'Polishing oils are removed with an inspection wipe to verify genuine correction results before sealing the finish or progressing to ceramic coating or PPF.',
      },
    ],
    maintenanceConsiderations: [
      'Paint correction restores clarity, but corrected clear coat remains vulnerable to new swirls if washed with abrasive sponges or drive-through brushes.',
      'Use a two-bucket wash method with grit guards, pH-neutral shampoo, clean plush microfibre drying towels, and minimal dry wiping.',
      'Pairing freshly corrected paint with ceramic coating or paint protection film helps simplify routine washing and reduces future surface wear.',
    ],
    quoteChecklist: [
      'Vehicle make, model, year, and exterior colour',
      'Whether the vehicle has known repainted panels or deeper scratches',
      'Whether you want paint correction alone or combined with PPF or ceramic coating',
      'Clear daytime photos of the exterior if you are enquiring via WhatsApp',
    ],
    faqs: [
      {
        question: 'Can paint correction remove every scratch?',
        answer:
          'No. Machine polishing safely corrects defects sitting within the upper clear-coat layer, such as swirls, wash marring, light scuffs, and oxidation. Deep scratches that penetrate through the clear coat into base paint or primer cannot be safely polished out without risking clear-coat failure; those areas are discussed honestly during inspection.',
      },
      {
        question: 'How do I know whether my vehicle needs single-stage or multi-stage correction?',
        answer:
          'A single-stage enhancement is typically suited to lighter marring and newer paintwork, while multi-stage correction addresses heavier swirls and oxidation. Because every manufacturer’s clear coat behaves differently, the right stage is confirmed after inspecting your vehicle.',
      },
      {
        question: 'Should paint correction be done before ceramic coating or PPF?',
        answer:
          'Yes. Ceramic coatings and clear PPF lock in the appearance of the paint underneath them, so refining swirls and surface haze beforehand ensures the cleanest possible final reflection.',
      },
    ],
    whatsappPrefill:
      'Hello Royal Detail 100, I would like to enquire about Automotive Detailing & Paint Correction for my vehicle.',
  },
  {
    id: 'paint-protection-film',
    number: '02',
    slug: 'paint-protection-film',
    path: '/services/paint-protection-film',
    name: 'Paint Protection Film (PPF)',
    shortName: 'Paint Protection Film (PPF)',
    categoryLabel: 'Impact Protection',
    metaTitle: 'Paint Protection Film (PPF) Cape Town | Royal Detail 100',
    metaDescription:
      'Clear and satin paint protection film (PPF) installation in Cape Town. Help shield your vehicle from stone chips, road rash, and light abrasions at Royal Detail 100.',
    heroSummary:
      'A transparent, impact-absorbing urethane barrier engineered to defend high-strike panels and full bodywork against stone chips, road debris, and daily wear.',
    cardSummary:
      'Optically clear or satin urethane film installed over high-impact zones or full bodywork to defend against stone chips and road rash.',
    image: '/src/assets/images/service_ppf_installation_1796837356964.jpg',
    imageAlt:
      'Illustrative studio photograph of a technician carefully applying clear paint protection film onto a sculpted silver coupe front fender',
    imageCaption: 'Illustrative studio reference — precision alignment of clear paint protection film.',
    whatItIs: [
      'Paint Protection Film (PPF) is a thick, flexible thermoplastic polyurethane film applied directly over painted panels. Unlike liquid coatings that bond at a microscopic level, PPF creates a physical sacrificial layer between your original factory paint and airborne gravel, road grit, bug splatter, and minor scuffs.',
      'Modern automotive PPF is available in high-gloss optically clear finishes that preserve factory colour depth, as well as stealth satin finishes that transform gloss paint into a uniform matte-satin sheen while adding physical impact defence.',
      'Coverage can be tailored around how you drive — from high-impact front-end packages (front bumper, bonnet, fenders, headlights, mirror caps) to full-body installations.',
    ],
    whoItBenefits: [
      {
        heading: 'Brand-new vehicle owners',
        detail:
          'Applying PPF early preserves factory paint before highway stone chips accumulate along the bumper, bonnet leading edge, and side skirts.',
      },
      {
        heading: 'Regular highway and coastal commuters',
        detail:
          'Vehicles regularly travelling fast Western Cape arterial routes and mountain passes face constant gravel kick-up and sand abrasion.',
      },
      {
        heading: 'Sports, performance, and luxury vehicles',
        detail:
          'Low-slung front splitters, wide rear arches, and expensive factory paint finishes benefit significantly from sacrificial physical protection.',
      },
    ],
    processSteps: [
      {
        stepNumber: '01',
        title: 'Surface Preparation & Paint Inspection',
        description:
          'The vehicle undergoes deep decontamination and any required paint refinement so no grit or swirl haze is trapped beneath the film.',
      },
      {
        stepNumber: '02',
        title: 'Coverage Planning & Edge Strategy',
        description:
          'Panel coverage, badge handling, and wrapped-edge opportunities are planned before cutting or laying film to keep seams discreet and tidy.',
      },
      {
        stepNumber: '03',
        title: 'Controlled Clean-Environment Application',
        description:
          'Film is positioned with dedicated slip solutions and squeegeed systematically to evacuate moisture and align tightly across complex contours.',
      },
      {
        stepNumber: '04',
        title: 'Edge Setting & Settling Inspection',
        description:
          'Wrapped edges and recessed curves are checked after initial settling to confirm clean adhesion without lifting or silvering.',
      },
    ],
    maintenanceConsiderations: [
      'Allow newly installed film to settle fully before the first wash; follow the studio’s handover timing guidance.',
      'When using a pressure washer, keep the nozzle at a safe distance and never aim a high-pressure jet directly at film edges or seams.',
      'Remove bird droppings, bug residue, and tree sap promptly with gentle pH-neutral soap to keep the topcoat clean and clear.',
      'Ask during consultation about specific film options, finish choices (gloss vs. satin), and manufacturer care recommendations.',
    ],
    quoteChecklist: [
      'Vehicle make, model, year, and trim level (e.g., standard vs. sport bumper)',
      'Desired coverage level: partial front, full front, high-impact zones, or full vehicle',
      'Finish preference: optically clear gloss or stealth satin',
      'Whether the vehicle is brand new or has existing stone chips to inspect first',
    ],
    faqs: [
      {
        question: 'What is the difference between PPF and ceramic coating?',
        answer:
          'PPF is a physical polyurethane film designed primarily to absorb stone chips, gravel rash, and light scuffs. Ceramic coating is a thin chemical protective layer focused on UV resistance, chemical stain resistance, gloss enhancement, and easier washing. Many owners install PPF on high-impact panels and apply ceramic coating over the remaining paintwork or over the film itself.',
      },
      {
        question: 'Can PPF be installed over existing stone chips?',
        answer:
          'PPF can be laid over minor touch-ups, though existing chips may remain faintly visible beneath clear film because the film conforms tightly to the surface. Inspecting the panels beforehand clarifies realistic expectations.',
      },
      {
        question: 'Can PPF be removed later?',
        answer:
          'Quality automotive PPF is designed to be removable by a trained installer using controlled heat and safe techniques without harming sound factory paintwork. Repainted panels always require careful prior assessment.',
      },
    ],
    whatsappPrefill:
      'Hello Royal Detail 100, I would like to request a quote for Paint Protection Film (PPF) for my vehicle.',
  },
  {
    id: 'vinyl-wraps',
    number: '03',
    slug: 'vinyl-wraps',
    path: '/services/vinyl-wraps',
    name: 'Automotive Vinyl Wraps & Colour Changes',
    shortName: 'Vinyl Wraps & Colour Changes',
    categoryLabel: 'Bespoke Transformation',
    metaTitle: 'Automotive Vinyl Wraps & Colour Changes Cape Town | Royal Detail 100',
    metaDescription:
      'Full colour-change vinyl wraps, de-chroming, and satin or matte finishes in Cape Town. Reversible automotive styling tailored to your vehicle at Royal Detail 100.',
    heroSummary:
      'Reversible colour changes, satin and matte restyling, roof wraps, and trim de-chroming executed with clean panel disassembly and tucked edges.',
    cardSummary:
      'Full colour changes, satin or matte finishes, roof wraps, and trim blackouts tailored for a clean, factory-inspired presentation.',
    image: '/src/assets/images/service_vinyl_wrap_1796837353691.jpg',
    imageAlt:
      'Illustrative studio photograph of a luxury performance coupe finished in a satin champagne-bronze and stealth matte charcoal vinyl wrap',
    imageCaption: 'Illustrative studio reference — bespoke satin colour-change vinyl finish.',
    whatItIs: [
      'Automotive vinyl wrapping applies conformable cast colour-change film over your vehicle’s exterior panels to transform its appearance without permanently repainting the factory finish. Available finishes span deep gloss, satin, matte, metallic, and textured accents.',
      'In addition to full-vehicle colour changes, targeted styling upgrades such as gloss-black roof wraps, mirror caps, and window-trim de-chroming create cohesive visual refinements while keeping the original trim intact underneath.',
      'Attention to preparation, safe trim handling, tension management, and post-heating determines how cleanly a wrap sits in recessed curves and along panel gaps.',
    ],
    whoItBenefits: [
      {
        heading: 'Drivers wanting a distinctive colour without permanent respraying',
        detail:
          'Achieve satin, matte, or bespoke factory-rare tones while preserving the underlying original paintwork for future resale.',
      },
      {
        heading: 'Owners updating brightwork with de-chrome accents',
        detail:
          'Modernise chrome window surrounds, grille trims, roof rails, or badges with satin or gloss-black detailing.',
      },
      {
        heading: 'Leased or fleet vehicles needing reversible aesthetics',
        detail:
          'Because quality cast vinyl is designed to be removable when maintained properly, styling changes do not permanently alter OEM paint.',
      },
    ],
    processSteps: [
      {
        stepNumber: '01',
        title: 'Colour & Finish Consultation',
        description:
          'Review swatch finishes (gloss, satin, matte, metallic) under studio and natural lighting and confirm coverage scope, including door shuts if desired.',
      },
      {
        stepNumber: '02',
        title: 'Thorough Wash & Surface Degreasing',
        description:
          'Every panel edge, recess, and trim channel is cleaned and degreased so adhesive bonds cleanly without edge contamination.',
      },
      {
        stepNumber: '03',
        title: 'Selective Trim Removal & Precision Wrapping',
        description:
          'Where appropriate, handles, badges, and lighting trim are carefully removed so vinyl can be tucked neatly around panel edges with controlled stretch.',
      },
      {
        stepNumber: '04',
        title: 'Post-Heating & Final Quality Inspection',
        description:
          'Stretched recesses and edges are post-heated to manufacturer temperature specifications to prevent film memory lift, followed by reassembly and final inspection.',
      },
    ],
    maintenanceConsiderations: [
      'Hand-wash wrapped vehicles with gentle pH-neutral soap; avoid automatic brush car washes that can abrade satin/matte finishes or lift edges.',
      'Matte and satin vinyl finishes should never be waxed or polished with gloss-enhancing products, as these create uneven shiny patches.',
      'South Africa’s strong UV exposure affects horizontal panels (bonnet, roof, boot) faster than vertical panels; covered parking and prompt cleaning of bird droppings help prolong film appearance.',
      'Note: In South Africa, a full exterior colour change may require updating the vehicle colour on your licensing records — check current NaTIS / local licensing requirements when changing vehicle colour.',
    ],
    quoteChecklist: [
      'Vehicle make, model, year, and current factory colour',
      'Scope: full colour change, roof wrap, de-chrome package, or accent panels',
      'Preferred finish family (gloss, satin, matte, metallic) and reference colour ideas',
      'Condition of existing paintwork (peeling clear coat or rust must be addressed before wrapping)',
    ],
    faqs: [
      {
        question: 'Does a vinyl wrap protect against stone chips like PPF?',
        answer:
          'Standard colour-change vinyl is noticeably thinner than Paint Protection Film. While it guards against light swirl marks and minor surface scuffs, it does not offer the heavy stone-chip impact resistance of dedicated urethane PPF.',
      },
      {
        question: 'Can you wrap over peeling paint or damaged bodywork?',
        answer:
          'Vinyl conforms tightly to whatever lies underneath it, meaning dents, flaking clear coat, or deep scratches will telegraph through the film and may pull loose during installation or removal. Sound, clean paintwork is always recommended.',
      },
      {
        question: 'Are door shuts included in a full colour change?',
        answer:
          'Standard exterior colour changes typically cover outer visible bodywork with cleanly wrapped edges. Door jambs and inner shuts involve substantially more labour and can be discussed and quoted separately if you want a full colour transition when doors are open.',
      },
    ],
    whatsappPrefill:
      'Hello Royal Detail 100, I would like to enquire about an Automotive Vinyl Wrap / Colour Change for my vehicle.',
  },
  {
    id: 'ceramic-coating',
    number: '04',
    slug: 'ceramic-coating',
    path: '/services/ceramic-coating',
    name: 'Ceramic Coating',
    shortName: 'Ceramic Coating',
    categoryLabel: 'Chemical & UV Protection',
    metaTitle: 'Ceramic Coating Cape Town | Royal Detail 100',
    metaDescription:
      'Professional automotive ceramic coating in Cape Town for deep gloss, UV and chemical resistance, and easier washing. Enquire with Royal Detail 100.',
    heroSummary:
      'A durable liquid polymer coating that bonds to properly prepared clear coat, enhancing gloss depth while resisting UV fade, road grime, and coastal contaminants.',
    cardSummary:
      'Semi-permanent hydrophobic surface protection for prepared paintwork, wheels, glass, and trim to simplify maintenance and preserve gloss.',
    image: '/src/assets/images/service_ceramic_coating_1796837355126.jpg',
    imageAlt:
      'Illustrative macro studio photograph showing crisp hydrophobic water beads on jet-black ceramic coated automotive paintwork',
    imageCaption: 'Illustrative studio reference — hydrophobic water behaviour on ceramic-coated paintwork.',
    whatItIs: [
      'Ceramic coating is a liquid silica-based protective formula that chemically bonds to your vehicle’s clear coat as it cures, forming a slick, hydrophobic surface layer far more resilient than traditional carnauba waxes or short-lived polymer sealants.',
      'Because a coating locks in the visual finish underneath it, true ceramic protection is inseparable from preparation: thorough decontamination and appropriate machine polishing ensure the coating bonds uniformly to crisp, swirl-free paint.',
      'Beyond paintwork, dedicated ceramic formulations can also be discussed for alloy wheels, brake calipers, exterior glass, and unpainted trim depending on your vehicle’s usage.',
    ],
    whoItBenefits: [
      {
        heading: 'Cape Town coastal and outdoor-parked vehicles',
        detail:
          'Strong Western Cape UV radiation, salt-laden sea air, and bird droppings degrade unprotected clear coat quickly; ceramic coating adds valuable chemical and UV resistance.',
      },
      {
        heading: 'Owners who want simpler, faster routine washes',
        detail:
          'Hydrophobic surface tension helps water and road dirt release more readily during safe hand washing, reducing effort and keeping paint cleaner for longer.',
      },
      {
        heading: 'Vehicles that have just completed paint correction or PPF',
        detail:
          'Sealing freshly refined paintwork preserves clarity, while coating compatible PPF surfaces enhances slickness and stain resistance.',
      },
    ],
    processSteps: [
      {
        stepNumber: '01',
        title: 'Decontamination Wash & Prep',
        description:
          'Full multi-stage wash, iron fallout removal, tar removal, and clay treatment strip away embedded contaminants that would interfere with chemical bonding.',
      },
      {
        stepNumber: '02',
        title: 'Paint Refinement / Correction',
        description:
          'Machine polishing removes light haze and swirls (as agreed during inspection) to maximise optical gloss before coating application.',
      },
      {
        stepNumber: '03',
        title: 'Solvent Panel Wipe',
        description:
          'Every panel is wiped with a dedicated panel-prep solution to leave bare, oil-free clear coat ready for bonding.',
      },
      {
        stepNumber: '04',
        title: 'Controlled Coating Application & Levelling',
        description:
          'Applied section by section in a clean, dust-controlled bay and carefully levelled under inspection lights to prevent high spots or streaking.',
      },
      {
        stepNumber: '05',
        title: 'Initial Cure & Handover Guidance',
        description:
          'The vehicle cures indoors away from moisture before collection, accompanied by straightforward wash-care instructions.',
      },
    ],
    maintenanceConsiderations: [
      'Ceramic coating is NOT scratch-proof or stone-chip-proof. Poor wash habits will still introduce swirls, and stone chips require physical Paint Protection Film (PPF).',
      'Avoid washing the vehicle or exposing it to harsh detergents during the initial curing window advised at handover.',
      'Wash regularly with a pH-neutral, wax-free shampoo; avoid automatic brush washes and harsh caustic truck-wash chemicals.',
      'Periodic decontamination washes help clear mineral deposits and traffic film so hydrophobic water-beading performance stays crisp.',
    ],
    quoteChecklist: [
      'Vehicle make, model, year, and body size (hatchback, sedan, SUV, double-cab, coupe)',
      'Current paint condition and approximate mileage',
      'Whether you also want wheels, glass, or trim protection discussed',
      'Typical parking environment (garaged vs. outdoor / coastal exposure)',
    ],
    faqs: [
      {
        question: 'Does ceramic coating prevent stone chips and scratches?',
        answer:
          'No — and any studio claiming ceramic coating makes paint scratch-proof or rock-chip-proof is overstating what liquid coatings do. Ceramic coating adds chemical resistance, UV protection, gloss, and easier cleaning. For physical stone-chip protection, Paint Protection Film (PPF) is the right solution.',
      },
      {
        question: 'Can ceramic coating be applied to a brand-new car?',
        answer:
          'Yes, new vehicles are ideal candidates. Even new cars still require decontamination and at least a light inspection polish to clear transport residue and dealership wash marks before the coating bonds.',
      },
      {
        question: 'How long does a ceramic coating last?',
        answer:
          'Real-world longevity depends on the specific coating system selected, how the vehicle is washed, Cape Town coastal/UV exposure, and ongoing maintenance. Product options and realistic care expectations are discussed transparently during consultation rather than making blanket promises.',
      },
    ],
    whatsappPrefill:
      'Hello Royal Detail 100, I would like to enquire about Ceramic Coating for my vehicle.',
  },
];

export function getServiceBySlug(slug: string): ServiceDefinition | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
