import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../lib/supabase'

const C = { purple:'#7A3EF2', purpleDark:'#5F23E8', card:'#F7F2FF', text:'#2D1B57' }

export default function AuthScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function signInWithEmail() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) Alert.alert(error.message)
    setLoading(false)
  }

  async function signUpWithEmail() {
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) Alert.alert(error.message)
    else Alert.alert('Check your email for the confirmation link!')
    setLoading(false)
  }

  return (
    <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
      <LinearGradient colors={[C.purple, C.purpleDark]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.header}>
        <Text style={styles.title}>Welcome back!</Text>
      </LinearGradient>
      <View style={styles.cardWrap}>
        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="Enter Email..." value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
          <Text style={styles.label}>Password</Text>
          <TextInput style={styles.input} placeholder="Enter Password..." value={password} onChangeText={setPassword} secureTextEntry/>
          <TouchableOpacity style={[styles.primary, loading && {opacity:.7}]} onPress={signInWithEmail} disabled={loading}>
            <Text style={styles.primaryText}>{loading?'Loading…':'Sign In'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondary} onPress={signUpWithEmail} disabled={loading}>
            <Text style={styles.secondaryText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  header:{ paddingTop:90, paddingBottom:60, alignItems:'center', borderBottomLeftRadius:36, borderBottomRightRadius:36 },
  title:{ color:'#fff', fontSize:32, fontWeight:'900' },
  cardWrap:{ marginTop:-34, paddingHorizontal:20 },
  card:{ backgroundColor:'#fff', borderRadius:24, padding:20, shadowColor:'#000', shadowOpacity:0.1, shadowRadius:16, elevation:6 },
  label:{ color:'#6A5A99', fontWeight:'700', marginTop:8 },
  input:{ backgroundColor:'#F5F1FF', borderRadius:14, padding:12, marginTop:6 },
  primary:{ backgroundColor:'#7A3EF2', paddingVertical:14, borderRadius:16, alignItems:'center', marginTop:16 },
  primaryText:{ color:'#fff', fontWeight:'900' },
  secondary:{ paddingVertical:12, borderRadius:16, alignItems:'center', marginTop:10, borderWidth:2, borderColor:'#E6DAFF' },
  secondaryText:{ color:'#7A3EF2', fontWeight:'900' }
})