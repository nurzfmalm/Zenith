import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView, StyleSheet, ActivityIndicator, Image } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import * as ImagePicker from 'expo-image-picker'
import { supabase } from '../lib/supabase'

const HOBBIES = ['Фотография','Путешествия','Программирование','Спорт','Музыка','Кулинария','Чтение','Рисование']
const PRESET_AVATARS = ['https://i.pravatar.cc/150?img=1','https://i.pravatar.cc/150?img=2','https://i.pravatar.cc/150?img=3','https://i.pravatar.cc/150?img=4','https://i.pravatar.cc/150?img=5']

export default function RegistrationScreen({ navigation, onRegistrationComplete }) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [nickname, setNickname] = useState('')
  const [bio, setBio] = useState('')
  const [selectedHobbies, setSelectedHobbies] = useState([])
  const [age, setAge] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [image, setImage] = useState(null)
  const [preset, setPreset] = useState(null)
  const [loading, setLoading] = useState(false)

  const toggleHobby = (hobby) => setSelectedHobbies(prev => prev.includes(hobby) ? prev.filter(h=>h!==hobby) : [...prev, hobby])

  const pickImage = async () => {
    try { const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing:true, aspect:[1,1], quality:0.8 }); if (!result.canceled) { setImage(result.assets[0]); setPreset(null) } } catch (e) { Alert.alert('Ошибка', 'Не удалось выбрать фото') }
  }

  const uploadImage = async (file) => {
    const { data: { user } } = await supabase.auth.getUser()
    const fileExt = file.uri.split('.').pop()
    const fileName = `${user.id}-${Date.now()}.${fileExt}`
    const response = await fetch(file.uri)
    const arrayBuffer = await response.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    await supabase.storage.from('user_pfps').upload(fileName, uint8Array, { contentType:`image/${fileExt}`, upsert:true })
    const { data: { publicUrl } } = supabase.storage.from('user_pfps').getPublicUrl(fileName)
    return publicUrl
  }

  const completeRegistration = async () => {
    if (!nickname.trim()) return Alert.alert('Ошибка', 'Укажите никнейм')
    if (!firstName || !lastName || selectedHobbies.length === 0) return Alert.alert('Ошибка', 'Заполните обязательные поля')
    setLoading(true)
    try {
      let imageUrl = preset
      if (!imageUrl && image) imageUrl = await uploadImage(image)
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('profiles').insert([{ id: user.id, first_name: firstName, last_name: lastName, nickname: nickname.trim(), bio: bio.trim() || null, hobbies: selectedHobbies, age: age ? parseInt(age) : null, birth_date: birthDate || null, avatar_url: imageUrl, rating: 0, tasks_completed: 0, streak_current: 0, streak_best: 0, last_task_date: null, created_at: new Date() }])
      Alert.alert('Готово', 'Профиль создан'); if (onRegistrationComplete) await onRegistrationComplete()
    } catch (e) { Alert.alert('Ошибка', 'Не удалось создать профиль') }
    finally { setLoading(false) }
  }

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color="#7A3EF2" /><Text style={{marginTop:8}}>Создание профиля...</Text></View>

  return (
    <ScrollView style={{flex:1, backgroundColor:'#fff'}} contentContainerStyle={{ paddingBottom:20 }}>
      <LinearGradient colors={["#7A3EF2","#5F23E8"]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.headerTitle}>Get Started</Text>
      </LinearGradient>
      <View style={styles.body}>
        <TextInput style={styles.input} placeholder="Никнейм *" value={nickname} onChangeText={setNickname} />
        <TextInput style={styles.input} placeholder="Имя *" value={firstName} onChangeText={setFirstName} />
        <TextInput style={styles.input} placeholder="Фамилия *" value={lastName} onChangeText={setLastName} />
        <TextInput style={styles.input} placeholder="О себе (био)" value={bio} onChangeText={setBio} />

        <Text style={styles.label}>Аватар из набора (или загрузите своё):</Text>
        <View style={{ flexDirection:'row', gap:10, marginBottom:10 }}>
          {PRESET_AVATARS.map(url => (
            <TouchableOpacity key={url} onPress={() => { setPreset(url); setImage(null) }}>
              <Image source={{ uri: url }} style={[styles.preset, preset===url && { borderColor:'#7A3EF2' }]} />
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.secondaryBtn} onPress={pickImage}><Text style={styles.secondaryText}>Загрузить фото</Text></TouchableOpacity>

        <Text style={styles.label}>Выберите хобби *</Text>
        <View style={styles.hobbies}>
          {HOBBIES.map(h => (
            <TouchableOpacity key={h} style={[styles.hobby, selectedHobbies.includes(h) && styles.hobbySel]} onPress={()=>toggleHobby(h)}>
              <Text style={[styles.hobbyText, selectedHobbies.includes(h) && { color:'#fff' }]}>{h}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput style={styles.input} placeholder="Возраст" keyboardType="numeric" value={age} onChangeText={setAge} />
        <TextInput style={styles.input} placeholder="Дата рождения (ГГГГ-ММ-ДД)" value={birthDate} onChangeText={setBirthDate} />

        <TouchableOpacity style={styles.primaryBtn} onPress={completeRegistration}>
          <Text style={styles.primaryText}>Создать профиль</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  loading:{ flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#fff' },
  header:{ paddingTop:82, paddingBottom:36, paddingHorizontal:20, borderBottomLeftRadius:32, borderBottomRightRadius:32 },
  headerTitle:{ color:'#fff', fontSize:28, fontWeight:'900' },
  body:{ padding:16 },
  input:{ backgroundColor:'#F5F1FF', borderRadius:16, padding:14, marginBottom:12 },
  label:{ fontWeight:'800', marginBottom:8, marginTop:6, color:'#6A5A99' },
  hobbies:{ flexDirection:'row', flexWrap:'wrap', gap:8, marginBottom:12 },
  hobby:{ paddingHorizontal:14, paddingVertical:10, borderRadius:20, backgroundColor:'#EDE3FF' },
  hobbySel:{ backgroundColor:'#7A3EF2' },
  hobbyText:{ color:'#2D1B57' },
  primaryBtn:{ backgroundColor:'#7A3EF2', paddingVertical:14, borderRadius:18, alignItems:'center', marginTop:8 },
  primaryText:{ color:'#fff', fontWeight:'900' },
  secondaryBtn:{ backgroundColor:'#EDE3FF', paddingVertical:10, borderRadius:14, alignItems:'center', marginBottom:10 },
  secondaryText:{ color:'#2D1B57', fontWeight:'800' },
  preset:{ width:48, height:48, borderRadius:24, marginRight:6, borderWidth:2, borderColor:'transparent' }
})