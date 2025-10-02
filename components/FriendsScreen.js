import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, ScrollView } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../lib/supabase'

const C = { purple:'#7A3EF2', purpleDark:'#5F23E8', card:'#F7F2FF', text:'#2D1B57' }

export default function FriendsScreen({ navigation }) {
  const [buddy, setBuddy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setBuddy(null)
        return
      }
      const { data: my } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (my?.buddy_id) {
        const { data: bud } = await supabase.from('profiles').select('*').eq('id', my.buddy_id).maybeSingle()
        setBuddy(bud || null)
      } else setBuddy(null)
    } catch (e) { console.log('Buddy load error:', e) }
    finally { if (isRefresh) setRefreshing(false); else setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const onRefresh = useCallback(() => { load(true) }, [load])

  const unlinkBuddy = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('profiles').update({ buddy_id: null }).eq('id', user.id)
      setBuddy(null)
      Alert.alert('Buddy removed', 'You can link a new buddy from the "Add Buddy" tab.')
    } catch (e) { Alert.alert('Error', 'Could not unlink buddy, please try again later.') }
  }

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" /><Text style={{marginTop:8}}>Loading...</Text></View>

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <LinearGradient colors={[C.purple, C.purpleDark]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.headerTitle}>My Buddy</Text>
      </LinearGradient>

      {!buddy ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>No buddy linked at the moment.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('AddFriends')}>
            <Text style={styles.primaryText}>Add Buddy</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.contentWrap}>
          <View style={styles.card}>
            {buddy.avatar_url ? (
              <Image source={{ uri: buddy.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.placeholderAvatar}><Text style={styles.placeholderText}>{buddy.nickname?.[0] || buddy.first_name?.[0] || '?'}</Text></View>
            )}
            <View style={{ flex:1 }}>
              <Text style={styles.name}>{buddy.nickname || `${buddy.first_name ?? ''} ${buddy.last_name ?? ''}`.trim()}</Text>
              <Text style={styles.sub}>Rating: {buddy.rating || 0}   Streak: {buddy.streak_current || 0}</Text>
            </View>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor:'#7A3EF2' }]} onPress={() => navigation.navigate('Chat', { friend: buddy })}><Text style={styles.actionText}>Chat</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor:'#34C759' }]} onPress={() => navigation.navigate('CreateTask', { friend: buddy })}><Text style={styles.actionText}>Create Task</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor:'#FF3B30' }]} onPress={unlinkBuddy}><Text style={styles.actionText}>Unlink</Text></TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#fff' },
  container:{ flex:1, backgroundColor:'#fff' },
  scrollContent:{ paddingBottom:32 },
  header:{ paddingTop:80, paddingBottom:22, paddingHorizontal:20, borderBottomLeftRadius:24, borderBottomRightRadius:24 },
  headerTitle:{ color:'#fff', fontSize:24, fontWeight:'900' },
  emptyWrap:{ padding:20 },
  emptyText:{ color:'#6A5A99', marginBottom:16 },
  contentWrap:{ padding:16 },
  card:{ flexDirection:'row', alignItems:'center', backgroundColor:'#F7F2FF', borderRadius:18, padding:14, borderWidth:1, borderColor:'#EFE6FF', shadowColor:'#7A3EF2', shadowOpacity:0.08, shadowRadius:8, elevation:3 },
  avatar:{ width:64, height:64, borderRadius:32, marginRight:12 },
  placeholderAvatar:{ width:64, height:64, borderRadius:32, marginRight:12, backgroundColor:'#9B6CFF', alignItems:'center', justifyContent:'center' },
  placeholderText:{ color:'#fff', fontSize:22, fontWeight:'800' },
  name:{ fontSize:18, fontWeight:'800', color:'#2D1B57' },
  sub:{ color:'#6A5A99', marginTop:2 },
  primaryBtn:{ backgroundColor:'#7A3EF2', paddingVertical:12, paddingHorizontal:16, borderRadius:16, alignItems:'center', alignSelf:'flex-start' },
  primaryText:{ color:'#fff', fontWeight:'900' },
  actionsRow:{ flexDirection:'row', gap:10, marginTop:16 },
  actionBtn:{ flex:1, paddingVertical:12, borderRadius:14, alignItems:'center' },
  actionText:{ color:'#fff', fontWeight:'800' }
})
