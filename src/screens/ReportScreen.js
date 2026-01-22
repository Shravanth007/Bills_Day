import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Dimensions, Modal } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getBills } from '../utils/storage';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function ReportScreen() {
    const [bills, setBills] = useState([]);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [stats, setStats] = useState({
        total: 0,
        average: 0,
        highest: 0,
        categoryData: []
    });

    // Custom Alert State
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({ title: '', message: '', icon: 'alert-circle-outline' });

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

        // Calculate Stats
        const total = filtered.reduce((sum, bill) => sum + bill.amount, 0);
        const highest = filtered.length > 0 ? Math.max(...filtered.map(b => b.amount)) : 0;
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const isCurrentMonth = new Date().getMonth() === currentMonth && new Date().getFullYear() === currentYear;
        const daysPassed = isCurrentMonth ? new Date().getDate() : daysInMonth;
        const average = daysPassed > 0 ? total / daysPassed : 0;

        // Category Breakdown
        const categoryMap = {};
        filtered.forEach(bill => {
            if (!categoryMap[bill.category]) {
                categoryMap[bill.category] = 0;
            }
            categoryMap[bill.category] += bill.amount;
        });

        const categoryData = Object.keys(categoryMap)
            .map(cat => ({
                name: cat,
                amount: categoryMap[cat],
                percentage: total > 0 ? (categoryMap[cat] / total) * 100 : 0
            }))
            .sort((a, b) => b.amount - a.amount);

        setBills(filtered.sort((a, b) => new Date(b.date) - new Date(a.date)));
        setStats({ total, average, highest, categoryData });
    };

    const showAlert = (title, message, icon = 'alert-circle-outline') => {
        setAlertConfig({ title, message, icon });
        setAlertVisible(true);
    };

    const generatePDF = async () => {
        if (bills.length === 0) {
            showAlert('No Data', 'No bills to generate report for this month.', 'file-document-remove-outline');
            return;
        }

        const monthName = new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long', year: 'numeric' });

        const html = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #FFD6E8; padding-bottom: 20px; }
            h1 { color: #1a1a1a; margin: 0; font-size: 28px; }
            h3 { color: #666; margin-top: 10px; font-weight: normal; }
            .summary-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 40px; }
            .card { background: #f9f9f9; padding: 15px; border-radius: 8px; text-align: center; }
            .card-label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; }
            .card-value { font-size: 24px; font-weight: bold; color: #1a1a1a; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { text-align: left; color: #888; font-weight: 600; padding: 12px 8px; border-bottom: 1px solid #eee; }
            td { padding: 12px 8px; border-bottom: 1px solid #f5f5f5; color: #333; }
            tr:last-child td { border-bottom: none; }
            .amount { font-weight: bold; text-align: right; }
            .total-row { margin-top: 30px; text-align: right; font-size: 24px; font-weight: bold; color: #1a1a1a; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Monthly Expense Report</h1>
            <h3>${monthName}</h3>
          </div>

          <div class="summary-grid">
            <div class="card">
              <div class="card-label">Total Spent</div>
              <div class="card-value">₹${stats.total.toFixed(2)}</div>
            </div>
            <div class="card">
              <div class="card-label">Daily Average</div>
              <div class="card-value">₹${stats.average.toFixed(2)}</div>
            </div>
            <div class="card">
              <div class="card-label">Highest Bill</div>
              <div class="card-value">₹${stats.highest.toFixed(2)}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Note</th>
                <th style="text-align: right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${bills.map((bill) => `
                <tr>
                  <td>${new Date(bill.date).toLocaleDateString()}</td>
                  <td>${bill.category}</td>
                  <td>${bill.note || '-'}</td>
                  <td class="amount">₹${bill.amount.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="total-row">
            Total: ₹${stats.total.toFixed(2)}
          </div>
        </body>
      </html>
    `;

        try {
            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } catch (error) {
            showAlert('Error', 'Could not generate PDF');
            console.error(error);
        }
    };

    const getIcon = (cat) => {
        if (cat.includes('Lunch')) return '🍽️';
        if (cat.includes('Snacks')) return '🍔';
        if (cat.includes('Coffee')) return '☕';
        if (cat.includes('Travel')) return '🚕';
        if (cat.includes('Grocery')) return '🥦';
        if (cat.includes('Birthday')) return '🎂';
        if (cat.includes('Laptop')) return '💻';
        if (cat.includes('Office')) return '🏢';
        if (cat.includes('Festival')) return '🎆';
        if (cat.includes('Electronics')) return '📱';
        return '🧾';
    };

    return (
        <View style={styles.mainContainer}>
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.iconButton}>
                        <Ionicons name="chevron-back" size={24} color="#1a1a1a" />
                    </TouchableOpacity>
                    <View style={styles.monthContainer}>
                        <Text style={styles.monthTitle}>{new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long' })}</Text>
                        <Text style={styles.yearTitle}>{currentYear}</Text>
                    </View>
                    <TouchableOpacity onPress={() => changeMonth(1)} style={styles.iconButton}>
                        <Ionicons name="chevron-forward" size={24} color="#1a1a1a" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    overScrollMode="never"
                >
                    {/* Summary Cards */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.cardsContainer}
                        decelerationRate="fast"
                        snapToInterval={width * 0.45 + 15}
                    >
                        <View style={[styles.card, styles.cardDark]}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardLabelLight}>Total Spent</Text>
                                <View style={styles.iconCircleDark}>
                                    <MaterialCommunityIcons name="wallet-outline" size={18} color="#FFD6E8" />
                                </View>
                            </View>
                            <Text style={styles.cardValueLight}>₹{stats.total.toLocaleString()}</Text>
                        </View>

                        <View style={[styles.card, styles.cardLight]}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardLabelDark}>Daily Avg</Text>
                                <View style={styles.iconCircleLight}>
                                    <MaterialCommunityIcons name="chart-line" size={18} color="#1a1a1a" />
                                </View>
                            </View>
                            <Text style={styles.cardValueDark}>₹{stats.average.toFixed(0)}</Text>
                        </View>

                        <View style={[styles.card, styles.cardLight]}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardLabelDark}>Highest</Text>
                                <View style={styles.iconCircleLight}>
                                    <MaterialCommunityIcons name="arrow-up-bold-circle-outline" size={18} color="#1a1a1a" />
                                </View>
                            </View>
                            <Text style={styles.cardValueDark}>₹{stats.highest.toLocaleString()}</Text>
                        </View>
                    </ScrollView>

                    {/* Category Breakdown */}
                    {stats.categoryData.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Spending by Category</Text>
                            {stats.categoryData.map((cat, index) => (
                                <View key={index} style={styles.categoryRow}>
                                    <View style={styles.categoryIconBg}>
                                        <Text style={{ fontSize: 18 }}>{getIcon(cat.name)}</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <View style={styles.categoryHeader}>
                                            <Text style={styles.categoryName}>{cat.name}</Text>
                                            <Text style={styles.categoryAmount}>₹{cat.amount.toLocaleString()}</Text>
                                        </View>
                                        <View style={styles.progressBarBg}>
                                            <View style={[styles.progressBarFill, { width: `${cat.percentage}%` }]} />
                                        </View>
                                        <Text style={styles.percentageText}>{cat.percentage.toFixed(1)}%</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Recent Transactions */}
                    <View style={[styles.section, { marginBottom: 100 }]}>
                        <Text style={styles.sectionTitle}>Transactions</Text>
                        {bills.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <MaterialCommunityIcons name="receipt" size={50} color="#eee" />
                                <Text style={styles.emptyText}>No transactions this month.</Text>
                            </View>
                        ) : (
                            bills.map((bill) => (
                                <View key={bill.id} style={styles.transactionItem}>
                                    <View style={styles.transactionLeft}>
                                        <View style={styles.transactionIcon}>
                                            <Text style={{ fontSize: 20 }}>{getIcon(bill.category)}</Text>
                                        </View>
                                        <View>
                                            <Text style={styles.transactionCategory}>{bill.category}</Text>
                                            <Text style={styles.transactionDate}>{new Date(bill.date).toLocaleDateString([], { day: 'numeric', month: 'short' })}</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.transactionAmount}>- ₹{bill.amount.toLocaleString()}</Text>
                                </View>
                            ))
                        )}
                    </View>
                </ScrollView>

                <TouchableOpacity style={styles.fab} onPress={generatePDF} activeOpacity={0.8}>
                    <MaterialCommunityIcons name="file-download-outline" size={22} color="white" />
                    <Text style={styles.fabText}>Export Report</Text>
                </TouchableOpacity>

                {/* Custom Alert Modal */}
                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={alertVisible}
                    onRequestClose={() => setAlertVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalIconContainer}>
                                <MaterialCommunityIcons name={alertConfig.icon} size={40} color="#FF6B9D" />
                            </View>
                            <Text style={styles.modalTitle}>{alertConfig.title}</Text>
                            <Text style={styles.modalMessage}>{alertConfig.message}</Text>
                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={() => setAlertVisible(false)}
                            >
                                <Text style={styles.modalButtonText}>OK</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    monthContainer: {
        alignItems: 'center',
    },
    monthTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1a1a1a',
        letterSpacing: 0.5,
    },
    yearTitle: {
        fontSize: 12,
        color: '#888',
        fontWeight: '500',
    },
    iconButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#f8f8f8',
    },
    scrollContent: {
        paddingBottom: 20,
    },
    cardsContainer: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 15,
    },
    card: {
        width: width * 0.45,
        padding: 16,
        borderRadius: 24,
        justifyContent: 'space-between',
        height: 110,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    cardDark: {
        backgroundColor: '#1a1a1a',
    },
    cardLight: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardLabelLight: {
        fontSize: 12,
        fontWeight: '600',
        color: '#aaa',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardLabelDark: {
        fontSize: 12,
        fontWeight: '600',
        color: '#888',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    iconCircleDark: {
        backgroundColor: 'rgba(255, 214, 232, 0.2)',
        padding: 6,
        borderRadius: 12,
    },
    iconCircleLight: {
        backgroundColor: '#f5f5f5',
        padding: 6,
        borderRadius: 12,
    },
    cardValueLight: {
        fontSize: 24,
        fontWeight: '700',
        color: '#FFD6E8',
    },
    cardValueDark: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    section: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 15,
        marginTop: 10,
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    categoryIconBg: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#f9f9f9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    categoryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
        alignItems: 'flex-end',
    },
    categoryName: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
    },
    categoryAmount: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    progressBarBg: {
        height: 6,
        backgroundColor: '#f0f0f0',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#FF6B9D',
        borderRadius: 3,
    },
    percentageText: {
        fontSize: 11,
        color: '#999',
        marginTop: 4,
        textAlign: 'right',
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f8f8f8',
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    transactionIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFF0F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    transactionCategory: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    transactionDate: {
        fontSize: 13,
        color: '#888',
        marginTop: 2,
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FF6B9D',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        marginTop: 10,
        fontSize: 14,
    },
    fab: {
        position: 'absolute',
        bottom: 25,
        alignSelf: 'center',
        backgroundColor: '#1a1a1a',
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 32,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    fabText: {
        color: 'white',
        fontWeight: '700',
        marginLeft: 8,
        fontSize: 16,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 24,
        width: '80%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalIconContainer: {
        marginBottom: 16,
        backgroundColor: '#FFF0F5',
        padding: 16,
        borderRadius: 50,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#1a1a1a',
    },
    modalMessage: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    modalButton: {
        backgroundColor: '#1a1a1a',
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
    },
    modalButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16,
    }
});
