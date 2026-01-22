import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';

const CATEGORIES = [
    { id: '1', name: 'Lunch', icon: '🍔', color: '#E8F5E9', type: 'wide' }, // Mint
    { id: '2', name: 'Coffee/Tea', icon: '☕', color: '#F3E5F5', type: 'square' }, // Purple
    { id: '3', name: 'Snacks', icon: '🍪', color: '#E3F2FD', type: 'square' }, // Blue
    { id: '4', name: 'Stationary', icon: '✏️', color: '#F9FBE7', type: 'wide' }, // Lime
    { id: '5', name: 'Travel', icon: '🚕', color: '#FFF3E0', type: 'wide' }, // Orange
    { id: '6', name: 'Office Essentials', icon: '📎', color: '#FCE4EC', type: 'square' }, // Pink
    { id: '7', name: 'Grocery', icon: '🥦', color: '#E0F2F1', type: 'square' }, // Teal
    { id: '8', name: 'Laptops', icon: '💻', color: '#F1F8E9', type: 'wide' }, // Light Green
    { id: '9', name: 'Electronics', icon: '🔌', color: '#EFEBE9', type: 'wide' }, // Brown
    { id: '10', name: 'Birthday', icon: '🎂', color: '#FFF8E1', type: 'square' }, // Amber
    { id: '11', name: 'Festival', icon: '🎉', color: '#F3E5F5', type: 'square' }, // Purple
];

export default function CategoryScreen({ navigation }) {
    const { width } = Dimensions.get('window');
    const PADDING = 20;
    const GAP = 15;
    const availableWidth = width - (PADDING * 2) - GAP;
    const squareWidth = availableWidth * 0.4;
    const wideWidth = availableWidth * 0.6;

    const renderCard = (item, isWide) => (
        <TouchableOpacity
            key={item.id}
            style={[
                styles.card,
                {
                    backgroundColor: item.color,
                    width: isWide ? wideWidth : squareWidth,
                    flex: isWide ? 1.5 : 1
                }
            ]}
            onPress={() => navigation.navigate('AddBill', { category: item.name })}
        >
            <View style={styles.checkCircle} />
            <Text style={styles.icon}>{item.icon}</Text>
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.bgCircle} />
        </TouchableOpacity>
    );

    const renderRows = () => {
        const rows = [];
        let i = 0;
        while (i < CATEGORIES.length) {
            const isEvenRow = rows.length % 2 === 0;
            const firstItem = CATEGORIES[i];
            const secondItem = CATEGORIES[i + 1];
            const firstIsWide = isEvenRow;

            rows.push(
                <View key={i} style={styles.row}>
                    {firstItem && renderCard(firstItem, firstIsWide)}
                    {secondItem && <View style={{ width: GAP }} />}
                    {secondItem && renderCard(secondItem, !firstIsWide)}
                </View>
            );
            i += 2;
        }
        return rows;
    };

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>Select Category</Text>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {renderRows()}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingTop: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginLeft: 20,
        marginBottom: 10,
        color: '#333',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 50,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 15,
        justifyContent: 'space-between',
    },
    card: {
        height: 150,
        borderRadius: 25,
        padding: 15,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: '#444',
        marginTop: 8,
        textAlign: 'center',
        zIndex: 2,
    },
    icon: {
        fontSize: 40,
        zIndex: 2,
    },
    checkCircle: {
        position: 'absolute',
        top: 15,
        right: 15,
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: 'rgba(0,0,0,0.2)',
        zIndex: 2,
    },
    bgCircle: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.4)',
        bottom: -30,
        left: -30,
        zIndex: 1,
    },
});
