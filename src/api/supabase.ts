import { createClient } from '@supabase/supabase-js';
import { Event, Participant, CreateEventData, DateOption } from '../types';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Events API
export const eventsApi = {
  async getEvents(): Promise<Event[]> {
    const { data: eventsData, error: eventsError } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    
    if (eventsError) throw eventsError;

    // Fetch participants
    const { data: participantsData, error: participantsError } = await supabase
      .from('participants')
      .select('*');
    
    if (participantsError) throw participantsError;

    // Combine events with participants
    const eventsWithParticipants: Event[] = (eventsData || []).map(event => ({
      ...event,
      sportType: event.sport_type,
      timeFrom: event.time_from,
      timeTo: event.time_to,
      participantLimit: event.participant_limit,
      totalCost: event.total_cost,
      paypalUsername: event.paypal_username || '',
      mapLink: event.map_link || '',
      organizer: event.organizer || '',
      useMultipleDates: event.use_multiple_dates || false,
      createdAt: event.created_at,
      participants: (participantsData || [])
        .filter(p => p.event_id === event.id)
        .map(p => ({
          id: p.id,
          name: p.name,
          isPaid: p.is_paid,
          registeredAt: p.registered_at,
          balance: p.balance || 0,
        })),
    }));

    return eventsWithParticipants;
  },

  async getEventById(id: string): Promise<Event | null> {
    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single();
    
    if (eventError) throw eventError;
    if (!eventData) return null;

    // Fetch participants for this event
    const { data: participantsData, error: participantsError } = await supabase
      .from('participants')
      .select('*')
      .eq('event_id', id);
    
    if (participantsError) throw participantsError;

    const costPerPerson = eventData.participant_limit > 0 ? eventData.total_cost / eventData.participant_limit : 0;

    return {
      ...eventData,
      sportType: eventData.sport_type,
      timeFrom: eventData.time_from,
      timeTo: eventData.time_to,
      participantLimit: eventData.participant_limit,
      totalCost: eventData.total_cost,
      paypalUsername: eventData.paypal_username || '',
      mapLink: eventData.map_link || '',
      organizer: eventData.organizer || '',
      comment: eventData.comment || '',
      useMultipleDates: eventData.use_multiple_dates || false,
      createdAt: eventData.created_at,
      participants: (participantsData || []).map(p => ({
        id: p.id,
        name: p.name,
        isPaid: p.is_paid,
        registeredAt: p.registered_at,
        balance: p.balance || 0,
        amountToPay: Math.max(0, Math.round((costPerPerson - (p.balance || 0)) * 100) / 100),
      })),
    };
  },

  async createEvent(eventData: CreateEventData): Promise<Event> {
    const { data, error } = await supabase
      .from('events')
      .insert({
        sport_type: eventData.sportType,
        date: eventData.date,
        time_from: eventData.timeFrom,
        time_to: eventData.timeTo,
        location: eventData.location,
        map_link: eventData.mapLink || null,
        participant_limit: eventData.participantLimit,
        total_cost: eventData.totalCost,
        paypal_username: eventData.paypalUsername || null,
        organizer: eventData.organizer,
        comment: eventData.comment || null,
        use_multiple_dates: eventData.useMultipleDates || false,
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return {
      ...data,
      sportType: data.sport_type,
      timeFrom: data.time_from,
      timeTo: data.time_to,
      participantLimit: data.participant_limit,
      totalCost: data.total_cost,
      paypalUsername: data.paypal_username || '',
      mapLink: data.map_link || '',
      organizer: data.organizer || '',
      comment: data.comment || '',
      useMultipleDates: data.use_multiple_dates || false,
      createdAt: data.created_at,
      participants: [],
    };
  },

  async updateEvent(id: string, updates: Partial<Event>): Promise<Event> {
    const dbUpdates: any = {};
    if (updates.sportType) dbUpdates.sport_type = updates.sportType;
    if (updates.date) dbUpdates.date = updates.date;
    if (updates.timeFrom) dbUpdates.time_from = updates.timeFrom;
    if (updates.timeTo) dbUpdates.time_to = updates.timeTo;
    if (updates.location) dbUpdates.location = updates.location;
    if (updates.mapLink !== undefined) dbUpdates.map_link = updates.mapLink;
    if (updates.participantLimit) dbUpdates.participant_limit = updates.participantLimit;
    if (updates.totalCost !== undefined) dbUpdates.total_cost = updates.totalCost;
    if (updates.paypalUsername !== undefined) dbUpdates.paypal_username = updates.paypalUsername;
    if (updates.organizer) dbUpdates.organizer = updates.organizer;
    if (updates.comment !== undefined) dbUpdates.comment = updates.comment;
    if (updates.useMultipleDates !== undefined) dbUpdates.use_multiple_dates = updates.useMultipleDates;
    if (updates.isCompleted !== undefined) dbUpdates.is_completed = updates.isCompleted;
    if (updates.finalCost !== undefined) dbUpdates.final_cost = updates.finalCost;

    const { data, error } = await supabase
      .from('events')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteEvent(id: string): Promise<void> {
    // First delete participants
    await supabase.from('participants').delete().eq('event_id', id);
    // Then delete event
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
  },

  async updateEvent(id: string, updates: Partial<Event>): Promise<Event> {
    const { data, error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // NEW: Complete match and set final cost
  async completeMatch(eventId: string, finalCost: number, attendedPlayerIds: string[]): Promise<Event> {
    const { data, error } = await supabase
      .from('events')
      .update({
        isCompleted: true,
        finalCost,
      })
      .eq('id', eventId)
      .select()
      .single();
    
    if (error) throw error;
    
    // Update participants' attended status
    await supabase
      .from('participants')
      .update({ attended: true })
      .in('id', attendedPlayerIds);
    
    return data;
  },
};

// Participants API
export const participantsApi = {
  async addParticipant(eventId: string, name: string): Promise<Participant> {
    const { data, error } = await supabase
      .from('participants')
      .insert({ eventId, name })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateParticipant(id: string, updates: Partial<Participant>): Promise<Participant> {
    const { data, error } = await supabase
      .from('participants')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async removeParticipant(id: string): Promise<void> {
    const { error } = await supabase
      .from('participants')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  // NEW: Mark payment as received
  async markPaymentReceived(participantId: string): Promise<Participant> {
    const { data, error } = await supabase
      .from('participants')
      .update({ isPaid: true })
      .eq('id', participantId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
};