export type OwnerListingStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Active'
  | 'Rejected'
  | 'Suspended'
  | 'Sold';

export type DealerPipelineStage =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Site Visit'
  | 'Negotiation'
  | 'Converted'
  | 'Lost';

export interface BuyerEnquiryRecord {
  id: string;
  plotSlug: string;
  plotTitle: string;
  location: string;
  sellerName: string;
  sellerRole: string;
  sentAt: string;
  status: 'Pending' | 'Contacted' | 'Site Visit Scheduled' | 'Closed';
}

export interface SiteVisitRecord {
  id: string;
  propertyTitle: string;
  location: string;
  buyerOrVisitor: string;
  date: string;
  slot: string;
  status: 'Scheduled' | 'Completed' | 'Pending';
}

export interface OwnerListingRecord {
  id: string;
  slug: string;
  title: string;
  locality: string;
  category: 'Residential' | 'Commercial' | 'Agricultural';
  areaSqYd: number;
  priceInr: number;
  status: OwnerListingStatus;
  views: number;
  enquiries: number;
  latchAllowed: boolean;
}

export interface LatchRequestRecord {
  id: string;
  listingId: string;
  listingTitle: string;
  dealerName: string;
  agencyName: string;
  commissionNote: string;
  status: 'Pending' | 'Approved' | 'Revoked';
}

export interface DealerLeadRecord {
  id: string;
  buyerName: string;
  maskedContact: string;
  requirement: string;
  locality: string;
  budget: string;
  stage: DealerPipelineStage;
  assignedTo: string;
  creditsUsed: number;
  createdAt: string;
}

export interface LatchedListingCopy {
  id: string;
  sourceOwner: string;
  sourceTitle: string;
  customDealerTitle: string;
  locality: string;
  areaSqYd: number;
  sourcePriceInr: number;
  dealerAskingInr: number;
  sourceUpdatedNote: string;
  status: 'Active' | 'Source Updated';
}

export const INITIAL_BUYER_ENQUIRIES: BuyerEnquiryRecord[] = [
  {
    id: 'enq-b-1',
    plotSlug: 'east-facing-200-sq-yd-plot-in-aravalli-greens-enclave-1',
    plotTitle: 'East Facing 200 Sq. Yd. Plot in Aravalli Greens Enclave',
    location: 'Jagatpura, Jaipur',
    sellerName: 'Rajesh Sharma',
    sellerRole: 'Builder',
    sentAt: '2026-11-30',
    status: 'Site Visit Scheduled',
  },
  {
    id: 'enq-b-2',
    plotSlug: 'north-east-corner-residential-plot-near-akshay-patra-2',
    plotTitle: 'North-East Corner Residential Plot near Akshay Patra',
    location: 'Jagatpura, Jaipur',
    sellerName: 'Vikram Rathore',
    sellerRole: 'Owner',
    sentAt: '2026-11-28',
    status: 'Contacted',
  },
  {
    id: 'enq-b-3',
    plotSlug: 'prime-266-sq-yd-east-facing-plot-in-vaishali-nagar-16',
    plotTitle: 'Prime 266 Sq. Yd. East Facing Plot in Vaishali Nagar',
    location: 'Vaishali Nagar, Jaipur',
    sellerName: 'Mahendra Singh',
    sellerRole: 'Owner',
    sentAt: '2026-11-25',
    status: 'Pending',
  },
];

export const INITIAL_SITE_VISITS: SiteVisitRecord[] = [
  {
    id: 'sv-1',
    propertyTitle: 'East Facing 200 Sq. Yd. Plot in Aravalli Greens Enclave',
    location: 'Jagatpura, Jaipur',
    buyerOrVisitor: 'Aarav Sharma (Demo Buyer)',
    date: '2026-12-05',
    slot: '11:00 AM',
    status: 'Scheduled',
  },
  {
    id: 'sv-2',
    propertyTitle: 'North-East Corner Residential Plot near Akshay Patra',
    location: 'Jagatpura, Jaipur',
    buyerOrVisitor: 'Neha Verma (Consent Granted)',
    date: '2026-12-06',
    slot: '04:30 PM',
    status: 'Pending',
  },
];

export const INITIAL_OWNER_LISTINGS: OwnerListingRecord[] = [
  {
    id: 'own-1',
    slug: 'north-east-corner-residential-plot-near-akshay-patra-2',
    title: 'North-East Corner Residential Plot near Akshay Patra',
    locality: 'Jagatpura',
    category: 'Residential',
    areaSqYd: 250,
    priceInr: 11500000,
    status: 'Active',
    views: 412,
    enquiries: 9,
    latchAllowed: true,
  },
  {
    id: 'own-2',
    slug: '200-sq-yd-freehold-residential-plot-in-kamla-nehru-nagar-8',
    title: '200 Sq. Yd. Freehold Residential Plot in Kamla Nehru Nagar',
    locality: 'Ajmer Road',
    category: 'Residential',
    areaSqYd: 200,
    priceInr: 8200000,
    status: 'Pending Review',
    views: 96,
    enquiries: 2,
    latchAllowed: false,
  },
  {
    id: 'own-3',
    slug: '166-sq-yd-east-facing-plot-near-panchyawala-sirsi-road-29',
    title: '166 Sq. Yd. East Facing Plot Near Panchyawala, Sirsi Road',
    locality: 'Sirsi Road',
    category: 'Residential',
    areaSqYd: 166,
    priceInr: 7138000,
    status: 'Draft',
    views: 0,
    enquiries: 0,
    latchAllowed: true,
  },
];

export const INITIAL_LATCH_REQUESTS: LatchRequestRecord[] = [
  {
    id: 'latch-req-1',
    listingId: 'own-1',
    listingTitle: 'North-East Corner Residential Plot near Akshay Patra',
    dealerName: 'Amit Khandelwal',
    agencyName: 'PinkCity Land Advisory (Demo)',
    commissionNote: 'Standard 1% co-broking split (Demo)',
    status: 'Approved',
  },
  {
    id: 'latch-req-2',
    listingId: 'own-1',
    listingTitle: 'North-East Corner Residential Plot near Akshay Patra',
    dealerName: 'Karanveer Singh',
    agencyName: 'West Jaipur Realty (Demo)',
    commissionNote: 'Buyer ready in Jagatpura corridor (Demo)',
    status: 'Pending',
  },
];

export const INITIAL_DEALER_LATCHES: LatchedListingCopy[] = [
  {
    id: 'dl-latch-1',
    sourceOwner: 'Vikram Rathore',
    sourceTitle: 'North-East Corner Residential Plot near Akshay Patra',
    customDealerTitle: 'Prime 250 Sq. Yd. Corner Plot Near Akshay Patra Temple, Jagatpura',
    locality: 'Jagatpura',
    areaSqYd: 250,
    sourcePriceInr: 11500000,
    dealerAskingInr: 11500000,
    sourceUpdatedNote: 'Source synced · No changes',
    status: 'Active',
  },
  {
    id: 'dl-latch-2',
    sourceOwner: 'Sunita Pareek',
    sourceTitle: '180 Sq. Yd. Park-Facing Plot in Vaishali Nagar Sector 4',
    customDealerTitle: '180 Sq. Yd. Park-Facing Residential Plot, Vaishali Nagar',
    locality: 'Vaishali Nagar',
    areaSqYd: 180,
    sourcePriceInr: 12870000,
    dealerAskingInr: 12950000,
    sourceUpdatedNote: 'Owner updated price ₹1.28 Cr on 2026-11-29',
    status: 'Source Updated',
  },
];

export const INITIAL_DEALER_LEADS: DealerLeadRecord[] = [
  {
    id: 'lead-d-1',
    buyerName: 'Rohan Malhotra (Demo)',
    maskedContact: '+91 98XXXXXX12 (Consent Granted)',
    requirement: '200–250 Sq. Yd. Residential Plot',
    locality: 'Jagatpura',
    budget: '₹80 Lakh – ₹1.2 Cr',
    stage: 'Interested',
    assignedTo: 'Amit Khandelwal',
    creditsUsed: 1,
    createdAt: '2026-12-01',
  },
  {
    id: 'lead-d-2',
    buyerName: 'Priya Saini (Demo)',
    maskedContact: '+91 97XXXXXX44 (Consent Granted)',
    requirement: '300 Sq. Yd. Commercial Plot',
    locality: 'Tonk Road',
    budget: '₹1.5 Cr – ₹2.2 Cr',
    stage: 'Site Visit',
    assignedTo: 'Rahul Verma',
    creditsUsed: 1,
    createdAt: '2026-11-29',
  },
  {
    id: 'lead-d-3',
    buyerName: 'Siddharth Jain (Demo)',
    maskedContact: '+91 94XXXXXX89 (Consent Pending)',
    requirement: '150 Sq. Yd. Township Plot',
    locality: 'Ajmer Road',
    budget: '₹40 Lakh – ₹55 Lakh',
    stage: 'New',
    assignedTo: 'Unassigned',
    creditsUsed: 0,
    createdAt: '2026-12-02',
  },
];

export const DEALER_TEAM_MEMBERS = [
  { id: 'tm-1', name: 'Amit Khandelwal', role: 'Principal Dealer', activeLeads: 8, closed: 3 },
  { id: 'tm-2', name: 'Rahul Verma', role: 'Senior Advisor', activeLeads: 5, closed: 2 },
  { id: 'tm-3', name: 'Pooja Rathore', role: 'Site Visit Coordinator', activeLeads: 4, closed: 1 },
] as const;

export const INITIAL_ADMIN_AUDIT_LOGS = [
  {
    id: 'aud-1',
    actor: 'Platform Operations Admin',
    action: 'Approved township project listing Aravalli Greens Enclave (Demo)',
    target: 'proj-aravalli-greens',
    timestamp: '2026-12-02 14:20 IST',
  },
  {
    id: 'aud-2',
    actor: 'Platform Operations Admin',
    action: 'Flagged synthetic RERA review on Emerald Gateway Plots (Demo)',
    target: 'proj-emerald-gateway',
    timestamp: '2026-12-01 18:05 IST',
  },
  {
    id: 'aud-3',
    actor: 'System Moderation Queue',
    action: 'Created demo subscription audit snapshot',
    target: 'sub-ledger',
    timestamp: '2026-11-30 11:10 IST',
  },
] as const;
