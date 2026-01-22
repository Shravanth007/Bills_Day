import AsyncStorage from '@react-native-async-storage/async-storage';

const BILLS_KEY = '@bills';
const PROFILE_KEY = '@profile';
const EVENTS_KEY = '@events';

export const saveEvent = async (event) => {
    try {
        const currentEvents = await getEvents();
        // Check if event for this date exists, if so append or replace? For simplicity, we append to list or just have one event per type per day.
        // Let's just store a flat list of events.
        const newEvents = [...currentEvents, { ...event, id: Date.now().toString() }];
        await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(newEvents));
        return true;
    } catch (e) {
        console.error('Error saving event', e);
        return false;
    }
};

export const getEvents = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(EVENTS_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Error getting events', e);
        return [];
    }
};

export const saveProfile = async (profile) => {
    try {
        await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        return true;
    } catch (e) {
        console.error('Error saving profile', e);
        return false;
    }
};

export const getProfile = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(PROFILE_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
        console.error('Error getting profile', e);
        return null;
    }
};

export const saveBill = async (bill) => {
    try {
        const existingBills = await getBills();
        const newBills = [...existingBills, { ...bill, id: Date.now().toString(), date: bill.date || new Date().toISOString() }];
        await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(newBills));
        return true;
    } catch (e) {
        console.error('Error saving bill', e);
        return false;
    }
};

export const updateBill = async (updatedBill) => {
    try {
        const existingBills = await getBills();
        const newBills = existingBills.map(bill =>
            bill.id === updatedBill.id ? updatedBill : bill
        );
        await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(newBills));
        return true;
    } catch (e) {
        console.error('Error updating bill', e);
        return false;
    }
};

export const getBills = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(BILLS_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Error getting bills', e);
        return [];
    }
};

export const clearBills = async () => {
    try {
        await AsyncStorage.removeItem(BILLS_KEY);
    } catch (e) {
        console.error(e);
    }
}
