import { saveBill, clearBills } from './storage';

const TEST_DATA = [
    { date: '2025-12-03T10:00:00.000Z', category: 'Snacks', amount: 300.00, note: 'Chats' },
    { date: '2025-12-05T10:00:00.000Z', category: 'Coffee/Tea', amount: 100.00, note: 'Coffee' },
    { date: '2025-12-08T10:00:00.000Z', category: 'Snacks', amount: 460.00, note: 'Chats' },
    { date: '2025-12-10T13:00:00.000Z', category: 'Lunch', amount: 6017.00, note: 'Lunch (5385 Nonveg + 632 Veg)' },
    { date: '2025-12-12T10:00:00.000Z', category: 'Coffee/Tea', amount: 120.00, note: 'Coffee' },
    { date: '2025-12-16T10:00:00.000Z', category: 'Coffee/Tea', amount: 100.00, note: 'Coffee' },
    { date: '2025-12-18T10:00:00.000Z', category: 'Snacks', amount: 300.00, note: 'Chats' },
    { date: '2025-12-23T10:00:00.000Z', category: 'Snacks', amount: 480.00, note: 'Chats' },
    { date: '2025-12-24T13:00:00.000Z', category: 'Lunch', amount: 9893.00, note: 'Lunch (Bill Attached)' },
    { date: '2025-12-26T18:00:00.000Z', category: 'Birthday', amount: 1045.00, note: 'Chats/Bday(Santhosh)' },
    { date: '2025-12-28T10:00:00.000Z', category: 'Coffee/Tea', amount: 74.00, note: 'Coffee' },
    { date: '2025-12-31T13:00:00.000Z', category: 'Lunch', amount: 4176.00, note: 'Lunch (Bill Attached)' },
];

export const seedData = async () => {
    // Optional: Clear existing bills if you want a clean slate
    // await clearBills(); 

    for (const item of TEST_DATA) {
        await saveBill({
            ...item,
            imageUri: null
        });
    }
    console.log('Seeding complete');
};
