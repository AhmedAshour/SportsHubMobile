import { create } from 'zustand';
import { Event, Participant, EventStatus } from '../types';
import { eventsApi, participantsApi } from '../api/supabase';
import { isPast, isToday, parseISO } from 'date-fns';

interface EventsState {
  events: Event[];
  currentEvent: Event | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchEvents: () => Promise<void>;
  fetchEventById: (id: string) => Promise<void>;
  createEvent: (eventData: any) => Promise<Event>;
  updateEvent: (id: string, updates: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  joinEvent: (eventId: string, name: string) => Promise<void>;
  leaveEvent: (participantId: string) => Promise<void>;
  togglePaymentStatus: (participantId: string, isPaid: boolean) => Promise<void>;
  
  // NEW: Settlement actions
  completeMatch: (eventId: string, attendedIds: string[], finalCost: number) => Promise<void>;
  markPaymentReceived: (participantId: string) => Promise<void>;
  
  // Helpers
  getEventStatus: (event: Event) => EventStatus;
  calculateSettlement: (event: Event, attendedIds: string[]) => { costPerPerson: number; total: number };
}

export const useEventsStore = create<EventsState>((set, get) => ({
  events: [],
  currentEvent: null,
  isLoading: false,
  error: null,

  fetchEvents: async () => {
    set({ isLoading: true, error: null });
    try {
      const events = await eventsApi.getEvents();
      set({ events, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch events', isLoading: false });
    }
  },

  fetchEventById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const event = await eventsApi.getEventById(id);
      set({ currentEvent: event, isLoading: false });
    } catch (error) {
      set({ error: 'Failed to fetch event', isLoading: false });
    }
  },

  createEvent: async (eventData) => {
    const event = await eventsApi.createEvent(eventData);
    set((state) => ({ events: [...state.events, event] }));
    return event;
  },

  updateEvent: async (id, updates) => {
    await eventsApi.updateEvent(id, updates);
    await get().fetchEvents();
  },

  deleteEvent: async (id) => {
    await eventsApi.deleteEvent(id);
    set((state) => ({ 
      events: state.events.filter(e => e.id !== id),
      currentEvent: state.currentEvent?.id === id ? null : state.currentEvent
    }));
  },

  joinEvent: async (eventId, name) => {
    await participantsApi.addParticipant(eventId, name);
    await get().fetchEventById(eventId);
  },

  leaveEvent: async (participantId) => {
    await participantsApi.removeParticipant(participantId);
    const { currentEvent } = get();
    if (currentEvent) {
      await get().fetchEventById(currentEvent.id);
    }
  },

  togglePaymentStatus: async (participantId, isPaid) => {
    await participantsApi.updateParticipant(participantId, { isPaid });
    const { currentEvent } = get();
    if (currentEvent) {
      await get().fetchEventById(currentEvent.id);
    }
  },

  // NEW: Complete match with settlement
  completeMatch: async (eventId, attendedIds, finalCost) => {
    await eventsApi.completeMatch(eventId, finalCost, attendedIds);
    await get().fetchEventById(eventId);
  },

  // NEW: Mark individual payment received
  markPaymentReceived: async (participantId) => {
    await participantsApi.markPaymentReceived(participantId);
    const { currentEvent } = get();
    if (currentEvent) {
      await get().fetchEventById(currentEvent.id);
    }
  },

  getEventStatus: (event) => {
    const eventDate = parseISO(event.date);
    const now = new Date();
    
    if (isPast(eventDate) && !isToday(eventDate)) return 'past';
    if (isToday(eventDate)) return 'ongoing';
    
    const spotsLeft = event.participantLimit - event.participants.length;
    if (spotsLeft === 0) return 'full';
    if (spotsLeft <= 2) return 'almost-full';
    
    return 'upcoming';
  },

  // NEW: Calculate settlement after match
  calculateSettlement: (event, attendedIds) => {
    const attendedCount = attendedIds.length;
    if (attendedCount === 0) return { costPerPerson: 0, total: 0 };
    
    const costPerPerson = event.totalCost / attendedCount;
    return {
      costPerPerson: Math.round(costPerPerson * 100) / 100,
      total: event.totalCost,
    };
  },
}));