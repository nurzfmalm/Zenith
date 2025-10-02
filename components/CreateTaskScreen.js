import React, { useState } from 'react'
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../lib/supabase'

const C={ purple:'#7A3EF2', purpleDark:'#5F23E8' }

export default function CreateTaskScreen({ route, navigation }) {
  const { friend } = route.params
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const createTask = async () => {
    if (!title.trim()) return Alert.alert('Ошибка', 'Введите название задания')
    if (!description.trim()) return Alert.alert('Ошибка', 'Введите описание задания')
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser(); if (!user) throw new Error('Не авторизован')
      await supabase.from('tasks').insert([{ title: title.trim(), description: description.trim(), created_by: user.id, assigned_to: friend.id, status: 'active', rating_increase: 15 }])
      Alert.alert('Создано', 'Задание создано для Buddy')
      navigation.goBack()
    } catch (e) { Alert.alert('Ошибка', 'Не удалось создать задание') }
    finally { setLoading(false) }
  }

  return (
    <ScrollView style={{flex:1, backgroundColor:'#fff'}} contentContainerStyle={{paddingBottom:24}}>
      <LinearGradient colors={[C.purple, C.purpleDark]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.headerTitle}>Задание для {friend.nickname || friend.first_name}</Text>
      </LinearGradient>
      <View style={styles.body}>
        <Text style={styles.label}>Название *</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Например: 20 отжиманий" />
        <Text style={styles.label}>Описание *</Text>
        <TextInput style={[styles.input, styles.textArea]} multiline value={description} onChangeText={setDescription} placeholder="Подробности задания" />
        <Text style={styles.hint}>Награда фиксированная: +15 ⭐</Text>
        <TouchableOpacity style={[styles.primary, loading && {opacity:.7}]} disabled={loading} onPress={createTask}>
          <Text style={styles.primaryText}>{loading?'Создание…':'Создать задание'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  header:{ paddingTop:80, paddingBottom:24, paddingHorizontal:20, borderBottomLeftRadius:24, borderBottomRightRadius:24 },
  headerTitle:{ color:'#fff', fontSize:22, fontWeight:'900' },
  body:{ padding:16 },
  label:{ fontSize:14, fontWeight:'800', marginBottom:6, color:'#6A5A99' },
  input:{ backgroundColor:'#F5F1FF', borderRadius:16, padding:14, marginBottom:14 },
  textArea:{ minHeight:120, textAlignVertical:'top' },
  hint:{ color:'#7A6BA7', marginBottom:16 },
  primary:{ backgroundColor:'#7A3EF2', paddingVertical:14, borderRadius:18, alignItems:'center' },
  primaryText:{ color:'#fff', fontWeight:'900' }
})