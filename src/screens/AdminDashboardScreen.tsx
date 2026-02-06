import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { Text, Card, Button, Chip, IconButton, Divider, Portal, Dialog } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { Trash, Edit, Clone, CurrencyDollar, Users, Calendar } from 'phosphor-react-native';
import { useEventsStore } from '../store/eventsStore';
import { Event, Participant } from '../types';
import { COLORS } from '../constants';
import { formatShortDate, formatCurrency } from '../utils/formatters';

export const AdminDashboardScreen: React.FC = () => {
  const navigation = useNavigation();
  const { events, deleteEvent } = useEventsStore();
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDelete = async () => {
    if (selectedEvent) {
      await deleteEvent(selectedEvent.id);
      setShowDeleteDialog(false);
      setSelectedEvent(null);
    }
  };

  const confirmDelete = (event: Event) => {
    setSelectedEvent(event);
    setShowDeleteDialog(true);
  };

  const getTotalRevenue = (event: Event) => {
    return event.participants.filter(p => p.isPaid).length * (event.totalCost / event.participantLimit);
  };

  const getPaymentStatus = (event: Event) => {
    const paid = event.participants.filter(p => p.isPaid).length;
    const total = event.participants.length;
    return { paid, total, percentage: total > 0 ? (paid / total) * 100 : 0 };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>Admin Dashboard</Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          {events.length} events • {events.reduce((acc, e) => acc + e.participants.length, 0)} total players
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {events.map(event => {
          const status = getPaymentStatus(event);
          return (
            <Card key={event.id} style={styles.card}>
              <Card.Content>
                <View style={styles.eventHeader}>
                  <View>
                    <Text variant="titleMedium" style={styles.eventTitle}>
                      {event.sportType}
                    </Text>
                    <View style={styles.dateRow}>
                      <Calendar size={16} color={COLORS.gray[500]} />
                      <Text variant="bodySmall" style={styles.dateText}>
                        {formatShortDate(event.date)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.actions}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
                    />
                    <IconButton
                      icon="delete"
                      size={20}
                      iconColor={COLORS.danger}
                      onPress={() => confirmDelete(event)}
                    />
                  </View>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.statsRow}>
                  <View style={styles.stat}>
                    <Users size={20} color={COLORS.primary} />
                    <Text variant="titleSmall">{event.participants.length}</Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Players</Text>
                  </View>
                  
                  <View style={styles.stat}>
                    <CurrencyDollar size={20} color={COLORS.secondary} />
                    <Text variant="titleSmall">{formatCurrency(getTotalRevenue(event))}</Text>
                    <Text variant="bodySmall" style={styles.statLabel}>Collected</Text>
                  </View>
                  
                  <View style={styles.stat}>
                    <View style={styles.progressRing}>
                      <Text variant="bodySmall" style={styles.progressText}>
                        {Math.round(status.percentage)}%
                      </Text>
                    </View>
                    <Text variant="bodySmall" style={styles.statLabel}>
                      {status.paid}/{status.total} Paid
                    </Text>
                  </View>
                </View>

                {/* Participant List */}
                <View style={styles.participantsSection}>
                  <Text variant="titleSmall" style={styles.sectionTitle}>Participants</Text>
                  {event.participants.map(participant => (
                    <View key={participant.id} style={styles.participantRow}>
                      <Text variant="bodyMedium" style={styles.participantName}>
                        {participant.name}
                      </Text>
                      <Chip
                        style={[
                          styles.paymentChip,
                          participant.isPaid ? styles.paidChip : styles.unpaidChip
                        ]}
                        textStyle={participant.isPaid ? styles.paidText : styles.unpaidText}
                      >
                        {participant.isPaid ? 'Paid' : 'Unpaid'}
                      </Chip>
                    </View>
                  ))}
                </View>
              </Card.Content>
            </Card>
          );
        })}
      </ScrollView>

      <Portal>
        <Dialog visible={showDeleteDialog} onDismiss={() => setShowDeleteDialog(false)}>
          <Dialog.Title>Delete Event?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to delete "{selectedEvent?.sportType}"? This action cannot be undone.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button onPress={handleDelete} textColor={COLORS.danger}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
  },
  header: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  title: {
    fontWeight: 'bold',
    color: COLORS.gray[900],
  },
  subtitle: {
    color: COLORS.gray[500],
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eventTitle: {
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  dateText: {
    color: COLORS.gray[500],
  },
  actions: {
    flexDirection: 'row',
  },
  divider: {
    marginVertical: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    color: COLORS.gray[500],
    marginTop: 4,
  },
  progressRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  participantsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
    color: COLORS.gray[700],
  },
  participantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[100],
  },
  participantName: {
    flex: 1,
  },
  paymentChip: {
    height: 28,
  },
  paidChip: {
    backgroundColor: COLORS.secondary + '20',
  },
  unpaidChip: {
    backgroundColor: COLORS.warning + '20',
  },
  paidText: {
    color: COLORS.secondary,
  },
  unpaidText: {
    color: COLORS.warning,
  },
});