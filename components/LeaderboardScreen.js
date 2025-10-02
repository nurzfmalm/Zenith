import React, { useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, RefreshControl, ActivityIndicator, Image, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useFocusEffect } from '@react-navigation/native'
import { supabase } from '../lib/supabase'

export default function LeaderboardScreen() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const channelRef = useRef(null)

  const C = { purple:'#7A3EF2', purpleDark:'#5F23E8', card:'#F7F2FF', text:'#2D1B57' }

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(prev => rows.length ? prev : true)
      const { data } = await supabase.from('leaderboard').select('*').order('rank', { ascending: true }).limit(100)
      setRows(data ?? [])
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }, [rows.length])

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchLeaderboard() }, [fetchLeaderboard])
  useFocusEffect(React.useCallback(() => { fetchLeaderboard() }, [fetchLeaderboard]))
  useEffect(() => {
    channelRef.current = supabase
      .channel('leaderboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, fetchLeaderboard)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, fetchLeaderboard)
      .subscribe()
    return () => { if (channelRef.current) supabase.removeChannel(channelRef.current) }
  }, [fetchLeaderboard])

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <LinearGradient colors={["#F7F2FF", "#FFFFFF"]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.rowCard}>
        <Text style={styles.rank}>{item.rank}</Text>
        {item.avatar_url ? (
          <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder} />
        )}
        <View style={{ flex:1 }}>
          <Text style={styles.name}>{item.display_name ?? 'User'}</Text>
          <Text style={styles.meta}>⭐ {item.rating} • 🔥 {item.streak_current} (best {item.streak_best})</Text>
        </View>
      </LinearGradient>
    </View>
  )

  if (loading && !refreshing && rows.length === 0) {
    return <View style={styles.loading}><ActivityIndicator /><Text style={{ marginTop: 8 }}>Загрузка таблицы лидеров…</Text></View>
  }

    return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[C.purple, C.purpleDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Leaderboard</Text>
      </LinearGradient>

      <FlatList
        data={rows}
        keyExtractor={(r) => String(r.id)}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 30 }}
        ListEmptyComponent={
          <View style={{ padding: 24 }}>
            <Text>Лидеры ещё не определены</Text>
          </View>
        }
      />
    </View>
  )

}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center' },
  row:{ marginBottom:12},
  rowCard:{ flexDirection:'row', alignItems:'center', padding:12, borderRadius:18, borderWidth:1, borderColor:'#EFE6FF', shadowColor:'#7A3EF2', shadowOpacity:0.08, shadowRadius:8, elevation:3 },
  rank:{ width:40, textAlign:'center', fontWeight:'900', color:'#7A3EF2' },
  avatar:{ width:40, height:40, borderRadius:20, marginRight:10 },
  avatarPlaceholder:{ width:40, height:40, borderRadius:20, marginRight:10, backgroundColor:'#E1D4FF' },
  name:{ fontWeight:'800', color:'#2D1B57' },
  meta:{ color:'#6A5A99', marginTop:2 },
  header:{ paddingTop:80, paddingBottom:20, paddingHorizontal:20, borderBottomLeftRadius:24, borderBottomRightRadius:24 },
  headerTitle:{ color:'#fff', fontSize:24, fontWeight:'900' },

})