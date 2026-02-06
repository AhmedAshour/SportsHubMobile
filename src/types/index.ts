export interface DateOption {
  id: string;
  eventId: string;
  date: string;
  timeFrom: string;
  timeTo: string;
  createdAt: string;
}

export interface ParticipantDateSelection {
  id: string;
  participantId: string;
  dateOptionId: string;
  createdAt: string;
}

export interface Participant {
  id: string;
  name: string;
  isPaid: boolean;
  registeredAt: string;
  balance?: number;
  amountToPay?: number;
  selectedDateOptions?: string[];
  attended?: boolean; // NEW: for post-match settlement
}

export interface Event {
  id: string;
  sportType: string;
  date: string;
  timeFrom: string;
  timeTo: string;
  location: string;
  mapLink: string;
  participantLimit: number;
  totalCost: number;
  paypalUsername: string;
  organizer: string;
  comment?: string;
  useMultipleDates?: boolean;
  dateOptions?: DateOption[];
  participants: Participant[];
  createdAt: string;
  isCompleted?: boolean; // NEW: match has ended
  finalCost?: number; // NEW: actual cost after match
}

export interface PlayerBalance {
  id: string;
  player_name: string;
  host_paypal_username: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface BalanceTransaction {
  id: string;
  player_name: string;
  host_paypal_username: string;
  event_id?: string;
  amount: number;
  transaction_type: 'refund' | 'payment_due' | 'payment_made' | 'adjustment';
  description?: string;
  created_at: string;
}

export interface CreateEventData {
  sportType: string;
  date: string;
  timeFrom: string;
  timeTo: string;
  location: string;
  mapLink: string;
  participantLimit: number;
  totalCost: number;
  paypalUsername: string;
  organizer: string;
  comment?: string;
  useMultipleDates?: boolean;
  dateOptions?: Omit<DateOption, 'id' | 'eventId' | 'createdAt'>[];
}

// NEW: Post-match settlement types
export interface SettlementData {
  eventId: string;
  attendedPlayerIds: string[];
  finalCost: number;
  costPerPerson: number;
  paymentStatus: Record<string, boolean>; // playerId -> isPaid
}

export type EventStatus = 'upcoming' | 'ongoing' | 'past' | 'full' | 'almost-full';