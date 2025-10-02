import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Image } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../lib/supabase'

const C = {
  purple: '#7A3EF2',
  purpleDark: '#5F23E8',
  pink: '#FF74D0',
  lav: '#C6A3FF',
  card: '#F7F2FF',
  text: '#2D1B57',
}

export default function AddFriendsScreen() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [currentUserId, setCurrentUserId] = useState(null)

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setCurrentUserId(null)
        setUsers([])
        return
      }
      setCurrentUserId(user.id)

      const { data: all } = await supabase.from('profiles').select('*').neq('id', user.id)
      setUsers(all || [])
    } catch (e) {
      console.log('AddFriends load error:', e)
    } finally {
      if (isRefresh) setRefreshing(false); else setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const onRefresh = useCallback(() => { load(true) }, [load])

  const setBuddy = async (buddyId) => {
    try {
      await supabase.from('profiles').update({ buddy_id: buddyId }).eq('id', currentUserId)
      Alert.alert('Buddy linked', 'Great choice! You can now collaborate with your new buddy.')
    } catch (e) {
      Alert.alert('Error', 'Could not link buddy, please try again later.')
    }
  }

  const renderItem = ({ item }) => (
    <View style={styles.cardWrap}>
      <LinearGradient
        colors={[C.card, '#FFFFFF']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={styles.placeholderAvatar}>
            <Text style={styles.placeholderText}>{item.first_name?.[0] || item.last_name?.[0] || '?'}</Text>
          </View>
        )}
        <View style={{ flex:1 }}>
          <Text style={styles.name}>{item.nickname || `${item.first_name ?? ''} ${item.last_name ?? ''}`.trim()}</Text>
          <Text style={styles.sub}>Rating: {item.rating || 0}   Streak: {item.streak_current || 0}</Text>
          <Text style={styles.sub}>Hobbies: {(item.hobbies && Array.isArray(item.hobbies)) ? item.hobbies.join(', ') : '—'}</Text>
        </View>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => setBuddy(item.id)}>
          <Text style={styles.primaryText}>Buddy</Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  )

  if (loading) {
    return <View style={styles.loading}><ActivityIndicator size="large"/><Text style={{color:C.text, marginTop:8}}>Loading...</Text></View>
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[C.purple, C.purpleDark]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.headerTitle}>Add Buddy</Text>
      </LinearGradient>
      <FlatList
        data={users}
        keyExtractor={(i)=>i.id}
        renderItem={renderItem}
        contentContainerStyle={{padding:16}}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No users to display right now.</Text></View>}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#fff' },
  container:{ flex:1, backgroundColor:'#fff' },
  header:{ paddingTop:64, paddingBottom:20, paddingHorizontal:20, borderBottomLeftRadius:24, borderBottomRightRadius:24, shadowColor:'#000', shadowOpacity:0.15, shadowRadius:12, elevation:6 },
  headerTitle:{ color:'#fff', fontSize:28, fontWeight:'900' },
  cardWrap:{ marginBottom:14 },
  card:{ flexDirection:'row', alignItems:'center', borderRadius:18, padding:14, shadowColor:'#7A3EF2', shadowOpacity:0.12, shadowRadius:10, elevation:3, borderWidth:1, borderColor:'#EFE6FF' },
  avatar:{ width:56, height:56, borderRadius:28, marginRight:12, borderWidth:2, borderColor:'#fff' },
  placeholderAvatar:{ width:56, height:56, borderRadius:28, marginRight:12, backgroundColor:'#9B6CFF', alignItems:'center', justifyContent:'center' },
  placeholderText:{ color:'#fff', fontWeight:'800', fontSize:18 },
  name:{ fontSize:16, fontWeight:'800', color:C.text },
  sub:{ color:'#6A5A99', marginTop:2 },
  primaryBtn:{ backgroundColor:C.purple, paddingVertical:10, paddingHorizontal:14, borderRadius:14 },
  primaryText:{ color:'#fff', fontWeight:'800' },
  empty:{ padding:24, alignItems:'center' },
  emptyText:{ color:'#6A5A99' }
})
