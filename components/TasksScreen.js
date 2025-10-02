import React, { useCallback, useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useFocusEffect } from '@react-navigation/native'
import { supabase } from '../lib/supabase'

export default function TasksScreen() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const channelRef = useRef(null)
  const meRef = useRef(null)

  const getMe = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser(); meRef.current = user?.id ?? null; return meRef.current
  }, [])

  const fetchTasks = useCallback(async () => {
    try {
      const me = meRef.current ?? (await getMe())
      setLoading(prev => tasks.length ? prev : true)
      const { data } = await supabase.from('tasks').select('*').or(`created_by.eq.${me},assigned_to.eq.${me}`).order('created_at', { ascending: false })
      setTasks(data ?? [])
    } catch (e) { console.error(e) }
    finally { setLoading(false); setRefreshing(false) }
  }, [getMe, tasks.length])

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchTasks() }, [fetchTasks])
  useFocusEffect(React.useCallback(() => { fetchTasks() }, [fetchTasks]))
  useEffect(() => {
    channelRef.current = supabase.channel('tasks-screen-realtime').on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, fetchTasks).subscribe()
    return () => { if (channelRef.current) { supabase.removeChannel(channelRef.current); channelRef.current = null } }
  }, [fetchTasks])

  const renderItem = ({ item }) => {
    const d = new Date(item.created_at)
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{item.title}</Text>
        {!!item.description && <Text style={styles.desc}>{item.description}</Text>}
        <Text style={styles.meta}>Статус: {item.status}</Text>
        <Text style={styles.date}>Создано: {d.toLocaleString()}</Text>
      </View>
    )
  }

  if (loading && !refreshing && tasks.length === 0) {
    return <View style={styles.loading}><ActivityIndicator /><Text style={{ marginTop: 8 }}>Загрузка…</Text></View>
  }

  return (
    <View style={{flex:1, backgroundColor:'#fff'}}>
      <LinearGradient colors={["#7A3EF2","#5F23E8"]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.headerTitle}>Today tasks</Text>
      </LinearGradient>
      <FlatList
        data={tasks}
        keyExtractor={(t) => t.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding:16, paddingBottom:24 }}
        ListEmptyComponent={<View style={{ padding: 24 }}><Text>Пока нет задач</Text></View>}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center' },
  header:{ paddingTop:80, paddingBottom:20, paddingHorizontal:20, borderBottomLeftRadius:24, borderBottomRightRadius:24 },
  headerTitle:{ color:'#fff', fontSize:24, fontWeight:'900' },
  card:{ backgroundColor:'#F7F2FF', borderRadius:18, padding:14, borderWidth:1, borderColor:'#EFE6FF', marginBottom:12 },
  title:{ fontWeight:'900', color:'#2D1B57' },
  desc:{ color:'#6A5A99', marginTop:4 },
  meta:{ marginTop:8, color:'#7A6BA7' },
  date:{ marginTop:4, fontSize:12, color:'#9A8BC4' }
})