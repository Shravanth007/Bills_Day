import React from 'react';
import { Text } from 'react-native';
import BillDetailsScreen from './src/screens/BillDetailsScreen';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import CategoryScreen from './src/screens/CategoryScreen';
import AddBillScreen from './src/screens/AddBillScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import ReportScreen from './src/screens/ReportScreen';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 0,
          elevation: 10,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#999',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>🏠</Text>
        }}
      />
      <Tab.Screen
        name="CategoryTab"
        component={CategoryScreen}
        options={{
          title: 'Add New',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>➕</Text>
        }}
      />
      <Tab.Screen
        name="ReportTab"
        component={ReportScreen}
        options={{
          title: 'Reports',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24, color }}>📊</Text>
        }}
      />
    </Tab.Navigator>
  );
}

const TabNav = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 0,
          elevation: 15,
          height: 72,
          paddingBottom: 9,
          paddingTop: 8,
        },
        tabBarActiveTintColor: '#44ccf9ff',
        tabBarInactiveTintColor: '#999',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: "home",
          tabBarIcon: ({ color, size }) => <AntDesign name="home" size={size} color={color} />
        }}

      />
      <Tab.Screen
        name="CategoryTab"
        component={CategoryScreen}
        options={{
          title: 'New Bill',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="category" size={size} color={color} />
        }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarScreen}
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color, size }) => <AntDesign name="calendar" size={size} color={color} />
        }}
      />
      <Tab.Screen
        name="ReportTab"
        component={ReportScreen}
        options={{
          title: 'Invoice',
          tabBarIcon: ({ color, size }) => <FontAwesome name="files-o" size={size} color={color} />
        }}
      />
    </Tab.Navigator>
  )
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{
        headerStyle: { backgroundColor: '#faf7f7ff' },
        headerTintColor: '#060505ff',
        headerTitleStyle: { fontWeight: 'medium' },
      }}>
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={MainTabNavigator} options={{ headerShown: false }} />

        {/* Keep AddBill in Stack so it covers the tabs when opened */}
        <Stack.Screen name="AddBill" component={AddBillScreen} options={{ title: 'Add Bill' }} />
        <Stack.Screen name="tab" component={TabNav} options={{ headerShown: false }} />

        {/* New Screen */}
        <Stack.Screen name="Report" component={ReportScreen} options={{ title: 'Report' }} />
        <Stack.Screen name="BillDetails" component={BillDetailsScreen} options={{ title: 'Bill Details' }} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Calendar" component={CalendarScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
