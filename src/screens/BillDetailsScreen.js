import React, { useLayoutEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deleteBill } from '../utils/storage';

export default function BillDetailsScreen({ route, navigation }) {
    const { bill } = route.params;
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);

    const handleDelete = () => {
        setDeleteModalVisible(true);
    };

    const performDelete = async () => {
        setDeleteModalVisible(false);
        console.log('Deleting bill with id:', bill.id);
        const success = await deleteBill(bill.id);
        console.log('Delete success:', success);
        if (success) {
            navigation.navigate('Main', { screen: 'HomeTab' });
        } else {
            // For error, we can still use Alert as it's rare
            if (Platform.OS === 'web') {
                alert('Failed to delete bill');
            } else {
                Alert.alert('Error', 'Failed to delete bill');
            }
        }
    };

    useLayoutEffect(() => {
        navigation.setOptions({
            title: 'Bill Details',
            headerRight: () => (
                <View style={{ flexDirection: 'row', marginRight: 15 }}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('AddBill', { existingBill: bill, category: bill.category })}
                        style={{ marginRight: 15 }}
                    >
                        <AntDesign name="edit" size={24} color="#1a1a1a" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDelete}>
                        <AntDesign name="delete" size={24} color="#FF6B9D" />
                    </TouchableOpacity>
                </View>
            )
        });
    }, [navigation, bill]);

    if (!bill) return null;

    return (
        <>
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
                    <Text style={styles.backButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Custom Delete Confirmation Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={deleteModalVisible}
                onRequestClose={() => setDeleteModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalIconContainer}>
                            <AntDesign name="delete" size={40} color="#FF6B9D" />
                        </View>
                        <Text style={styles.modalTitle}>Delete Bill?</Text>
                        <Text style={styles.modalMessage}>
                            Are you sure you want to delete this bill? This action cannot be undone.
                        </Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setDeleteModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.deleteButton]}
                                onPress={performDelete}
                            >
                                <Text style={styles.deleteButtonText}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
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
        color: '#FFD6E8',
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
        backgroundColor: '#FFD6E8',
        padding: 15,
        borderRadius: 12,
        alignItems: 'center'
    },
    backButtonText: {
        color: '#1a1a1a',
        fontWeight: 'bold',
        fontSize: 16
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
    modalButtons: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButton: {
        backgroundColor: '#f5f5f5',
    },
    deleteButton: {
        backgroundColor: '#FF6B9D',
    },
    cancelButtonText: {
        color: '#333',
        fontWeight: '600',
        fontSize: 16,
    },
    deleteButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16,
    }
});
