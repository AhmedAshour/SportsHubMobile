import React, { useEffect, useState, useCallback } from 'react';
import { View, ScrollView, StyleSheet, Alert, Share } from 'react-native';
import { Text, Button, Card, Chip, Divider, IconButton, ActivityIndicator } from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Check, X, CurrencyDollar, Calendar, MapPin, Clock, Users, WhatsappLogo } from 'phosphor-react-native';
import { useEventsStore } from '../store/eventsStore';
import { formatDate, formatTime, formatCurrency, generateSettlementMessage } from '../utils/formatters';
import { COLORS } from '../constants';
import { Participant } from '../types';

export const EventDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { eventId } = route.params as { eventId: string };
  
  const { 
    currentEvent, 
    isLoading, 
    fetchEventById,
    joinEvent,
    leaveEvent,
    togglePaymentStatus,
    completeMatch,
    markPaymentReceived,
  } = useEventsStore();

  // Settlement state
  const [isSettling, setIsSettling] = useState(false);
  const [attendedIds, setAttendedIds] = useState<string[]>([]);
  const [finalCost, setFinalCost] = useState<number>(0);

  useEffect(() => {
    fetchEventById(eventId);
  }, [eventId]);

  useEffect(() => {
    if (currentEvent) {
      setFinalCost(currentEvent.totalCost);
      // Pre-select all participants as attended
      setAttendedIds(currentEvent.participants.map(p => p.id));
    }
  }, [currentEvent]);

  const handleJoinEvent = async () => {
    // Simple implementation - in real app would show name input modal
    Alert.prompt(
      'Join Event',
      'Enter your name:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Join', 
          onPress: (name) => {
            if (name) joinEvent(eventId, name);
          }
        },
      ]
    );
  };

  const toggleAttended = (participantId: string) => {
    setAttendedIds(prev => 
      prev.includes(participantId)
        ? prev.filter(id => id !== participantId)
        : [...prev, participantId]
    );
  };

  const handleCompleteMatch = async () => {
    if (attendedIds.length === 0) {
      Alert.alert('Error', 'Please select at least one attendee');
      return;
    }

    await completeMatch(eventId, attendedIds, finalCost);
    setIsSettling(false);
    
    // Share to WhatsApp
    handleShareSettlement();
  };

  const handleShareSettlement = async () => {
    if (!currentEvent) return;
    
    const costPerPerson = finalCost / attendedIds.length;
    const paymentStatus: Record<string, { name: string; isPaid: boolean }> = {};
    
    currentEvent.participants.forEach(p => {
      if (attendedIds.includes(p.id)) {
        paymentStatus[p.id] = { name: p.name, isPaid: p.isPaid };
      }
    });

    const message = generateSettlementMessage(
      currentEvent.sportType,
      finalCost,
      attendedIds.length,
      costPerPerson,
      currentEvent.paypalUsername,
      paymentStatus
    );

    try {
      await Share.share({
        message,
        title: `${currentEvent.sportType} - Settlement`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (isLoading || !currentEvent) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const costPerPerson = currentEvent.totalCost / currentEvent.participantLimit;
  const spotsLeft = currentEvent.participantLimit - currentEvent.participants.length;
  const isEventPast = new Date(currentEvent.date) < new Date();
  const canSettle = isEventPast && !currentEvent.isCompleted;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.sportType}>
          {currentEvent.sportType}
        </Text>
        <View style={styles.dateRow}>
          <Calendar size={20} color={COLORS.gray[500]} />
          <Text variant="bodyLarge" style={styles.dateText}>
            {formatDate(currentEvent.date)}
          </Text>
        </View>
      </View>

      {/* Event Info Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.infoRow}>
            <Clock size={20} color={COLORS.gray[500]} />
            <Text variant="bodyLarge">
              {formatTime(currentEvent.timeFrom)} - {formatTime(currentEvent.timeTo)}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <MapPin size={20} color={COLORS.gray[500]} />
            <Text variant="bodyLarge">{currentEvent.location}</Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.costRow}>
            <View>
              <Text variant="titleLarge" style={styles.costAmount}>
                {formatCurrency(costPerPerson)}
              </Text>
              <Text variant="bodySmall" style={styles.costLabel}>per person</Text>
            </View>
            <View>
              <Text variant="titleLarge" style={styles.playersAmount}>
                {currentEvent.participants.length}/{currentEvent.participantLimit}
              </Text>
              <Text variant="bodySmall" style={styles.playersLabel}>players</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Settlement Section (for past events) */}
      {canSettle && (
        <Card style={[styles.card, styles.settlementCard]}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Match Settlement
            </Text>
            
            {!isSettling ? (
              <Button 
                mode="contained" 
                onPress={() => setIsSettling(true)}
                style={styles.settleButton}
              >
                End Match & Calculate Split
              </Button>
            ) : (
              <View>
                <Text variant="bodyMedium" style={styles.settlementLabel}>
                  Who attended? ({attendedIds.length} selected)
                </Text>
                
                <View style={styles.attendanceList}>
                  {currentEvent.participants.map((participant) => (
                    <Chip
                      key={participant.id}
                      selected={attendedIds.includes(participant.id)}
                      onPress={() => toggleAttended(participant.id)}
                      style={[
                        styles.attendanceChip,
                        attendedIds.includes(participant.id) && styles.attendanceChipSelected
                      ]}
                    >
                      {participant.name}
                    </Chip>
                  ))}
                </View>

                <Text variant="bodyMedium" style={styles.costInputLabel}>
                  Final Cost: {formatCurrency(finalCost)}
                </Text>

                {attendedIds.length > 0 && (
                  <View style={styles.calculationBox}>
                    <Text variant="titleMedium" style={styles.calculationText}>
                      Each person pays: {formatCurrency(finalCost / attendedIds.length)}
                    </Text>
                  </View>
                )}

                <View style={styles.settlementButtons}>
                  <Button 
                    mode="outlined" 
                    onPress={() => setIsSettling(false)}
                    style={styles.cancelButton}
                  >
                    Cancel
                  </Button>
                  <Button 
                    mode="contained"
                    onPress={handleCompleteMatch}
                    disabled={attendedIds.length === 0}
                    style={styles.confirmButton}
                  >
                    Complete & Share
                  </Button>
                </View>
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Participants List */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.participantsHeader}>
            <Users size={20} color={COLORS.gray[500]} />
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Players ({currentEvent.participants.length})
            </Text>
          </View>

          {currentEvent.participants.map((participant) => (
            <View key={participant.id} style={styles.participantRow}>
              <View style={styles.participantInfo}>
                <Text variant="bodyLarge">{participant.name}</Text>
                {currentEvent.isCompleted && participant.attended === false && (
                  <Text variant="bodySmall" style={styles.didNotAttend}>
                    Did not attend
                  </Text>
                )}
              </View>
              
              <View style={styles.participantActions}>
                {currentEvent.paypalUsername && (
                  <Chip 
                    style={[
                      styles.paymentChip,
                      participant.isPaid ? styles.paidChip : styles.unpaidChip
                    ]}
                  >
                    {participant.isPaid ? 'Paid' : 'Unpaid'}
                  </Chip>
                )}
                
                <IconButton
                  icon={participant.isPaid ? 'check-circle' : 'circle-outline'}
                  size={24}
                  iconColor={participant.isPaid ? COLORS.secondary : COLORS.gray[400]}
                  onPress={() => togglePaymentStatus(participant.id, !participant.isPaid)}
                />
              </View>
            </View>
          ))}
        </Card.Content>
      </Card>

      {/* Join Button */}
      {spotsLeft > 0 && !isEventPast && (
        <Button 
          mode="contained" 
          onPress={handleJoinEvent}
          style={styles.joinButton}
        >
          Join Event
        </Button>
      )}

      {/* Share Settlement Button (for completed events) */}
      {currentEvent.isCompleted && (
        <Button 
          mode="outlined" 
          onPress={handleShareSettlement}
          style={styles.shareButton}
          icon={() => <WhatsappLogo size={20} color={COLORS.secondary} />}
        >
          Share to WhatsApp
        </Button>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[50],
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  sportType: {
    fontWeight: 'bold',
    color: COLORS.gray[900],
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  dateText: {
    color: COLORS.gray[600],
  },
  card: {
    margin: 16,
    marginTop: 0,
    backgroundColor: 'white',
  },
  settlementCard: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  divider: {
    marginVertical: 16,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  costAmount: {
    color: COLORS.secondary,
    fontWeight: 'bold',
  },
  costLabel: {
    color: COLORS.gray[500],
    textAlign: 'center',
  },
  playersAmount: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  playersLabel: {
    color: COLORS.gray[500],
    textAlign: 'center',
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  settleButton: {
    marginTop: 8,
  },
  settlementLabel: {
    marginBottom: 8,
    color: COLORS.gray[600],
  },
  attendanceList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  attendanceChip: {
    backgroundColor: COLORS.gray[200],
  },
  attendanceChipSelected: {
    backgroundColor: COLORS.primary,
  },
  costInputLabel: {
    marginBottom: 8,
    color: COLORS.gray[600],
  },
  calculationBox: {
    backgroundColor: COLORS.secondary + '20',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  calculationText: {
    color: COLORS.secondary,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  settlementButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
  },
  confirmButton: {
    flex: 2,
  },
  participantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  participantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[100],
  },
  participantInfo: {
    flex: 1,
  },
  didNotAttend: {
    color: COLORS.gray[400],
    fontStyle: 'italic',
  },
  participantActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentChip: {
    marginRight: 8,
    height: 28,
  },
  paidChip: {
    backgroundColor: COLORS.secondary + '20',
  },
  unpaidChip: {
    backgroundColor: COLORS.warning + '20',
  },
  joinButton: {
    margin: 16,
    marginTop: 0,
  },
  shareButton: {
    margin: 16,
    marginTop: 0,
    marginBottom: 32,
  },
});