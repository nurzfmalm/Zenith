import React, { useCallback, useState } from 'react'
import { View, Text, Image, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, RefreshControl, ScrollView } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

export default function ProfileScreen({ userData, onLogout, onRefreshProfile }) {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = useCallback(async () => {
    if (!onRefreshProfile) return
    setRefreshing(true)
    try {
      await onRefreshProfile()
    } catch (error) {
      console.log('Profile refresh error:', error)
    } finally {
      setRefreshing(false)
    }
  }, [onRefreshProfile])

  if (!userData) {
    return <View style={styles.loading}><ActivityIndicator size="large" /><Text style={{marginTop:8}}>Loading profile...</Text></View>
  }

  const handleLogout = () => {
    Alert.alert('Sign out?', 'Do you really want to leave the account?', [ { text:'Cancel', style:'cancel' }, { text:'Sign out', style:'destructive', onPress:onLogout } ])
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      refreshControl={onRefreshProfile ? <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} /> : undefined}
    >
      <LinearGradient colors={["#7A3EF2", "#5F23E8"]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </LinearGradient>
      <View style={styles.container}>
        {userData.avatar_url ? (
          <Image source={{ uri: userData.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={styles.placeholderAvatar}><Text style={styles.placeholderText}>{(userData.nickname?.[0] || userData.first_name?.[0] || '?').toUpperCase()}</Text></View>
        )}

        <Text style={styles.name}>{userData.nickname || `${userData.first_name || ''} ${userData.last_name || ''}`.trim()}</Text>
        {!!userData.bio && <Text style={styles.bio}>{userData.bio}</Text>}

        <View style={styles.statsRow}>
          <View style={styles.stat}><Text style={styles.statNum}>{userData.rating || 0}</Text><Text style={styles.statLbl}>Rating</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>{userData.streak_current || 0}</Text><Text style={styles.statLbl}>Streak</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>{userData.tasks_completed || 0}</Text><Text style={styles.statLbl}>Tasks</Text></View>
        </View>

        <Text style={styles.detail}>Hobbies: {Array.isArray(userData.hobbies) && userData.hobbies.length ? userData.hobbies.join(', ') : '—'}</Text>
        {!!userData.birth_date && <Text style={styles.detail}>Birthday: {userData.birth_date}</Text>}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}><Text style={styles.logoutButtonText}>Sign out</Text></TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#fff' },
  screen:{ flex:1, backgroundColor:'#fff' },
  scrollContent:{ paddingBottom:32 },
  header:{ paddingTop:80, paddingBottom:36, paddingHorizontal:20, borderBottomLeftRadius:32, borderBottomRightRadius:32 },
  headerTitle:{ color:'#fff', fontSize:24, fontWeight:'900' },
  container:{ flex:1, alignItems:'center', padding:20, marginTop:-20 },
  avatar:{ width:110, height:110, borderRadius:55, marginBottom:16, borderWidth:3, borderColor:'#fff' },
  placeholderAvatar:{ width:110, height:110, borderRadius:55, backgroundColor:'#9B6CFF', justifyContent:'center', alignItems:'center', marginBottom:16, borderWidth:3, borderColor:'#fff' },
  placeholderText:{ color:'#fff', fontSize:40, fontWeight:'900' },
  name:{ fontSize:24, fontWeight:'900', color:'#2D1B57' },
  bio:{ color:'#6A5A99', marginTop:6, textAlign:'center' },
  statsRow:{ flexDirection:'row', gap:12, marginTop:16 },
  stat:{ alignItems:'center', paddingHorizontal:16, paddingVertical:10, backgroundColor:'#F7F2FF', borderRadius:16, borderWidth:1, borderColor:'#EFE6FF' },
  statNum:{ fontSize:18, fontWeight:'900', color:'#2D1B57' },
  statLbl:{ color:'#7A6BA7', fontSize:12 },
  detail:{ color:'#6A5A99', marginTop:8 },
  logoutButton:{ marginTop:26, backgroundColor:'#FF3B30', paddingHorizontal:20, paddingVertical:12, borderRadius:14 },
  logoutButtonText:{ color:'#fff', fontWeight:'900' }
})
