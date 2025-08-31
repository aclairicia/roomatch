import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { sendVerificationEmail, verifyEmailCode } from '../lib/supabase';

export default function VerificationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = params.email as string;
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    // Show success message when screen loads
    if (email) {
      Alert.alert(
        'Verification Code Sent',
        'Please check your email for a 6-digit verification code.',
        [{ text: 'OK' }]
      );
    }
  }, [email]);

  const handleDigitChange = (text: string, index: number) => {
    // Only allow single digit
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    
    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);

    // Move to next input if digit entered
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    // Handle backspace
    if (key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const getVerificationCode = () => {
    return digits.join('');
  };

  const handleContinue = async () => {
    const verificationCode = getVerificationCode();
    
    if (!verificationCode || verificationCode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit verification code');
      return;
    }

    if (!email) {
      Alert.alert('Error', 'Email not found. Please go back and try again.');
      return;
    }

    setIsLoading(true);

    try {
      console.log('Attempting to verify code:', verificationCode, 'for email:', email);
      const result = await verifyEmailCode(email, verificationCode);
      
      console.log('Verification result:', result);
      
      if (result.success) {
        console.log('Verification successful, navigating to profile-setup');
        // Navigate directly without alert
        router.push({
          pathname: '/profile-setup',
          params: { email: email }
        });
      } else {
        console.error('Verification failed:', result.error);
        Alert.alert('Invalid Code', result.error || 'The verification code is incorrect. Please try again.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      Alert.alert('Error', 'Email not found. Please go back and try again.');
      return;
    }

    setIsResending(true);

    try {
      console.log('Resending OTP to:', email);
      const result = await sendVerificationEmail(email);
      
      if (result.success) {
        Alert.alert('Code Resent', 'A new verification code has been sent to your email. Please check your inbox and spam folder.');
        // Clear the current digits to encourage fresh input
        setDigits(['', '', '', '', '', '']);
        // Focus the first input
        if (inputRefs.current[0]) {
          inputRefs.current[0].focus();
        }
      } else {
        console.error('Resend failed:', result.error);
        
        // Show more specific error messages
        let errorMessage = result.error || 'Failed to resend verification code.';
        
        if (errorMessage.includes('rate limit')) {
          errorMessage = 'Too many attempts. Please wait a few minutes before requesting another code.';
        } else if (errorMessage.includes('invalid_email')) {
          errorMessage = 'Invalid email address. Please go back and check your email.';
        }
        
        Alert.alert('Error', errorMessage);
      }
    } catch (error) {
      console.error('Resend error:', error);
      Alert.alert('Error', 'Failed to resend code. Please check your internet connection and try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Verify Email</Text>
            <Text style={styles.subtitle}>Enter the 6-digit code we sent to your email</Text>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Enter verification code</Text>
              <Text style={styles.inputDescription}>
                We've sent a 6-digit code to {email}
              </Text>
              
              <View style={styles.digitContainer}>
                {digits.map((digit, index) => (
                  <View key={index} style={styles.digitWrapper}>
                    <TextInput
                      ref={(ref) => inputRefs.current[index] = ref}
                      style={[
                        styles.digitInput,
                        digit ? styles.digitInputFilled : styles.digitInputEmpty,
                        inputRefs.current[index]?.isFocused() ? styles.digitInputFocused : null
                      ]}
                      value={digit}
                      onChangeText={(text) => handleDigitChange(text, index)}
                      onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                      keyboardType="number-pad"
                      maxLength={1}
                      textAlign="center"
                      autoCapitalize="none"
                      autoCorrect={false}
                      selectTextOnFocus={true}
                      onFocus={() => {}}
                      onBlur={() => {}}
                    />
                  </View>
                ))}
              </View>
              
              <Text style={styles.inputHint}>
                Didn't receive the code? Check your spam folder
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.continueButton, isLoading && styles.buttonDisabled]} 
              onPress={handleContinue}
              disabled={isLoading}
            >
              <Text style={styles.continueButtonText}>
                {isLoading ? 'Verifying...' : 'Continue'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.resendButton, isResending && styles.buttonDisabled]} 
              onPress={handleResendCode}
              disabled={isResending}
            >
              <Text style={styles.resendButtonText}>
                {isResending ? 'Resending...' : 'Resend Code'}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 40,
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  inputDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  digitContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 24,
    gap: 12,
  },
  digitWrapper: {
    position: 'relative',
  },
  digitInput: {
    width: 56,
    height: 64,
    borderWidth: 2,
    borderRadius: 16,
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
  },
  digitInputEmpty: {
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  digitInputFilled: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
    color: '#4F46E5',
  },
  digitInputFocused: {
    borderColor: '#4F46E5',
    backgroundColor: '#FFFFFF',
    shadowColor: '#4F46E5',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  digitPlaceholder: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
    transform: [{ translateX: -4 }, { translateY: -4 }],
  },
  inputHint: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  buttonContainer: {
    paddingHorizontal: 32,
    paddingBottom: 50,
  },
  continueButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  resendButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#4F46E5',
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  resendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4F46E5',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
