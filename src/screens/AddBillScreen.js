import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView, Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { saveBill, updateBill } from '../utils/storage';
import { validateAmount, validateDate, validateNote } from '../utils/validation';

export default function AddBillScreen({ route, navigation }) {
    const { category, existingBill } = route.params || {};
    const [amount, setAmount] = useState(existingBill ? existingBill.amount.toString() : '');
    const [note, setNote] = useState(existingBill ? existingBill.note : '');
    const [image, setImage] = useState(existingBill ? existingBill.imageUri : null);
    const [date, setDate] = useState(existingBill ? new Date(existingBill.date) : new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
        if (permissionResult.granted === false) {
            Alert.alert("Permission to access camera is required!");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 1,
        });
        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    }

    const onChangeDate = (event, selectedDate) => {
        const currentDate = selectedDate || date;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
    };

    const handleSave = async () => {
        const amountValidation = validateAmount(amount);
        if (!amountValidation.isValid) {
            Alert.alert('Validation Error', amountValidation.message);
            return;
        }

        const dateValidation = validateDate(date);
        if (!dateValidation.isValid) {
            Alert.alert('Validation Error', dateValidation.message);
            return;
        }

        const noteValidation = validateNote(note);
        if (!noteValidation.isValid) {
            Alert.alert('Validation Error', noteValidation.message);
            return;
        }

        const bill = {
            id: existingBill ? existingBill.id : undefined,
            category: category || (existingBill ? existingBill.category : 'General'),
            amount: parseFloat(amount),
            note,
            imageUri: image,
            date: date.toISOString(),
        };

        let success;
        if (existingBill) {
            console.log('Updating bill:', bill);
            success = await updateBill(bill);
        } else {
            console.log('Saving new bill:', bill);
            success = await saveBill(bill);
        }

        console.log('Save/Update success:', success);
        if (success) {
            navigation.navigate('Main', { screen: 'HomeTab' });
        } else {
            Alert.alert('Error', 'Failed to save bill');
        }

    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.categoryTitle}>{existingBill ? `Edit ${existingBill.category}` : category}</Text>

            <Text style={styles.label}>Amount</Text>
            <TextInput
                style={styles.input}
                placeholder="0.00"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
            />

            <Text style={styles.label}>Date</Text>
            <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateButton}>
                <Text style={styles.dateButtonText}>{date.toLocaleDateString()}</Text>
            </TouchableOpacity>
            {showDatePicker && Platform.OS !== 'web' && (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={date}
                    mode="date"
                    is24Hour={true}
                    display="default"
                    onChange={onChangeDate}
                />
            )}
            {showDatePicker && Platform.OS === 'web' && (
                <input
                    type="date"
                    value={date.toISOString().split('T')[0]}
                    onChange={(e) => {
                        setDate(new Date(e.target.value));
                        setShowDatePicker(false);
                    }}
                    style={{ padding: 12, fontSize: 16, borderRadius: 8, border: '1px solid #ddd', marginBottom: 20 }}
                />
            )}

            <Text style={styles.label}>Note (Optional)</Text>
            <TextInput
                style={styles.input}
                placeholder="Details..."
                value={note}
                onChangeText={setNote}
                multiline
            />

            <Text style={styles.label}>Bill Image</Text>
            <View style={styles.imageButtons}>
                <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                    <Text style={styles.imageButtonText}>Pick from Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                    <Text style={styles.imageButtonText}>Take Photo</Text>
                </TouchableOpacity>
            </View>

            {image && (
                <Image source={{ uri: image }} style={styles.previewImage} />
            )}

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>{existingBill ? 'Update Bill' : 'Save Bill'}</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: '#fff',
        flexGrow: 1,
    },
    categoryTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#FFD6E8',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 5,
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        marginBottom: 20,
        backgroundColor: '#f9f9f9',
    },
    dateButton: {
        padding: 15,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ddd'
    },
    dateButtonText: {
        fontSize: 16,
        color: '#333'
    },
    imageButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    imageButton: {
        backgroundColor: '#e1e1e1',
        padding: 10,
        borderRadius: 8,
        flex: 0.48,
        alignItems: 'center',
    },
    imageButtonText: {
        color: '#333',
        fontWeight: '500',
    },
    previewImage: {
        width: '100%',
        height: 200,
        marginBottom: 20,
        borderRadius: 10,
        resizeMode: 'cover',
    },
    saveButton: {
        backgroundColor: '#FFD6E8',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },
    saveButtonText: {
        color: '#1a1a1a',
        fontWeight: 'bold',
        fontSize: 18,
    },
});
