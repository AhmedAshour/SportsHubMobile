import { createClient } from '@supabase/supabase-js';
import { Event, Participant, CreateEventData, DateOption } from '../types';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Events API
export const eventsApi = {
  async getEvents(): Promise<Event[]> {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  async getEventById(id: string): Promise<Event | null> {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async createEvent(event: CreateEventData): Promise<Event> {
    const { data, error } = await supabase
      .from('events')
      .insert(event)
      .select()
      .single();
    
    if (error) throw error;
    return data;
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