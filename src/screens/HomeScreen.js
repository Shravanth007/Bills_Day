import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Dimensions, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getBills, getProfile } from '../utils/storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getGreeting } from '../utils/validation';

import Entypo from '@expo/vector-icons/Entypo';


export default function HomeScreen({ navigation }) {
    const [totalSpent, setTotalSpent] = useState(0);
    const [currentMonth, setCurrentMonth] = useState('');
    const [recentBills, setRecentBills] = useState([]);
    const [profile, setProfile] = useState(null);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        const bills = await getBills();
        const userProfile = await getProfile();
        setProfile(userProfile);
        const now = new Date();
        const month = now.getMonth();
        const year = now.getFullYear();

        setCurrentMonth(now.toLocaleString('default', { month: 'long' }));

        // Calculate Total
        const sum = bills.reduce((acc, bill) => {
            const d = new Date(bill.date);
            if (d.getMonth() === month && d.getFullYear() === year) {
                return acc + bill.amount;
            }
            return acc;
        }, 0);
        setTotalSpent(sum.toFixed(2));

        // Get Recent 5 (Sorted by date desc)
        const sorted = [...bills].sort((a, b) => new Date(b.date) - new Date(a.date));
        setRecentBills(sorted.slice(0, 10)); // Show top 10
    };

    const renderBillItem = ({ item }) => {
        const date = new Date(item.date);
        const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const dateString = date.toLocaleDateString([], { day: 'numeric', month: 'short' });

        // Simple icon mapping (could be improved)
        const getIcon = (cat) => {
            if (cat.includes('Lunch')) return '🍽️';
            if (cat.includes('Snacks')) return '🍔';
            if (cat.includes('Coffee')) return '☕';
            if (cat.includes('Travel')) return '🚕';
            if (cat.includes('Grocery')) return '🥦';
            if (cat.includes('Birthday')) return '🎂';
            if (cat.includes('Laptop')) return '💻';
            if (cat.includes('Office Essentials')) return ' Büro';
            if (cat.includes('Festival')) return '🎆';
            if (cat.includes('Electronics')) return '📱';
            return '🧾';
        };

        return (
            <TouchableOpacity style={styles.billItem} onPress={() => navigation.navigate('BillDetails', { bill: item })}>
                <View style={styles.billIconContainer}>
                    <Text style={{ fontSize: 24 }}>{getIcon(item.category)}</Text>
                </View>
                <View style={styles.billInfo}>
                    <Text style={styles.billCategory}>{item.category}</Text>
                    <Text style={styles.billDate}>{dateString}, {timeString}</Text>
                </View>
                <Text style={styles.billAmount}> + ₹{item.amount.toFixed(2)}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerPadding} />
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Header with Logo */}
                {/* Header with Logo */}
                <View style={styles.headerContainer}>
                    <View style={styles.logoRow}>
                        <View style={styles.logoContainer}>
                            <Image
                                source={require('../../assets/logo.jpg')}
                                style={styles.logoImage}
                                resizeMode="contain"
                            />
                        </View>
                        <Text style={styles.companyName}>Bills_Day</Text>
                    </View>
                    <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
                        {profile?.image ? (
                            <Image source={{ uri: profile.image }} style={{ width: 40, height: 40, borderRadius: 20 }} />
                        ) : (
                            <Text style={styles.avatarText}>
                                {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Summary Card */}
                <View style={styles.summaryCard}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 }}>
                        <View>
                            <Text style={styles.greeting}>{getGreeting()}</Text>
                            <Text style={styles.username}>{profile?.name || 'User'}</Text>
                        </View>
                        <TouchableOpacity onPress={() => navigation.navigate('Report')}>
                            <Text style={{ color: 'white', fontSize: 20 }}><Entypo name="bar-graph" size={24} color="white" /></Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.monthLabel}>{currentMonth} Spending</Text>
                    <Text style={styles.totalAmount}>₹{totalSpent}</Text>
                    <Text style={styles.currency}>Total Bills: {recentBills.length}</Text>
                </View>

                {/* Recent Transactions List */}
                <Text style={styles.sectionTitle}>Recent Transactions</Text>
                <FlatList
                    data={recentBills}
                    renderItem={renderBillItem}
                    keyExtractor={item => item.id}
                    scrollEnabled={false}
                    ListEmptyComponent={<Text style={styles.emptyText}>No recent bills.</Text>}
                />
            </ScrollView>



        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    headerPadding: {
        height: 10, // Status bar padding/safe area placeholder if needed
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    summaryCard: {
        backgroundColor: '#FFD6E8',
        borderRadius: 25,
        padding: 20,
        marginBottom: 25,
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoContainer: {
        width: 45,
        height: 45,
        borderRadius: 10,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        padding: 5,
    },
    logoImage: {
        width: 35,
        height: 35,
    },
    companyName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1a1a1a'
    },
    avatar: {
        width: 40,
        height: 40,
        backgroundColor: '#FFE5F1',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center'
    },
    avatarText: {
        color: '#1a1a1a',
        fontWeight: 'bold'
    },
    greeting: {
        color: '#666',
        fontSize: 12,
    },
    username: {
        color: '#1a1a1a',
        fontSize: 16,
        fontWeight: 'bold',
    },
    monthLabel: {
        color: '#666',
        fontSize: 14,
        marginBottom: 5,
    },
    totalAmount: {
        color: '#1a1a1a',
        fontSize: 42,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333'
    },
    billItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0'
    },
    billIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15
    },
    billInfo: {
        flex: 1,
    },
    billCategory: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4
    },
    billDate: {
        fontSize: 12,
        color: '#999'
    },
    billAmount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333'
    },
    emptyText: {
        color: '#999',
        textAlign: 'center',
        marginTop: 20,
        fontStyle: 'italic'
    },
    fab: {
        position: 'absolute',
        width: 60,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        right: 30,
        bottom: 30, // Adjust based on tab bar or safe area
        backgroundColor: '#000',
        borderRadius: 30,
        elevation: 8,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 5 }
    },
    fabIcon: {
        fontSize: 32,
        color: '#fff',
        marginTop: -4
    }
});

