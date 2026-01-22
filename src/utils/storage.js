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
        console.log('Current bills count:', existingBills.length);
        const newBill = { ...bill, id: Date.now().toString(), date: bill.date || new Date().toISOString() };
        const newBills = [...existingBills, newBill];
        console.log('Saving bill:', newBill);
        await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(newBills));
        console.log('Bill saved successfully. New count:', newBills.length);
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

export const deleteBill = async (billId) => {
    try {
        const existingBills = await getBills();
        console.log('Before delete, bills:', existingBills.length);
        const newBills = existingBills.filter(bill => String(bill.id) !== String(billId));
        console.log('After delete, bills:', newBills.length);
        await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(newBills));
        console.log('Delete successful');
        return true;
    } catch (e) {
        console.error('Error deleting bill', e);
        return false;
    }
};

// --- Budget Features ---
export const saveBudget = async (amount) => {
    try {
        await AsyncStorage.setItem('user_budget', amount.toString());
        return true;
    } catch (e) {
        console.error('Error saving budget', e);
        return false;
    }
};

export const getBudget = async () => {
    try {
        const budget = await AsyncStorage.getItem('user_budget');
        return budget ? parseFloat(budget) : 0;
    } catch (e) {
        console.error('Error getting budget', e);
        return 0;
    }
};

// --- Recurring Bills Features ---
const RECURRING_KEY = 'recurring_bills';

export const getRecurringBills = async () => {
    try {
        const jsonValue = await AsyncStorage.getItem(RECURRING_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Error reading recurring bills', e);
        return [];
    }
};

export const saveRecurringBill = async (bill) => {
    try {
        const existing = await getRecurringBills();
        const newBill = { ...bill, id: Date.now().toString() };
        const updated = [newBill, ...existing];
        await AsyncStorage.setItem(RECURRING_KEY, JSON.stringify(updated));
        return true;
    } catch (e) {
        console.error('Error saving recurring bill', e);
        return false;
    }
};

export const deleteRecurringBill = async (id) => {
    try {
        const existing = await getRecurringBills();
        const updated = existing.filter(b => b.id !== id);
        await AsyncStorage.setItem(RECURRING_KEY, JSON.stringify(updated));
        return true;
    } catch (e) {
        console.error('Error deleting recurring bill', e);
        return false;
    }
};

export const clearAllData = async () => {
    try {
        await AsyncStorage.clear();
        console.log('All data cleared');
        return true;
    } catch (e) {
        console.error('Error clearing data', e);
        return false;
    }
};
