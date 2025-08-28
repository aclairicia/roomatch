import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

const SCHOOL_YEARS = ['Freshman', 'Sophomore', 'Junior', 'Senior', '5+'];
const STUDENT_TYPES = ['Undergraduate', 'Graduate', 'Transfer'];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [schoolYear, setSchoolYear] = useState('');
  const [studentType, setStudentType] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Force capitalization for first letter of names
  const handleFirstNameChange = (text: string) => {
    if (text.length > 0) {
      const capitalizedText = text.charAt(0).toUpperCase() + text.slice(1);
      setFirstName(capitalizedText);
    } else {
      setFirstName(text);
    }
  };

  const handleLastNameChange = (text: string) => {
    if (text.length > 0) {
      const capitalizedText = text.charAt(0).toUpperCase() + text.slice(1);
      setLastName(capitalizedText);
    } else {
      setLastName(text);
    }
  };

  const handleContinue = () => {
    if (!firstName.trim()) {
      Alert.alert('Error', 'Please enter your first name');
      return;
    }

    if (!schoolYear) {
      Alert.alert('Error', 'Please select your school year');
      return;
    }

    if (!studentType) {
      Alert.alert('Error', 'Please select your student type');
      return;
    }

    setIsLoading(true);
    
    // Simulate profile creation
    setTimeout(() => {
      setIsLoading(false);
      router.push('/listings');
    }, 1000);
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
            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>Tell us a bit about yourself</Text>
          </View>

          {/* Content */}
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              {/* Name Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Name</Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>First Name *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your first name"
                    placeholderTextColor="#9CA3AF"
                    value={firstName}
                    onChangeText={handleFirstNameChange}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Last Name (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your last name"
                    placeholderTextColor="#9CA3AF"
                    value={lastName}
                    onChangeText={handleLastNameChange}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="done"
                    onSubmitEditing={Keyboard.dismiss}
                  />
                </View>
              </View>

              {/* School Year Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>School Year</Text>
                <View style={styles.singleLineOptionsContainer}>
                  {SCHOOL_YEARS.map((year) => (
                    <TouchableOpacity
                      key={year}
                      style={[
                        styles.singleLineOptionButton,
                        schoolYear === year && styles.singleLineOptionButtonSelected
                      ]}
                      onPress={() => setSchoolYear(year)}
                    >
                      <Text style={[
                        styles.singleLineOptionText,
                        schoolYear === year && styles.singleLineOptionTextSelected
                      ]}>
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Student Type Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Student Type</Text>
                <View style={styles.singleLineOptionsContainer}>
                  {STUDENT_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.singleLineOptionButton,
                        studentType === type && styles.singleLineOptionButtonSelected
                      ]}
                      onPress={() => setStudentType(type)}
                    >
                      <Text style={[
                        styles.singleLineOptionText,
                        studentType === type && styles.singleLineOptionTextSelected
                      ]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.continueButton, isLoading && styles.continueButtonDisabled]}
              onPress={handleContinue}
              disabled={isLoading}
            >
              <Text style={styles.continueButtonText}>
                {isLoading ? 'Creating Profile...' : 'Continue to Listings'}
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
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 32,
    paddingTop: 20,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    height: 56,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#1F2937',
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  optionButtonSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  horizontalOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  horizontalOptionButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    minWidth: 80,
  },
  horizontalOptionButtonSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  horizontalOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    textAlign: 'center',
  },
  horizontalOptionTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  singleLineOptionsContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  singleLineOptionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    minWidth: 60,
  },
  singleLineOptionButtonSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  singleLineOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textAlign: 'center',
  },
  singleLineOptionTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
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
  continueButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
