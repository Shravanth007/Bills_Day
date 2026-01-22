import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, FlatList, TextInput, LogBox } from 'react-native';
import { Calendar } from 'react-native-calendars';
import * as Notifications from 'expo-notifications';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { saveEvent, getEvents } from '../utils/storage';
import { useFocusEffect } from '@react-navigation/native';

// Suppress the error about Push Notifications in Expo Go (we are using Local Notifications)
LogBox.ignoreLogs([
    'expo-notifications: Android Push notifications',
    'The "expo-notifications" package is not supported'
]);

// Configure Notifications
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export default function CalendarScreen({ navigation }) {
    const [selectedDate, setSelectedDate] = useState('');
    const [events, setEvents] = useState([]);
    const [markedDates, setMarkedDates] = useState({});
    const [eventType, setEventType] = useState('Festival'); // or 'Birthday'
    const [eventName, setEventName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        requestPermissions();
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadEvents();
        }, [])
    );

    const loadEvents = async () => {
        const storedEvents = await getEvents();
        setEvents(storedEvents);

        const marks = {};
        storedEvents.forEach(evt => {
            marks[evt.date] = {
                marked: true,
                dotColor: evt.type === 'Birthday' ? 'red' : 'blue',
                activeOpacity: 0
            };
        });
        // Highlight selected date
        if (selectedDate) {
            marks[selectedDate] = {
                ...(marks[selectedDate] || {}),
                selected: true,
                selectedColor: '#44ccf9ff'
            };
        }
        setMarkedDates(marks);
    };

    const handleDayPress = (day) => {
        setSelectedDate(day.dateString);
        setEventName(''); // Clear input on date change
        // Refresh marks to show selection
        loadEvents();
    };

    const handleSaveEvent = async () => {
        if (!selectedDate) {
            Alert.alert('Select a date', 'Please select a date from the calendar.');
            return;
        }

        if (!eventName.trim()) {
            Alert.alert('Enter Name', 'Please enter the name of the Festival or Birthday.');
            return;
        }

        const newEvent = {
            date: selectedDate,
            type: eventType,
            title: eventName
        };

        const success = await saveEvent(newEvent);
        if (success) {
            await scheduleNotification(newEvent);
            Alert.alert('Success', 'Event saved and notification scheduled!');
            setEventName('');
            loadEvents();
        } else {
            Alert.alert('Error', 'Failed to save event.');
        }
    };

    const scheduleNotification = async (event) => {
        const trigger = new Date(event.date);
        trigger.setHours(9, 0, 0, 0); // 9 AM on that day

        // If date is today/past, schedule for 1 min later for testing, or assume it's for next year.
        // For simplicity, if date is past, we won't get a notification. 
        // Real app logic would check year. We assume user picks future date.

        const now = new Date();
        if (trigger < now) {
            // For demo, if today/past, alert immediately
            // Or maybe we treat it as "Next Year"? 
            // Let's just schedule immediate if it's today, otherwise ignore past.
            if (trigger.toDateString() === now.toDateString()) {
                trigger.setHours(now.getHours(), now.getMinutes() + 1);
            }
        }

        if (trigger > now) {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "Event Reminder",
                    body: `It's time for ${event.type}!`,
                    data: { data: 'goes here' },
                },
                trigger: trigger,
            });
        }
    };

    const requestPermissions = async () => {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            Alert.alert('Permission needed', 'Failed to get push token for push notification!');
            return;
        }
    };

    const renderEventItem = ({ item }) => (
        <View style={styles.eventItem}>
            <View style={[styles.eventDot, { backgroundColor: item.type === 'Birthday' ? 'red' : 'blue' }]} />
            <Text style={styles.eventText}>{item.title} ({item.type})</Text>
        </View>
    );

    const filteredEvents = events.filter(e => e.date === selectedDate);

    const listHeaderContent = (
        <>
            <Calendar
                style={styles.calendar}
                onDayPress={handleDayPress}
                markedDates={markedDates}
                theme={{
                    todayTextColor: '#44ccf9ff',
                    arrowColor: '#44ccf9ff',
                    selectedDayBackgroundColor: '#44ccf9ff',
                }}
            />

            <View style={styles.controls}>
                <Text style={styles.sectionTitle}>Add Event for {selectedDate || '...'}</Text>
                <View style={styles.typeSelector}>
                    <TouchableOpacity
                        style={[styles.typeButton, eventType === 'Festival' && styles.selectedType]}
                        onPress={() => setEventType('Festival')}
                    >
                        <Text style={[styles.typeText, eventType === 'Festival' && styles.selectedTypeText]}>Festival</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.typeButton, eventType === 'Birthday' && styles.selectedType]}
                        onPress={() => setEventType('Birthday')}
                    >
                        <Text style={[styles.typeText, eventType === 'Birthday' && styles.selectedTypeText]}>Birthday</Text>
                    </TouchableOpacity>
                </View>

                <TextInput
                    style={styles.input}
                    placeholder={`Enter ${eventType} Name`}
                    value={eventName}
                    onChangeText={setEventName}
                />

                <TouchableOpacity style={styles.saveButton} onPress={handleSaveEvent}>
                    <Text style={styles.saveButtonText}>Mark as {eventType}</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.eventsHeader}>
                <Text style={styles.sectionTitle}>Events on {selectedDate}</Text>
            </View>
        </>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Calendar of Events</Text>
                <View style={{ width: 24 }} />
            </View>

            <FlatList
                data={filteredEvents}
                renderItem={renderEventItem}
                keyExtractor={item => item.id}
                ListHeaderComponent={listHeaderContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No events for this date.</Text>
                    </View>
                }
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    controls: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    eventsHeader: {
        padding: 20,
        paddingBottom: 0,
    },
    calendar: {
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    typeSelector: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    typeButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        marginRight: 10,
    },
    selectedType: {
        backgroundColor: '#1a1a1a',
        borderColor: '#1a1a1a',
    },
    typeText: {
        color: '#666',
    },

    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        paddingRight: 20
    },
    selectedTypeText: {
        color: '#fff',
    },
    saveButton: {
        backgroundColor: '#44ccf9ff',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    eventItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: '#f9f9f9',
        borderRadius: 10,
        marginBottom: 10,
    },
    eventDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    eventText: {
        fontSize: 16,
        color: '#333',
    },
    emptyText: {
        color: '#999',
        fontStyle: 'italic',
        marginTop: 10,
    },
    input: {
        backgroundColor: '#f9f9f9',
        borderWidth: 1,
        borderColor: '#eee',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#333',
        marginBottom: 15,
    },
});
