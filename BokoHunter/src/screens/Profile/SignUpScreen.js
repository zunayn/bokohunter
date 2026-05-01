import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { supabase, isValidTxStateEmail } from '../../../supabase';
import FloatingInput from './FloatingInput';

export default function SignUpScreen({ onSwitchToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const next = {};

    if (!name.trim()) next.name = 'Name is required.';

    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!isValidTxStateEmail(email.trim().toLowerCase())) {
      next.email = 'Must be a @txstate.edu or @students.txstate.edu email.';
    }

    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Must be at least 8 characters.';

    if (!confirmPassword) next.confirmPassword = 'Please confirm your password.';
    else if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSignUp = async () => {
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: { full_name: name.trim() },
        },
      });

      if (error) {
        setServerError(error.message);
        return;
      }

      if (data?.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            username: trimmedEmail.split('@')[0],
            display_name: name.trim(),
          });

        if (profileError) {
          console.warn('Profile insert failed:', profileError.message);
        }
      }
    } catch (e) {
      console.log('caught error:', e.message);
      setServerError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.cloud }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>

        {/* Header */}
        <View style={{ alignItems: 'center', paddingVertical: 32, gap: 8 }}>
          <View style={{
            width: 68, height: 68, borderRadius: 34,
            backgroundColor: colors.maroon,
            justifyContent: 'center', alignItems: 'center',
          }}>
            <Ionicons name="paw" size={32} color={colors.white} />
          </View>
          <Text style={{ fontSize: 28, fontWeight: '800', color: colors.maroon }}>
            BokoHunter
          </Text>
          <Text style={{ fontSize: 15, color: colors.slate, opacity: 0.6 }}>
            Create your account
          </Text>
        </View>

        {/* Fields */}
        <FloatingInput
          label="Full Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        {!!errors.name && (
          <Text style={{ color: 'red', fontSize: 12, marginBottom: 8, marginTop: -8 }}>
            {errors.name}
          </Text>
        )}

        <FloatingInput
          label="Texas State University Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        {!!errors.email && (
          <Text style={{ color: 'red', fontSize: 12, marginBottom: 8, marginTop: -8 }}>
            {errors.email}
          </Text>
        )}

        <FloatingInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {!!errors.password && (
          <Text style={{ color: 'red', fontSize: 12, marginBottom: 8, marginTop: -8 }}>
            {errors.password}
          </Text>
        )}

        <FloatingInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />
        {!!errors.confirmPassword && (
          <Text style={{ color: 'red', fontSize: 12, marginBottom: 8, marginTop: -8 }}>
            {errors.confirmPassword}
          </Text>
        )}

        {/* Server error */}
        {!!serverError && (
          <Text style={{ color: 'red', fontSize: 13, marginBottom: 8, textAlign: 'center' }}>
            {serverError}
          </Text>
        )}

        {/* Submit button */}
        <TouchableOpacity
          onPress={handleSignUp}
          disabled={loading}
          style={{
            backgroundColor: colors.gold,
            paddingVertical: 14,
            borderRadius: 52,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 8,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? (
            <ActivityIndicator color={colors.maroon} size="small" />
          ) : (
            <Text style={{ color: colors.maroon, fontWeight: '800' }}>Create Account</Text>
          )}
        </TouchableOpacity>

        {onSwitchToLogin && (
          <TouchableOpacity onPress={onSwitchToLogin} style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={{ color: colors.maroon, fontSize: 14 }}>
              Already have an account? <Text style={{ fontWeight: '800' }}>Login</Text>
            </Text>
          </TouchableOpacity>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}