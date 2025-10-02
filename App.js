
import React, { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { supabase } from './lib/supabase'
import AuthScreen from './components/AuthScreen'
import RegistrationScreen from './components/RegistrationScreen'
import ProfileScreen from './components/ProfileScreen'
import FriendsScreen from './components/FriendsScreen'
import AddFriendsScreen from './components/AddFriendsScreen'
import ChatScreen from './components/ChatScreen'
import TasksScreen from './components/TasksScreen'
import CreateTaskScreen from './components/CreateTaskScreen'
import LeaderboardScreen from './components/LeaderboardScreen'
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

const C = { purple:'#7A3EF2', purpleDark:'#5F23E8', card:'#f7f2ffff', text:'#2D1B57' }


function MainTabs({ userData, onLogout, onRefreshUser }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarActiveTintColor: C.purple,
        tabBarInactiveTintColor: C.card,
      }}
    >
      <Tab.Screen
        name="Profile"
        options={{
          tabBarLabel: 'Профиль',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="user" size={size} color={color} />
          ),
        }}
      >
        {(props) => <ProfileScreen {...props} userData={userData} onLogout={onLogout} onRefreshProfile={onRefreshUser} />}
      </Tab.Screen>

      <Tab.Screen
        name="Tasks"
        options={{
          tabBarLabel: 'Задания',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="tasks" size={size} color={color} />
          ),
        }}
      >
        {(props) => <TasksScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="Buddy"
        options={{
          tabBarLabel: 'Buddy',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="user-friends" size={size} color={color} />
          ),
        }}
      >
        {(props) => <FriendsScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="AddFriends"
        options={{
          tabBarLabel: 'Найти Buddy',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-add" size={size} color={color} />
          ),
        }}
      >
        {(props) => <AddFriendsScreen {...props} />}
      </Tab.Screen>

      <Tab.Screen
        name="Leaderboard"
        options={{
          tabBarLabel: 'Рейтинг',
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="trophy" size={size} color={color} />
          ),
        }}
      >
        {(props) => <LeaderboardScreen {...props} />}
      </Tab.Screen>
    </Tab.Navigator>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      setSession(null)
      setUserData(null)
    } catch (error) {
      console.log('Error logging out:', error)
    }
  }

  const refreshUserData = async () => {
    if (session?.user) {
      await fetchUserData()
    }
  }

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) {
          setSession(null)
        } else {
          setSession(session)
        }
      } catch (error) {
        setSession(null)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session?.user) {
      fetchUserData()
    } else {
      setUserData(null)
    }
  }, [session])

  const fetchUserData = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
      if (!error) setUserData(data)
    } catch (error) {
      console.log('Error fetching user data:', error)
    }
  }

  if (loading) {
    return (
      <View style={{ flex:1, alignItems:'center', justifyContent:'center' }}>
        <ActivityIndicator size="large" />
        <Text>Загрузка...</Text>
      </View>
    )
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!session ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : !userData ? (
          <Stack.Screen name="Registration">
            {(props) => <RegistrationScreen {...props} onRegistrationComplete={refreshUserData} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Main">
              {(props) => <MainTabs {...props} userData={userData} onLogout={handleLogout} onRefreshUser={refreshUserData} />}
            </Stack.Screen>
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="CreateTask" component={CreateTaskScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
