import { ApiClientError, apiFetch } from "./api";

export type TrainSearchResult = {
  id: string;
  name: string;
  number?: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  fare: number;
  currency?: string;
  seatCapacity?: number;
  remainingSeats?: number;
};

export type ServiceRunStop = {
  sequence: number;
  stationName: string;
  stationCode: string | null;
  arrivalTime: string | null;
  departureTime: string | null;
  isIntermediate: boolean;
};

export type ServiceRun = {
  id: string;
  trainId: string;
  trainNumber: string;
  travelDate: string;
  status: "scheduled" | "cancelled" | "completed";
  route: {
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    timezone: string;
    stops: ServiceRunStop[];
  };
};

export type SeatStatus = "AVAILABLE" | "BOOKED" | "HELD" | "UNAVAILABLE";

export type SeatAvailability = {
  seatId: string;
  seatNumber: number | null;
  coachId: string;
  coachCode: string;
  available: boolean;
  isAvailable?: boolean;
  status?: SeatStatus | string;
};

export type CoachLayout = {
  columns?: number;
  aisleAfter?: number;
  rows?: number;
};

export type CoachAvailability = {
  coachId: string;
  coachCode: string;
  coachName: string;
  coachClass: string | null;
  totalSeats: number;
  availableSeats: number;
  occupiedSeats: number;
  layout?: CoachLayout | null;
  seats: SeatAvailability[];
};

export type Availability = {
  serviceRunId: string;
  trainId: string;
  fromStation: string;
  toStation: string;
  fromIndex: number;
  toIndex: number;
  segments: number[];
  coachClass: string | null;
  totalSeats: number;
  availableSeats: number;
  occupiedSeats: number;
  coaches: CoachAvailability[];
};

export type CoachClassSummary = {
  name: string;
  availableSeats: number;
  totalSeats: number;
  coachCount: number;
};

export type HoldSeatInput = {
  seatId: string;
  coachId: string;
  coachCode: string;
  seatNumber: number | null;
};

export type HoldSeatsPayload = {
  serviceRunId: string;
  trainId: string;
  fromStation: string;
  toStation: string;
  travelDate?: string;
  coachClass?: string | null;
  passengerCount: number;
  seatIds: string[];
  seats: HoldSeatInput[];
};

export type HoldResult = {
  id?: string;
  holdId?: string;
  bookingId?: string;
  reference?: string;
  status?: string;
  expiresAt?: string | null;
  seats?: Array<Record<string, unknown>>;
  [key: string]: unknown;
};

export type BookingSeat = {
  seatId: string;
  coachId: string;
  coachCode: string;
  seatNumber: number | null;
};

export type BookingStatus = "pending" | "confirmed" | "refund_notice" | "expired";

export type RefundNotice = {
  code: string;
  message: string;
};

export type Booking = {
  id: string;
  reference: string;
  passengerId: string;
  trainId: string;
  serviceRunId: string | null;
  providerTransactionId?: string | null;
  travelDate: string | null;
  fromStation: string | null;
  toStation: string | null;
  fromIndex: number | null;
  toIndex: number | null;
  segments: number[];
  coachClass: string | null;
  seatCount: number;
  totalAmount: number;
  totalAmountMinor: number;
  currency: string;
  status: BookingStatus;
  passengerNames: string[];
  seats: BookingSeat[];
  trainName: string | null;
  trainNumber: string | null;
  departureTime: string | null;
  arrivalTime: string | null;
  holdExpiresAt: string | null;
  holdExpired: boolean;
  totalPaid?: number | null;
  totalPaidMinor?: number | null;
  paymentSucceededAt?: string | null;
  refundNotice?: RefundNotice | null;
  confirmedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

function queryString(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

export async function searchTrains(params: {
  from?: string;
  to?: string;
  date?: string;
}): Promise<TrainSearchResult[]> {
  const path = `/catalog/trains${queryString({ from: params.from, to: params.to })}`;
  return apiFetch<TrainSearchResult[]>(path);
}

export async function getTrain(trainId: string): Promise<TrainSearchResult> {
  return apiFetch<TrainSearchResult>(`/catalog/trains/${encodeURIComponent(trainId)}`);
}

export async function listServiceRuns(params: {
  trainId?: string;
  travelDate?: string;
  status?: string;
}): Promise<ServiceRun[]> {
  const path = `/service-runs${queryString(params)}`;
  return apiFetch<ServiceRun[]>(path);
}

export async function getAvailability(params: {
  serviceRunId: string;
  fromStation: string;
  toStation: string;
  coachClass?: string | null;
}): Promise<Availability> {
  const path = `/availability${queryString({
    serviceRunId: params.serviceRunId,
    fromStation: params.fromStation,
    toStation: params.toStation,
    coachClass: params.coachClass ?? undefined,
  })}`;
  return apiFetch<Availability>(path);
}

const DEFAULT_HOLD_PATHS = ["/bookings/hold", "/seat-holds", "/availability/holds"];

function holdPaths(): string[] {
  const configured = process.env.NEXT_PUBLIC_SEAT_HOLD_PATH;
  return configured ? [configured, ...DEFAULT_HOLD_PATHS] : DEFAULT_HOLD_PATHS;
}

export async function holdSeats(payload: HoldSeatsPayload): Promise<HoldResult> {
  let lastError: unknown = null;

  for (const path of holdPaths()) {
    try {
      return await apiFetch<HoldResult>(path, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (error) {
      lastError = error;
      const canTryNext =
        error instanceof ApiClientError && [404, 405, 501].includes(error.status);
      if (!canTryNext) throw error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Seat hold service is unavailable");
}

export async function getBooking(bookingId: string): Promise<Booking> {
  return apiFetch<Booking>(`/bookings/${encodeURIComponent(bookingId)}`);
}

export async function getMyBookings(): Promise<Booking[]> {
  return apiFetch<Booking[]>("/bookings/mine");
}

export async function confirmBooking(
  bookingId: string,
  passengerNames: string[],
): Promise<Booking> {
  return apiFetch<Booking>(`/bookings/${encodeURIComponent(bookingId)}/confirm`, {
    method: "POST",
    body: JSON.stringify({ passengerNames }),
  });
}

export type PaymentCheckout = {
  provider: "SSLCOMMERZ";
  providerTransactionId: string;
  redirectUrl: string;
  amount: number;
  amountMinor: number;
  currency: string;
};

export type InitiatePaymentResult = {
  bookingId: string;
  checkout: PaymentCheckout;
};

export async function initiatePayment(
  bookingId: string,
  passengerNames: string[],
): Promise<InitiatePaymentResult> {
  return apiFetch<InitiatePaymentResult>("/payments", {
    method: "POST",
    body: JSON.stringify({ bookingId, passengerNames }),
  });
}

export function summarizeCoachClasses(coaches: CoachAvailability[]): CoachClassSummary[] {
  const groups = new Map<string, CoachClassSummary>();

  for (const coach of coaches) {
    const name = coach.coachClass?.trim() || "General";
    const current = groups.get(name) ?? {
      name,
      availableSeats: 0,
      totalSeats: 0,
      coachCount: 0,
    };
    current.availableSeats += coach.availableSeats;
    current.totalSeats += coach.totalSeats;
    current.coachCount += 1;
    groups.set(name, current);
  }

  return [...groups.values()].sort((left, right) => left.name.localeCompare(right.name));
}
