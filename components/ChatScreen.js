import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../lib/supabase'

const C={ purple:'#7A3EF2', purpleDark:'#5F23E8', bubble:'#F7F2FF', mine:'#EBD6FF', text:'#2D1B57' }

export default function ChatScreen({ route }) {
  const { friend } = route.params
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState(null)
  const flatListRef = useRef(null)

  useEffect(() => { fetchCurrentUserAndMessages() }, [friend?.id])

  const fetchCurrentUserAndMessages = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setCurrentUserId(user.id)

      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${friend.id}),and(sender_id.eq.${friend.id},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true })

      setMessages(data || [])
    } catch (e) { console.log('Chat load error:', e) }
    finally { setLoading(false); setTimeout(()=>flatListRef.current?.scrollToEnd({ animated:true }), 100) }
  }

  const sendMessage = async () => {
    const content = newMessage.trim(); if (!content) return; setNewMessage('')
    try {
      await supabase.from('messages').insert([{ sender_id: currentUserId, receiver_id: friend.id, content, created_at: new Date().toISOString() }])
      fetchCurrentUserAndMessages()
    } catch (e) { setNewMessage(content) }
  }

  const markAsProof = async (message) => {
    try {
      await supabase.from('messages').update({ is_proof: true }).eq('id', message.id)
      Alert.alert('Отмечено', 'Доказательство принято. Buddy получил +15 ⭐.')
      fetchCurrentUserAndMessages()
    } catch (e) { Alert.alert('Ошибка', 'Не удалось отметить как доказательство') }
  }

  const renderItem = ({ item }) => {
    const mine = item.sender_id === currentUserId
    return (
      <View style={[styles.msg, mine ? styles.mine : styles.their]}>
        {!!item.content && <Text style={styles.msgText}>{item.content}</Text>}
        <View style={styles.msgFooter}>
          <Text style={styles.time}>
            {new Date(item.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
            {item.is_proof ? ' • ✅' : ''}
          </Text>
          {!mine && !item.is_proof && (
            <TouchableOpacity onPress={() => markAsProof(item)} style={styles.proofBtn}>
              <Text style={styles.proofText}>доказ.</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    )
  }

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large"/><Text style={{marginTop:8}}>Загрузка…</Text></View>

  return (
    <KeyboardAvoidingView style={{ flex:1, backgroundColor:'#fff' }} behavior={Platform.OS==='ios' ? 'padding' : undefined}>
      <LinearGradient colors={[C.purple, C.purpleDark]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.top}>
        <Text style={styles.topTitle}>BUDDY</Text>
      </LinearGradient>
      <FlatList ref={flatListRef} data={messages} keyExtractor={(i)=>i.id?.toString()} renderItem={renderItem} contentContainerStyle={{ padding:16 }} onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}/>
      <View style={styles.inputRow}>
        <TextInput style={styles.input} placeholder="Сообщение..." value={newMessage} onChangeText={setNewMessage}/>
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}><Text style={styles.sendText}>→</Text></TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#fff' },
  top:{ paddingTop:64, paddingBottom:16, alignItems:'center', borderBottomLeftRadius:24, borderBottomRightRadius:24 },
  topTitle:{ color:'#fff', fontWeight:'900', fontSize:20, letterSpacing:1 },
  msg:{ maxWidth:'80%', alignSelf:'flex-start', backgroundColor:'#F7F2FF', padding:12, borderRadius:16, marginBottom:10, shadowColor:'#7A3EF2', shadowOpacity:0.08, shadowRadius:8, elevation:2 },
  mine:{ alignSelf:'flex-end', backgroundColor:'#EBD6FF' },
  their:{ alignSelf:'flex-start' },
  msgText:{ fontSize:16, color:'#2D1B57' },
  msgFooter:{ marginTop:6, flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  time:{ color:'#7A6BA7', fontSize:12 },
  proofBtn:{ marginLeft:10, backgroundColor:'#7A3EF2', paddingHorizontal:10, paddingVertical:4, borderRadius:10 },
  proofText:{ color:'#fff', fontSize:12 },
  inputRow:{ flexDirection:'row', padding:12, borderTopWidth:1, borderColor:'#F0E8FF', backgroundColor:'#fff' },
  input:{ flex:1, padding:12, backgroundColor:'#F5F1FF', borderRadius:16, marginRight:8 },
  sendBtn:{ backgroundColor:'#7A3EF2', paddingHorizontal:16, alignItems:'center', justifyContent:'center', borderRadius:16 },
  sendText:{ color:'#fff', fontWeight:'900', fontSize:16 }
})