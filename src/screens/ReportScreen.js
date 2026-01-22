import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getBills } from '../utils/storage';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ReportScreen() {
    const [bills, setBills] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    useFocusEffect(
        useCallback(() => {
            loadBills();
        }, [currentMonth, currentYear])
    );

    const changeMonth = (increment) => {
        let newMonth = currentMonth + increment;
        let newYear = currentYear;

        if (newMonth > 11) {
            newMonth = 0;
            newYear += 1;
        } else if (newMonth < 0) {
            newMonth = 11;
            newYear -= 1;
        }

        setCurrentMonth(newMonth);
        setCurrentYear(newYear);
    };

    const loadBills = async () => {
        const allBills = await getBills();
        const filtered = allBills.filter(bill => {
            const d = new Date(bill.date);
            return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });
        setBills(filtered);
    };

    const calculateTotal = () => {
        return bills.reduce((sum, bill) => sum + bill.amount, 0).toFixed(2);
    };

    const generatePDF = async () => {
        if (bills.length === 0) {
            Alert.alert('No Data', 'No bills to generate report for this month.');
            return;
        }

        const monthName = new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' });

        // Convert local images or assets if needed, but for now simple list
        // Note: Local file:// URIs for images might not render in printToFileAsync depending on platform/permissions.
        // We will list the bills without images for the report table, or assuming text base.

        const html = `
      <html>
        <head>
          <style>
            body { font-family: Helvetica, sans-serif; padding: 20px; }
            h1 { text-align: center; color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { margin-top: 20px; font-size: 20px; font-weight: bold; text-align: right; }
          </style>
        </head>
        <body>
          <h1>Monthly Bill Report</h1>
          <h3>${monthName}</h3>
          <table>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Note</th>
              <th>Amount</th>
            </tr>
            ${bills.map((bill) => `
              <tr>
                <td>${new Date(bill.date).toLocaleDateString()}</td>
                <td>${bill.category}</td>
                <td>${bill.note || '-'}</td>
                <td>${bill.amount.toFixed(2)}</td>
              </tr>
            `).join('')}
          </table>
          <div class="total">Total Spent: ${calculateTotal()}</div>
        </body>
      </html>
    `;

        try {
            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } catch (error) {
            Alert.alert('Error', 'Could not generate PDF');
            console.error(error);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.item}>
            <View style={styles.itemRow}>
                <Text style={styles.itemCategory}>{item.category}</Text>
                <Text style={styles.itemAmount}>{item.amount.toFixed(2)}</Text>
            </View>
            <Text style={styles.itemDate}>{new Date(item.date).toLocaleDateString()}</Text>
            {item.note ? <Text style={styles.itemNote}>{item.note}</Text> : null}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.monthSelector}>
                    <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.arrowButton}>
                        <Ionicons name="chevron-back" size={24} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.monthTitle}>{new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}</Text>
                    <TouchableOpacity onPress={() => changeMonth(1)} style={styles.arrowButton}>
                        <Ionicons name="chevron-forward" size={24} color="#333" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.totalText}>Total: {calculateTotal()}</Text>
            </View>

            <FlatList
                data={bills}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.emptyText}>No bills found for this month.</Text>}
            />

            <TouchableOpacity style={styles.pdfButton} onPress={generatePDF}>
                <Text style={styles.pdfButtonText}>Download Monthly Report (PDF)</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
    header: { marginBottom: 20, padding: 15, backgroundColor: 'white', borderRadius: 10, alignItems: 'center' },
    monthSelector: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    arrowButton: { padding: 10 },
    monthTitle: { fontSize: 18, color: '#333', fontWeight: 'bold', marginHorizontal: 15 },
    totalText: { fontSize: 24, fontWeight: 'bold', color: '#4CAF50' },
    list: { paddingBottom: 100 },
    item: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 10 },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
    itemCategory: { fontSize: 18, fontWeight: 'bold', color: '#555' },
    itemAmount: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
    itemDate: { color: '#888', fontSize: 12 },
    itemNote: { color: '#666', marginTop: 5, fontStyle: 'italic' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
    pdfButton: {
        position: 'absolute', bottom: 30, left: 20, right: 20,
        backgroundColor: '#ff3b30', padding: 15, borderRadius: 12, alignItems: 'center',
        elevation: 5
    },
    pdfButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});
