import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Card, Chip, Divider, IconButton, HelperText, Switch } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { Calendar, Clock, MapPin, Users, CurrencyDollar, Trash, Plus } from 'phosphor-react-native';
import { useEventsStore } from '../store/eventsStore';
import { SPORT_TYPES, LOCATIONS, COLORS } from '../constants';
import { CreateEventData, DateOption } from '../types';
import { formatCurrency } from '../utils/formatters';

interface DateOptionInput {
  date: string;
  timeFrom: string;
  timeTo: string;
}

export const CreateEventScreen: React.FC = () => {
  const navigation = useNavigation();
  const { createEvent } = useEventsStore();
  
  const [useMultipleDates, setUseMultipleDates] = useState(false);
  const [costMode, setCostMode] = useState<'total' | 'perPerson'>('total');
  
  const [formData, setFormData] = useState<CreateEventData>({
    sportType: '',
    date: '',
    timeFrom: '',
    timeTo: '',
    location: '',
    mapLink: '',
    participantLimit: 10,
    totalCost: 0,
    paypalUsername: '',
    organizer: '',
    comment: '',
  });
  
  const [dateOptions, setDateOptions] = useState<DateOptionInput[]>([
    { date: '', timeFrom: '', timeTo: '' }
  ]);
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const calculateTotalFromPerPerson = (perPerson: number) => {
    return perPerson * formData.participantLimit;
  };

  const calculatePerPersonFromTotal = (total: number) => {
    return formData.participantLimit > 0 ? total / formData.participantLimit : 0;
  };

  const handleCostChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    if (costMode === 'perPerson') {
      setFormData(prev => ({ ...prev, totalCost: calculateTotalFromPerPerson(numValue) }));
    } else {
      setFormData(prev => ({ ...prev, totalCost: numValue }));
    }
  };

  const displayedCost = costMode === 'perPerson' 
    ? calculatePerPersonFromTotal(formData.totalCost)
    : formData.totalCost;

  const addDateOption = () => {
    setDateOptions([...dateOptions, { date: '', timeFrom: '', timeTo: '' }]);
  };

  const removeDateOption = (index: number) => {
    setDateOptions(dateOptions.filter((_, i) => i !== index));
  };

  const updateDateOption = (index: number, field: keyof DateOptionInput, value: string) => {
    const updated = [...dateOptions];
    updated[index][field] = value;
    setDateOptions(updated);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.sportType) newErrors.sportType = 'Sport type is required';
    if (!formData.location) newErrors.location = 'Location is required';
    if (formData.participantLimit < 2) newErrors.participantLimit = 'Minimum 2 participants';
    if (formData.totalCost <= 0) newErrors.totalCost = 'Cost must be greater than 0';
    
    if (useMultipleDates) {
      if (dateOptions.length === 0) {
        newErrors.dates = 'At least one date option required';
      }
      dateOptions.forEach((opt, i) => {
        if (!opt.date || !opt.timeFrom || !opt.timeTo) {
          newErrors[`dateOption${i}`] = 'Complete all date fields';
        }
      });
    } else {
      if (!formData.date) newErrors.date = 'Date is required';
      if (!formData.timeFrom) newErrors.timeFrom = 'Start time is required';
      if (!formData.timeTo) newErrors.timeTo = 'End time is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    
    try {
      const eventData: CreateEventData = {
        ...formData,
        useMultipleDates,
        dateOptions: useMultipleDates 
          ? dateOptions.map(opt => ({ ...opt, eventId: '', id: '', createdAt: new Date().toISOString() }))
          : undefined,
      };
      
      await createEvent(eventData);
      navigation.goBack();
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>Create Event</Text>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          {/* Sport Type */}
          <Text variant="titleSmall" style={styles.sectionLabel}>Sport Type</Text>
          <View style={styles.chipContainer}>
            {SPORT_TYPES.map(sport => (
              <Chip
                key={sport.id}
                selected={formData.sportType === sport.name}
                onPress={() => setFormData(prev => ({ ...prev, sportType: sport.name }))}
                style={styles.sportChip}
                selectedColor={sport.color}
              >
                {sport.emoji} {sport.name}
              </Chip>
            ))}
          </View>
          {errors.sportType && <HelperText type="error">{errors.sportType}</HelperText>}

          <Divider style={styles.divider} />

          {/* Multiple Dates Toggle */}
          <View style={styles.switchRow}>
            <Text variant="bodyLarge">Multiple Date Options</Text>
            <Switch
              value={useMultipleDates}
              onValueChange={setUseMultipleDates}
            />
          </View>

          {/* Date Selection */}
          {useMultipleDates ? (
            <View>
              <Text variant="titleSmall" style={styles.sectionLabel}>Date Options</Text>
              {dateOptions.map((option, index) => (
                <View key={index} style={styles.dateOptionRow}>
                  <TextInput
                    label="Date"
                    value={option.date}
                    onChangeText={(text) => updateDateOption(index, 'date', text)}
                    style={[styles.input, styles.dateInput]}
                    placeholder="YYYY-MM-DD"
                  />
                  <TextInput
                    label="From"
                    value={option.timeFrom}
                    onChangeText={(text) => updateDateOption(index, 'timeFrom', text)}
                    style={[styles.input, styles.timeInput]}
                    placeholder="HH:mm"
                  />
                  <TextInput
                    label="To"
                    value={option.timeTo}
                    onChangeText={(text) => updateDateOption(index, 'timeTo', text)}
                    style={[styles.input, styles.timeInput]}
                    placeholder="HH:mm"
                  />
                  {dateOptions.length > 1 && (
                    <IconButton
                      icon="delete"
                      size={20}
                      onPress={() => removeDateOption(index)}
                    />
                  )}
                </View>
              ))}
              <Button 
                mode="outlined" 
                onPress={addDateOption}
                style={styles.addButton}
                icon="plus"
              >
                Add Date Option
              </Button>
            </View>
          ) : (
            <View>
              <TextInput
                label="Date"
                value={formData.date}
                onChangeText={(text) => setFormData(prev => ({ ...prev, date: text }))}
                style={styles.input}
                placeholder="YYYY-MM-DD"
                left={<TextInput.Icon icon="calendar" />}
              />
              {errors.date && <HelperText type="error">{errors.date}</HelperText>}
              
              <View style={styles.timeRow}>
                <TextInput
                  label="From"
                  value={formData.timeFrom}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, timeFrom: text }))}
                  style={[styles.input, styles.timeInput]}
                  placeholder="HH:mm"
                />
                <TextInput
                  label="To"
                  value={formData.timeTo}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, timeTo: text }))}
                  style={[styles.input, styles.timeInput]}
                  placeholder="HH:mm"
                />
              </View>
            </View>
          )}

          <Divider style={styles.divider} />

          {/* Location */}
          <Text variant="titleSmall" style={styles.sectionLabel}>Location</Text>
          <View style={styles.chipContainer}>
            {LOCATIONS.map(loc => (
              <Chip
                key={loc}
                selected={formData.location === loc}
                onPress={() => setFormData(prev => ({ ...prev, location: loc }))}
                style={styles.locationChip}
              >
                {loc}
              </Chip>
            ))}
          </View>
          <TextInput
            label="Map Link (optional)"
            value={formData.mapLink}
            onChangeText={(text) => setFormData(prev => ({ ...prev, mapLink: text }))}
            style={styles.input}
            placeholder="https://maps.google.com/..."
          />

          <Divider style={styles.divider} />

          {/* Participants & Cost */}
          <Text variant="titleSmall" style={styles.sectionLabel}>Participants & Cost</Text>
          
          <TextInput
            label="Player Limit"
            value={String(formData.participantLimit)}
            onChangeText={(text) => setFormData(prev => ({ ...prev, participantLimit: parseInt(text) || 0 }))}
            style={styles.input}
            keyboardType="number-pad"
            left={<TextInput.Icon icon="account-group" />}
          />

          <View style={styles.switchRow}>
            <Text variant="bodyMedium">Cost is per person</Text>
            <Switch
              value={costMode === 'perPerson'}
              onValueChange={(value) => setCostMode(value ? 'perPerson' : 'total')}
            />
          </View>

          <TextInput
            label={costMode === 'perPerson' ? 'Cost Per Person (€)' : 'Total Cost (€)'}
            value={String(displayedCost)}
            onChangeText={handleCostChange}
            style={styles.input}
            keyboardType="decimal-pad"
            left={<TextInput.Icon icon="currency-eur" />}
          />
          {errors.totalCost && <HelperText type="error">{errors.totalCost}</HelperText>}
          
          <Text variant="bodySmall" style={styles.costBreakdown}>
            {costMode === 'perPerson' 
              ? `Total: ${formatCurrency(formData.totalCost)} for ${formData.participantLimit} players`
              : `${formatCurrency(calculatePerPersonFromTotal(formData.totalCost))} per person`
            }
          </Text>

          <Divider style={styles.divider} />

          {/* Payment */}
          <TextInput
            label="PayPal Username (optional)"
            value={formData.paypalUsername}
            onChangeText={(text) => setFormData(prev => ({ ...prev, paypalUsername: text }))}
            style={styles.input}
            placeholder="username"
            left={<TextInput.Icon icon="credit-card" />}
          />

          <TextInput
            label="Organizer Name"
            value={formData.organizer}
            onChangeText={(text) => setFormData(prev => ({ ...prev, organizer: text }))}
            style={styles.input}
            left={<TextInput.Icon icon="account" />}
          />

          <TextInput
            label="Comment (optional)"
            value={formData.comment}
            onChangeText={(text) => setFormData(prev => ({ ...prev, comment: text }))}
            style={styles.input}
            multiline
            numberOfLines={3}
          />
        </Card.Content>
      </Card>

      <View style={styles.buttonRow}>
        <Button 
          mode="outlined" 
          onPress={() => navigation.goBack()}
          style={styles.button}
        >
          Cancel
        </Button>
        <Button 
          mode="contained" 
          onPress={handleSubmit}
          style={styles.button}
        >
          Create Event
        </Button>
      </View>
    </ScrollView>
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
  card: {
    margin: 16,
    backgroundColor: 'white',
  },
  sectionLabel: {
    fontWeight: '600',
    marginBottom: 8,
    color: COLORS.gray[700],
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  sportChip: {
    marginBottom: 4,
  },
  locationChip: {
    marginBottom: 4,
  },
  divider: {
    marginVertical: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: 'white',
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  dateOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  dateInput: {
    flex: 2,
  },
  addButton: {
    marginTop: 8,
  },
  costBreakdown: {
    color: COLORS.gray[500],
    marginTop: -8,
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingTop: 0,
    marginBottom: 32,
  },
  button: {
    flex: 1,
  },
});