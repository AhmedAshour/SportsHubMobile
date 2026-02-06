import React, { useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Text, Card, Chip, FAB, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SoccerBall, Calendar, MapPin, Users } from 'phosphor-react-native';
import { useEventsStore } from '../store/eventsStore';
import { Event } from '../types';
import { formatShortDate, formatTimeRange, getSportEmoji, calculateSpotsLeft, formatCurrency } from '../utils/formatters';
import { COLORS } from '../constants';

type RootStackParamList = {
  EventList: undefined;
  EventDetail: { eventId: string };
  CreateEvent: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const EventCard: React.FC<{ event: Event; onPress: () => void }> = ({ event, onPress }) => {
  const spotsLeft = calculateSpotsLeft(event.participantLimit, event.participants.length);
  const costPerPerson = event.totalCost / event.participantLimit;
  
  const getStatusColor = () => {
    if (spotsLeft === 0) return COLORS.danger;
    if (spotsLeft <= 2) return COLORS.warning;
    return COLORS.secondary;
  };

  return (
    <Card style={styles.card} onPress={onPress} mode="elevated">
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.sportInfo}>
            <Text style={styles.emoji}>{getSportEmoji(event.sportType)}</Text>
            <Text variant="titleMedium" style={styles.sportType}>{event.sportType}</Text>
          </View>
          <Chip 
            style={[styles.spotsChip, { backgroundColor: getStatusColor() + '20' }]}
            textStyle={{ color: getStatusColor() }}
          >
            {spotsLeft === 0 ? 'Full' : `${spotsLeft} spots`}
          </Chip>
        </View>

        <View style={styles.details}>
          <View style={styles.detailRow}>
            <Calendar size={16} color={COLORS.gray[500]} />
            <Text variant="bodyMedium" style={styles.detailText}>
              {formatShortDate(event.date)}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <MapPin size={16} color={COLORS.gray[500]} />
            <Text variant="bodyMedium" style={styles.detailText}>
              {event.location}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Users size={16} color={COLORS.gray[500]} />
            <Text variant="bodyMedium" style={styles.detailText}>
              {event.participants.length}/{event.participantLimit} players
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.cost}>
            {formatCurrency(costPerPerson)} per person
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
};

export const EventListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { events, isLoading, fetchEvents } = useEventsStore();

  useEffect(() => {
    fetchEvents();
  }, []);

  const onRefresh = useCallback(() => {
    fetchEvents();
  }, []);

  const handleEventPress = (eventId: string) => {
    navigation.navigate('EventDetail', { eventId });
  };

  if (isLoading && events.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          SportsHub
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Find and join sports events
        </Text>
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EventCard 
            event={item} 
            onPress={() => handleEventPress(item.id)} 
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('CreateEvent')}
        color="white"
      />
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
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sportInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 24,
    marginRight: 8,
  },
  sportType: {
    fontWeight: '600',
  },
  spotsChip: {
    height: 28,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    color: COLORS.gray[600],
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray[100],
  },
  cost: {
    color: COLORS.secondary,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});