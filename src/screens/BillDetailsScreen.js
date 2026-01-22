import React, { useLayoutEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { SafeAreaView } from 'react-native-safe-area-context';
export default function BillDetailsScreen({ route, navigation }) {
    const { bill } = route.params;

    useLayoutEffect(() => {
        navigation.setOptions({
            title: 'Bill Details',
            headerRight: () => (
                <TouchableOpacity
                    onPress={() => navigation.navigate('AddBill', { existingBill: bill, category: bill.category })}
                    style={{ marginRight: 15 }}
                >
                    <Text style={{ fontSize: 24 }}><AntDesign name="edit" size={24} color="black" /></Text>
                </TouchableOpacity>
            )
        });
    }, [navigation, bill]);

    if (!bill) return null;

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.card}>
                <View style={styles.headerRow}>
                    <Text style={styles.categoryIcon}>{getIcon(bill.category)}</Text>
                    <Text style={styles.categoryName}>{bill.category}</Text>
                </View>

                <Text style={styles.amount}>₹{bill.amount.toFixed(2)}</Text>
                <Text style={styles.dateLabel}>Date</Text>
                <Text style={styles.dateValue}>{new Date(bill.date).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</Text>

                {bill.note ? (
                    <View style={styles.noteContainer}>
                        <Text style={styles.noteLabel}>Note</Text>
                        <Text style={styles.noteValue}>{bill.note}</Text>
                    </View>
                ) : null}

                {bill.imageUri ? (
                    <View style={styles.imageContainer}>
                        <Text style={styles.imageLabel}>Attached Bill</Text>
                        <Image source={{ uri: bill.imageUri }} style={styles.billImage} />
                    </View>
                ) : (
                    <View style={[styles.imageContainer, { backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center' }]}>
                        <Text style={{ color: '#999' }}>No image attached</Text>
                    </View>
                )}
            </View>

            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const getIcon = (cat) => {
    if (!cat) return '🧾';
    if (cat.includes('Lunch')) return '🍽️';
    if (cat.includes('Snacks')) return '🍔';
    if (cat.includes('Coffee')) return '☕';
    if (cat.includes('Travel')) return '🚕';
    if (cat.includes('Grocery')) return '🥦';
    if (cat.includes('Birthday')) return '🎂';
    if (cat.includes('Laptop')) return '💻';
    if (cat.includes('Office Essentials')) return '📎';
    if (cat.includes('Festival')) return '🎆';
    if (cat.includes('Electronics')) return '📱';
    return '🧾';
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#f5f5f5',
        flexGrow: 1,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10
    },
    categoryIcon: {
        fontSize: 32,
        marginRight: 10
    },
    categoryName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333'
    },
    amount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#4CAF50',
        marginBottom: 20
    },
    dateLabel: {
        fontSize: 14,
        color: '#888',
        marginBottom: 4
    },
    dateValue: {
        fontSize: 16,
        color: '#333',
        fontWeight: '500',
        marginBottom: 20
    },
    noteContainer: {
        marginBottom: 20,
        padding: 15,
        backgroundColor: '#f9f9f9',
        borderRadius: 10
    },
    noteLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#555',
        marginBottom: 5
    },
    noteValue: {
        fontSize: 16,
        color: '#333'
    },
    imageContainer: {
        marginTop: 10,
        borderRadius: 10,
        overflow: 'hidden',
        marginBottom: 10,
        minHeight: 100
    },
    imageLabel: {
        fontSize: 14,
        color: '#888',
        marginBottom: 10
    },
    billImage: {
        width: '100%',
        height: 300,
        resizeMode: 'contain',
        backgroundColor: '#000'
    },
    backButton: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center'
    },
    backButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16
    }
});
