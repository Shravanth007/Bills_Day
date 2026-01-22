import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Dimensions, ScrollView, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getBudget, saveBudget, getBills } from '../utils/storage';

const { width } = Dimensions.get('window');

export default function BudgetScreen({ navigation }) {
  const [budget, setBudget] = useState(0);
  const [spent, setSpent] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const savedBudget = await getBudget();
    setBudget(savedBudget);
    setNewBudget(savedBudget.toString());

    const bills = await getBills();
    const now = new Date();
    const currentMonthBills = bills.filter(b => {
      const d = new Date(b.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const totalSpent = currentMonthBills.reduce((sum, b) => sum + b.amount, 0);
    setSpent(totalSpent);
  };

  const handleSaveBudget = async () => {
    const amount = parseFloat(newBudget);
    if (isNaN(amount) || amount < 0) {
      if (Platform.OS === 'web') alert('Please enter a valid amount');
      else Alert.alert('Invalid Input', 'Please enter a valid positive number');
      return;
    }
    await saveBudget(amount);
    setBudget(amount);
    setIsEditing(false);
  };

  const percentage = budget > 0 ? (spent / budget) * 100 : 0;
  const remaining = budget - spent;
  const isOverBudget = remaining < 0;

  return (
    <View style={styles.mainContainer}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
            <Ionicons name="chevron-back" size={24} color="#1a1a1a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Monthly Budget</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Budget Card */}
          <View style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <Text style={styles.budgetLabel}>Total Budget</Text>
              <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
                <MaterialCommunityIcons name="pencil-circle" size={28} color="#FFD6E8" />
              </TouchableOpacity>
            </View>

            {isEditing ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.input}
                  value={newBudget}
                  onChangeText={setNewBudget}
                  keyboardType="numeric"
                  placeholder="Enter Budget"
                  placeholderTextColor="#666"
                  autoFocus
                />
                <TouchableOpacity style={styles.saveButton} onPress={handleSaveBudget}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.budgetValue}>₹{budget.toLocaleString()}</Text>
            )}
          </View>

          {/* Progress Circle / Bar */}
          <View style={styles.statusContainer}>
            <View style={styles.progressContainer}>
              <View style={styles.progressTextRow}>
                <Text style={styles.progressLabel}>Spent</Text>
                <Text style={styles.progressLabel}>{Math.min(percentage, 100).toFixed(1)}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: isOverBudget ? '#FF4D4D' : '#FF6B9D'
                    }
                  ]}
                />
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Spent</Text>
                <Text style={[styles.statValue, { color: isOverBudget ? '#FF4D4D' : '#1a1a1a' }]}>
                  ₹{spent.toLocaleString()}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Remaining</Text>
                <Text style={[styles.statValue, { color: '#1a1a1a' }]}>
                  {remaining < 0 ? '-' : ''}₹{Math.abs(remaining).toLocaleString()}
                </Text>
              </View>
            </View>
          </View>

          {/* Insights */}
          <View style={styles.insightCard}>
            <MaterialCommunityIcons
              name={isOverBudget ? "alert-circle" : "check-circle"}
              size={32}
              color={isOverBudget ? "#FF4D4D" : "#4CAF50"}
            />
            <View style={styles.insightTextContainer}>
              <Text style={styles.insightTitle}>
                {isOverBudget ? "Budget Exceeded" : "On Track"}
              </Text>
              <Text style={styles.insightMessage}>
                {isOverBudget
                  ? `You have exceeded your budget by ₹${Math.abs(remaining).toLocaleString()}. Try to cut down on non-essential expenses.`
                  : `You have ₹${remaining.toLocaleString()} left to spend this month. Good job keeping your expenses in check!`}
              </Text>
            </View>
          </View>

        </ScrollView>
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
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f8f8f8',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  content: {
    padding: 20,
  },
  budgetCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  budgetLabel: {
    color: '#888',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '600',
  },
  budgetValue: {
    color: '#FFD6E8',
    fontSize: 42,
    fontWeight: 'bold',
  },
  editContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#333',
    color: 'white',
    padding: 12,
    borderRadius: 12,
    fontSize: 18,
  },
  saveButton: {
    backgroundColor: '#FFD6E8',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  saveButtonText: {
    color: '#1a1a1a',
    fontWeight: 'bold',
  },
  statusContainer: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  progressBarBg: {
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: '#eee',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 20,
    alignItems: 'flex-start',
    gap: 15,
  },
  insightTextContainer: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  insightMessage: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  }
});
