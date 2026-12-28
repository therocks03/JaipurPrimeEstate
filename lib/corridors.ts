export interface CorridorFaq {
  q: string;
  a: string;
}

export interface CorridorConfig {
  slug: string;
  name: string;
  seoTitle: string;
  tagline: string;
  overview: string;
  buyerTips: string[];
  keywords: string[];
  faqs: CorridorFaq[];
}

export const CORRIDORS: CorridorConfig[] = [
  {
    slug: 'tonk-road',
    name: 'Tonk Road',
    seoTitle: 'JDA & RERA Approved Plots on Tonk Road, Jaipur',
    tagline: 'Major residential and township belt across south Jaipur.',
    overview:
      'Tonk Road connects established Jaipur neighbourhoods with growing plotted townships toward Sitapura, Shivdaspura, and southern highway corridors. Focus on road width, JDA patta status, and clear site demarcation before finalizing any plot.',
    buyerTips: [
      'Confirm approach road width and township internal road dimensions on the approved layout plan.',
      'Verify JDA approval papers, individual patta readiness, and RERA registration status where applicable.',
      'Inspect drainage, streetlighting, and utility provision directly during a daytime site visit.',
    ],
    keywords: ['tonk road', 'tonk', 'sitapura', 'shivdaspura', 'chaksu'],
    faqs: [
      {
        q: 'What approvals should I check before buying a plot on Tonk Road?',
        a: 'Ask to inspect the approved layout map, JDA conversion/patta documentation, title chain, and official RERA Rajasthan registration number where project size requires registration.',
      },
      {
        q: 'Can I arrange a guided site visit across Tonk Road townships?',
        a: 'Yes. Submit the enquiry form or message Mr. Kedar Kholiya on WhatsApp (+91 7054133390) with your budget and preferred plot size to schedule a visit.',
      },
    ],
  },
  {
    slug: 'ajmer-road',
    name: 'Ajmer Road',
    seoTitle: 'JDA & RERA Approved Plots on Ajmer Road, Jaipur',
    tagline: 'High-demand western expansion corridor for end-use and long-term holding.',
    overview:
      'Ajmer Road hosts a wide mix of plotted colonies, gated townships, and mixed-use expansion zones spanning Bhankrota, Mahindra SEZ surroundings, and Bagru. Compare actual possession timelines and approach roads carefully across nearby schemes.',
    buyerTips: [
      'Distinguish between JDA-approved townships and non-approved society plots before comparing per-sq-yd prices.',
      'Check connectivity to main Ajmer Road service lanes and Ring Road interchanges on Google Maps.',
      'Confirm total registration cost, stamp duty category, and any maintenance deposit in writing.',
    ],
    keywords: ['ajmer road', 'ajmer', 'bhankrota', 'bagru'],
    faqs: [
      {
        q: 'Are bank loans available on Ajmer Road residential plots?',
        a: 'Banks and housing finance companies generally finance JDA-approved residential plots subject to buyer income eligibility, clear title documents, and valuation. Confirm terms directly with your lender.',
      },
      {
        q: 'How do I verify RERA compliance on Ajmer Road projects?',
        a: 'Cross-check the promoter name, registration ID, approved layout, and project status on the official RERA Rajasthan portal.',
      },
    ],
  },
  {
    slug: 'ring-road',
    name: 'Ring Road',
    seoTitle: 'JDA Approved Plots Near Ring Road, Jaipur',
    tagline: 'Strategic orbital belt linking major highways across Jaipur.',
    overview:
      'Plotted developments near the Jaipur Ring Road attract buyers prioritizing cross-city connectivity between Tonk Road, Ajmer Road, and Agra Road. Verify exact setback zones, green belt reservations, and access roads before paying any booking amount.',
    buyerTips: [
      'Confirm the plot lies outside restricted highway buffers, green belts, or high-tension line corridors.',
      'Review the approved JDA master layout map to check entry/exit connectivity to the main Ring Road.',
      'Request written confirmation of possession handover and boundary-wall completion schedules.',
    ],
    keywords: ['ring road', 'beelwa', 'goner', 'goener', 'south ring'],
    faqs: [
      {
        q: 'Why check master-plan land use near Ring Road?',
        a: 'Because orbital corridors evolve quickly, confirming residential land use and road-widening alignment helps avoid future setback or approval surprises.',
      },
      {
        q: 'Can I compare multiple Ring Road options in one visit?',
        a: 'Yes. Share your approximate budget and timeline below and we will shortlist verified options for a combined visit.',
      },
    ],
  },
  {
    slug: 'mahindra-sez',
    name: 'Mahindra SEZ',
    seoTitle: 'JDA & RERA Plots Near Mahindra SEZ, Jaipur',
    tagline: 'Employment-anchored plotted zone off Ajmer Road.',
    overview:
      'Townships surrounding Mahindra World City (SEZ) draw steady interest from working families and patient investors looking for organized residential layouts along western Jaipur. Prioritize gated townships with verifiable documentation and completed approach roads.',
    buyerTips: [
      'Inspect actual on-ground infrastructure such as water supply, electrification, and boundary demarcation.',
      'Verify whether the specific plot falls within a residential zone with ready registry/patta paperwork.',
      'Compare resale liquidity and nearby social infrastructure like schools and daily-needs markets.',
    ],
    keywords: ['mahindra sez', 'mahindra', 'sez', 'kalwara'],
    faqs: [
      {
        q: 'Should I verify 90A/90B conversion papers near Mahindra SEZ?',
        a: 'Yes. Confirming lawful land conversion, layout approval, and clear title chain is essential before entering an agreement to sell.',
      },
      {
        q: 'What plot sizes are commonly sought near Mahindra SEZ?',
        a: 'Demand spans compact residential plots for independent homes as well as larger duplex-sized layouts; check live listings above for current availability.',
      },
    ],
  },
  {
    slug: 'kota-highway',
    name: 'Kota Highway',
    seoTitle: 'Approved Plots Along Kota Highway (NH-52), Jaipur',
    tagline: 'South-bound highway corridor with emerging plotted townships.',
    overview:
      'Townships off Kota Highway (NH-52) serve buyers seeking larger plot sizes or entry-level budgets with direct highway access into southern Jaipur. Always verify highway access permissions, conversion orders, and layout demarcation on site.',
    buyerTips: [
      'Verify site approach from the main NH-52 carriage lane and inspect all-weather internal roads.',
      'Check exact conversion status (90A/90B) and approved township plan before booking.',
      'Keep budget buffers for registration, boundary wall, and future construction utility connections.',
    ],
    keywords: ['kota highway', 'kota', 'nh-52', 'nh 52'],
    faqs: [
      {
        q: 'What documents should I review on a Kota Highway plot?',
        a: 'Check the conversion order, layout approval, title chain, seller authority/KYC, and RERA details wherever registration applies.',
      },
      {
        q: 'Can I book a weekend site visit on Kota Highway?',
        a: 'Yes. Use the enquiry form to request a preferred day and time, or message +91 7054133390 directly.',
      },
    ],
  },
  {
    slug: 'bhilwara-highway',
    name: 'Bhilwara Highway',
    seoTitle: 'Verified Plots Near Bhilwara & Diggi Highway, Jaipur',
    tagline: 'Southern expansion corridor suited to budget-conscious plotted buyers.',
    overview:
      'Corridors linking Jaipur toward Diggi, Phagi, and Bhilwara provide plotted alternatives for long-horizon buyers. Because project maturity varies widely, insist on documented title verification, clear demarcation, and physical site inspection.',
    buyerTips: [
      'Verify whether the colony is formally approved and eligible for clear registry and mutation.',
      'Check surrounding habitation, water-table feedback, and road access during your visit.',
      'Obtain all pricing inclusions (PLC, corner, development charges) clearly in writing.',
    ],
    keywords: ['bhilwara', 'diggi', 'phagi', 'malpura', 'nh-48', 'nh 48'],
    faqs: [
      {
        q: 'How do I avoid boundary disputes on highway-side plots?',
        a: 'Request physical plot demarcation matched against the approved layout drawing and verify plot dimensions before registry.',
      },
      {
        q: 'Do you assist with legal and document walkthroughs?',
        a: 'Yes. Every site visit with Jaipur PrimeEstate covers available approval papers and verification pointers.',
      },
    ],
  },
  {
    slug: 'jagatpura',
    name: 'Jagatpura',
    seoTitle: 'JDA Approved Residential Plots in Jagatpura, Jaipur',
    tagline: 'Established eastern residential hub with strong livability.',
    overview:
      'Jagatpura appeals to families ready to build independent residences close to schools, colleges, and eastern Jaipur connectivity. Focus on plot facing, setback compliance, parking clearance, and clean municipal/JDA utility records.',
    buyerTips: [
      'Inspect front road width, drainage, and surrounding construction density before deciding.',
      'Verify original JDA patta chain and ensure no pending utility dues on resale plots.',
      'Cross-check local building bylaws and setback norms if planning immediate G+1 or duplex construction.',
    ],
    keywords: ['jagatpura', 'mahal road', 'ramnagariya', 'akshay patra'],
    faqs: [
      {
        q: 'Are Jagatpura plots generally ready for immediate construction?',
        a: 'Many approved residential colonies in Jagatpura support immediate house construction, though you should confirm water, electricity, and JDA patta readiness for each specific plot.',
      },
      {
        q: 'How can I check available Jagatpura inventory?',
        a: 'Browse the active listings above or send your preferred plot size and budget through the form for off-market options.',
      },
    ],
  },
  {
    slug: 'pratap-nagar',
    name: 'Pratap Nagar',
    seoTitle: 'Residential Plots in Pratap Nagar & Sanganer, Jaipur',
    tagline: 'Well-connected residential sectors across south-east Jaipur.',
    overview:
      'Pratap Nagar and neighbouring Sanganer pockets attract end-use buyers seeking established roads, daily conveniences, and quick access across south Jaipur. Confirm exact sector approvals, title chain, and possession readiness before committing.',
    buyerTips: [
      'Review original allotment/patta papers and check transfer history for resale plots.',
      'Inspect parking ease, plot dimensions, and nearby civic amenities during morning or evening hours.',
      'Factor stamp duty, registry charges, and any applicable transfer fees into your total budget.',
    ],
    keywords: ['pratap nagar', 'sanganer', 'haldighati', 'kumbha marg'],
    faqs: [
      {
        q: 'What should I verify on a resale plot in Pratap Nagar?',
        a: 'Verify the full chain of registered sale deeds, updated patta/mutation records, encumbrance check, and zero pending society or utility dues.',
      },
      {
        q: 'Can I speak directly with Jaipur PrimeEstate about Pratap Nagar?',
        a: 'Yes. Call or WhatsApp Mr. Kedar Kholiya on +91 7054133390 or submit the form on this page.',
      },
    ],
  },
];

export function getCorridorBySlug(slug: string): CorridorConfig | undefined {
  return CORRIDORS.find((c) => c.slug === slug);
}

export function matchesCorridor(
  property: { location?: string | null; name?: string | null; description?: string | null },
  corridor: CorridorConfig
): boolean {
  const haystack = [property.location, property.name, property.description]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return corridor.keywords.some((kw) => haystack.includes(kw));
}