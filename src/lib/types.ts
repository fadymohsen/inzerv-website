export type ServiceField = {
  id: string;
  keyName: string;
  labelEn: string;
  labelAr: string;
  fieldType: "text" | "date" | "select" | "number";
  isRequired: boolean;
  showForAnotherPerson: boolean;
  options: { value: string; labelEn: string; labelAr: string; price?: number }[] | null;
  sortOrder: number;
};

export type ServiceDocument = {
  id: string;
  keyName: string;
  labelEn: string;
  labelAr: string;
  isRequired: boolean;
  showForAnotherPerson: boolean;
  allowedTypes: string[] | null;
  maxSizeMb: number | null;
  sortOrder: number;
  /** Frontend-only: hint text shown below the upload label. */
  hintEn?: string;
  hintAr?: string;
  /** Frontend-only: allow picking multiple files for this document slot. */
  allowMultiple?: boolean;
};

export type GeoRule = { code: string; cities: { en: string; ar: string }[] | null }[];

export type GovService = {
  id: string;
  type: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  servicePrice: number;
  authPrice?: number | null;
  translationPrice?: number | null;
  estimatedProcessingTime: string | null;
  sortOrder?: number;
  subtitleEn?: string | null;
  subtitleAr?: string | null;
  iconKey?: string | null;
  accentColor?: string | null;
  /** Policy set in the admin console. Missing on older backends: treat as permissive. */
  allowMyself?: boolean;
  allowOther?: boolean;
  isBlocked?: boolean;
  relationshipRule?: "first" | "both";
  residenceRule?: GeoRule | null;
  deliveryRule?: GeoRule | null;
  paymentNoticeEn?: string | null;
  paymentNoticeAr?: string | null;
  /** Notice under the document upload step, with a confirmation checkbox (edited in the admin console). */
  docNoticeEn?: string | null;
  docNoticeAr?: string | null;
  /** The customer may skip delivery and collect another way (set in the admin console). */
  deliveryOptional?: boolean;
  /** How the document is collected when delivery is skipped; shown before payment. */
  pickupNoteEn?: string | null;
  pickupNoteAr?: string | null;
  /** null/undefined = unlimited copies. 1 = hide copies selector, lock to 1. */
  maxCopies?: number | null;
  /** When false, the translation extra is hidden in the checkout and excluded from the total. */
  allowTranslation?: boolean;
  /** When false, the notarization/authentication extra is hidden in the checkout and excluded from the total. */
  allowDocumentation?: boolean;
  fields: ServiceField[];
  requiredDocuments: ServiceDocument[];
};

export type DeliveryDestination = {
  id: string;
  zone: "inside_egypt" | "outside_egypt";
  country: string;
  countryCode: string;
  deliveryFee: number;
  minDays?: number | null;
  maxDays?: number | null;
  zoneNameEn?: string | null;
  zoneNameAr?: string | null;
  /** Governorates the admin assigned to this zone (Egypt). */
  governorates?: { en: string; ar: string }[] | null;
};

export type ExtrasConfig = {
  authPrice: number;
  translationPrice: number;
  languages: { value: string; label: string }[];
  whatsappNumber?: string;
};

export type Catalog = {
  services: GovService[];
  destinations: DeliveryDestination[];
  extras: ExtrasConfig;
  live: boolean;
};

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
};

/* ── Limousine & Airport Reception ────────────────────────────────────────── */

export type LimousineTripType =
  | "airport_pickup"
  | "airport_dropoff"
  | "within_city"
  | "intercity";

export type LimousineStatus =
  | "awaiting_payment"
  | "request_received"
  | "availability_verification"
  | "booking_confirmed"
  | "driver_assigned"
  | "driver_en_route"
  | "driver_arrived"
  | "trip_in_progress"
  | "completed"
  | "cancellation_requested"
  | "cancelled"
  | "service_unavailable";

export type LimousineCategory = {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string | null;
  descriptionAr: string | null;
  maxPassengers: number;
  maxLargeBags: number;
  maxSmallBags: number;
  imageUrl: string | null;
  useCaseEn?: string | null;
  useCaseAr?: string | null;
  featuresEn?: string[] | null;
  featuresAr?: string[] | null;
  equivalentNoticeEn?: string | null;
  equivalentNoticeAr?: string | null;
  sortOrder?: number;
};

export type LimousineAirport = {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  city?: string | null;
  lat: number;
  lng: number;
  terminals: string[];
  zoneId?: string | null;
};

export type LimousineZone = {
  id: string;
  slug?: string;
  nameEn: string;
  nameAr: string;
  governorate?: string | null;
  centerLat?: number | null;
  centerLng?: number | null;
};

export type LimousineAddon = {
  id: string;
  key: string;
  nameEn: string;
  nameAr: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  pricingMode: "flat" | "per_unit";
  price: number;
};

export type LimousineMeta = {
  airports: LimousineAirport[];
  zones: LimousineZone[];
  addons: LimousineAddon[];
  policyHints?: {
    minLeadTimeHours?: number;
    freeCancellationHoursBefore?: number;
    lateCancellationRefundPct?: number;
    fulfilmentRevealHoursBefore?: number;
    maxPassengersAutoQuote?: number;
    paymentMode?: string;
  };
  illustrativeNoticeEn?: string;
  illustrativeNoticeAr?: string;
};

export type LimousineQuoteRequest = {
  tripType: LimousineTripType;
  tripDate: string; // YYYY-MM-DD
  tripTime: string; // HH:MM
  pickupAddress: string;
  pickupLat?: number;
  pickupLng?: number;
  dropoffAddress: string;
  dropoffLat?: number;
  dropoffLng?: number;
  airportId?: string;
  pickupZoneId?: string;
  dropoffZoneId?: string;
  passengerCount: number;
  largeBagCount: number;
  smallBagCount: number;
  hasChildren?: boolean;
  childrenCount?: number;
  childSeatQty?: number;
  hasSpecialBaggage?: boolean;
  specialBaggageNote?: string;
  meetAndGreetSign?: boolean;
};

export type LimousineQuoteAddonLine = {
  key: string;
  labelEn: string;
  labelAr: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type LimousinePriceBreakdown = {
  requestOnly?: boolean;
  bookingMode?: "hourly" | "one" | "round" | "cityRound";
  rentalHours?: 8 | 12;
  bagSizes?: {small:number;medium:number;large:number};
  backpackAllowance?: number;
  seatBags?: {small:number;medium:number};
  saved?:number;
  estimated?: boolean;
  total?: number;
  from?: { ar:string; en:string };
  to?: { ar:string; en:string };
  car?: {id:string};
  back?: string;
  separateReturn?: boolean;
  outboundFare?: number;
  returnFare?: number;
  returnCar?: string;
  returnParty?: { adults: number; children: number; infants: number };
  returnPassengers?: number;
  returnPickup?: string;
  childSeatsOutbound?: number;
  childSeatsReturn?: number;
  waitingMinutes?: number;
  cityTransferMinutes?: number;
  bookedBy?: string;
  contact?: string;
  forAnother?: boolean;
  airline?: string;
  arrival?: string;
  baseFare: number;
  distanceCharge: number;
  surcharge?: number;
  surchargeLabelEn?: string | null;
  surchargeLabelAr?: string | null;
  addons: LimousineQuoteAddonLine[];
  addonsTotal: number;
  totalAmount: number;
  currency: string;
};

export type LimousineQuoteCategory = LimousineCategory & {
  availableCount?: number;
  price: LimousinePriceBreakdown;
};

export type LimousineQuoteResponse = {
  fromPrice: number | null;
  currency: string;
  estimatedDistanceKm: number | null;
  estimatedDurationMin: number | null;
  requiresManualReview?: boolean;
  blockedWindow?: { start?: string; end?: string } | null;
  eligibleCategories: LimousineQuoteCategory[];
};

export type CreateLimousineBookingInput = LimousineQuoteRequest & {
  categoryId: string;
  airportName?: string;
  terminal?: string;
  nameOnSign?: string;
  flightNumber?: string;
  notes?: string;
  passengerName?: string;
  passengerPhone?: string;
  passengerEmail?: string;
};

export type LimousineVehicleSnapshot = {
  make?: string | null;
  model?: string | null;
  year?: number | null;
  color?: string | null;
  plateNumber?: string | null;
};

export type LimousineStatusHistoryEntry = {
  id: string;
  status: string;
  note: string | null;
  noteAr: string | null;
  createdAt: string;
};

export type LimousineBooking = {
  id: string;
  referenceNumber: string;
  tripType: LimousineTripType;
  status: LimousineStatus | string;
  outboundStatus?: LimousineStatus | string;
  returnTripDate?: string | null;
  returnTripTime?: string | null;
  returnStatus?: LimousineStatus | string | null;
  tripDate: string;
  tripTime: string;
  pickupAddress: string;
  dropoffAddress: string;
  pickupLat?: number | null;
  pickupLng?: number | null;
  dropoffLat?: number | null;
  dropoffLng?: number | null;
  passengerCount: number;
  largeBagCount: number;
  smallBagCount: number;
  hasChildren?: boolean;
  childrenCount?: number;
  childSeatQty?: number;
  hasSpecialBaggage?: boolean;
  specialBaggageNote?: string | null;
  notes?: string | null;
  airportName?: string | null;
  terminal?: string | null;
  meetAndGreetSign?: boolean;
  nameOnSign?: string | null;
  flightNumber?: string | null;
  passengerName?: string | null;
  passengerPhone?: string | null;
  totalAmount: number | string;
  priceSnapshot?: LimousinePriceBreakdown | null;
  category?: {
    id: string;
    slug?: string;
    nameEn: string;
    nameAr: string;
    imageUrl?: string | null;
  } | null;
  fulfilmentVisible?: boolean;
  driverName?: string | null;
  driverPhone?: string | null;
  vehicleSnapshot?: LimousineVehicleSnapshot | null;
  statusHistory?: LimousineStatusHistoryEntry[];
  rated?: boolean;
  rating?: { stars?: number; rating?: number; feedback?: string | null } | null;
  createdAt: string;
  updatedAt?: string;
};
