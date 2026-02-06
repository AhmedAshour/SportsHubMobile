import { format, parseISO, isSameDay } from 'date-fns';
import { SPORT_TYPES } from '../constants';

export function formatDate(dateString: string): string {
  return format(parseISO(dateString), 'EEEE, MMMM do, yyyy');
}

export function formatShortDate(dateString: string): string {
  return format(parseISO(dateString), 'MMM do');
}

export function formatTime(timeString: string): string {
  // timeString is in HH:mm format
  const [hours, minutes] = timeString.split(':');
  const date = new Date();
  date.setHours(parseInt(hours, 10));
  date.setMinutes(parseInt(minutes, 10));
  return format(date, 'h:mm a');
}

export function formatTimeRange(timeFrom: string, timeTo: string): string {
  return `${formatTime(timeFrom)} - ${formatTime(timeTo)}`;
}

export function getSportEmoji(sportType: string): string {
  const sport = SPORT_TYPES.find(s => 
    s.name.toLowerCase() === sportType.toLowerCase() ||
    s.id.toLowerCase() === sportType.toLowerCase()
  );
  return sport?.emoji || '⚽';
}

export function getSportColor(sportType: string): string {
  const sport = SPORT_TYPES.find(s => 
    s.name.toLowerCase() === sportType.toLowerCase() ||
    s.id.toLowerCase() === sportType.toLowerCase()
  );
  return sport?.color || '#6b7280';
}

export function calculateSpotsLeft(participantLimit: number, currentCount: number): number {
  return Math.max(0, participantLimit - currentCount);
}

export function formatCurrency(amount: number): string {
  return `€${amount.toFixed(2)}`;
}

// NEW: Generate WhatsApp share message for settlement
export function generateSettlementMessage(
  eventName: string,
  totalCost: number,
  attendedCount: number,
  costPerPerson: number,
  paypalUsername: string,
  paymentStatus: Record<string, { name: string; isPaid: boolean }>
): string {
  const paidPlayers = Object.values(paymentStatus).filter(p => p.isPaid);
  const unpaidPlayers = Object.values(paymentStatus).filter(p => !p.isPaid);
  
  let message = `*${eventName} - Match Complete* ⚽\n\n`;
  message += `Total Cost: ${formatCurrency(totalCost)}\n`;
  message += `Players Attended: ${attendedCount}\n`;
  message += `*Each Person Pays: ${formatCurrency(costPerPerson)}*\n\n`;
  
  if (paidPlayers.length > 0) {
    message += `✅ Paid:\n`;
    paidPlayers.forEach(p => {
      message += `  • ${p.name}\n`;
    });
    message += `\n`;
  }
  
  if (unpaidPlayers.length > 0) {
    message += `⏳ Pending Payment:\n`;
    unpaidPlayers.forEach(p => {
      message += `  • ${p.name}\n`;
    });
    message += `\n`;
  }
  
  if (paypalUsername) {
    message += `💳 Pay here: paypal.me/${paypalUsername}/${costPerPerson}\n`;
  }
  
  return message;
}

// NEW: Share via WhatsApp
export function getWhatsAppShareUrl(message: string): string {
  const encodedMessage = encodeURIComponent(message);
  return `whatsapp://send?text=${encodedMessage}`;
}