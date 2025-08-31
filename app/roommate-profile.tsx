import AsyncStorage from '@react-native-async-storage/async-storage';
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

const LIFESTYLE_OPTIONS = ['Early Bird', 'Night Owl', 'Social', 'Studious', 'Active', 'Homebody'];
const CLEANLINESS_OPTIONS = ['Very Clean', 'Moderately Clean', 'Casual'];
const GUEST_POLICY = ['Guests Welcome', 'Occasional Guests', 'No Guests'];
const PREFERRED_GENDER = ['No Preference', 'Same Gender', 'Any Gender'];

export default function RoommateProfileScreen() {
  const router = useRouter();
  const [bio, setBio] = useState('');
  const [lifestyle, setLifestyle] = useState<string[]>([]);
  const [cleanliness, setCleanliness] = useState('');
  const [guestPolicy, setGuestPolicy] = useState('');
  const [preferredGender, setPreferredGender] = useState('');
  const [dealBreakers, setDealBreakers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const DEAL_BREAKERS = ['No Pets', 'No Smoking', 'No Parties', 'Quiet Hours'];

  const toggleLifestyle = (option: string) => {
    setLifestyle(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const toggleDealBreaker = (option: string) => {
    setDealBreakers(prev => 
      prev.includes(option) 
        ? prev.filter(item => item !== option)
        : [...prev, option]
    );
  };

  const handleSave = async () => {
    if (!bio.trim()) {
      Alert.alert('Error', 'Please write a brief bio about yourself');
      return;
    }

    if (lifestyle.length === 0) {
      Alert.alert('Error', 'Please select at least one lifestyle preference');
      return;
    }

    if (!cleanliness) {
      Alert.alert('Error', 'Please select your cleanliness preference');
      return;
    }

    setIsLoading(true);

    try {
      const roommateProfile = {
        bio: bio.trim(),
        lifestyle,
        cleanliness,
        guestPolicy,
        preferredGender,
        dealBreakers,
        isLookingForRoommate: true,
        createdAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem('roommateProfile', JSON.stringify(roommateProfile));
      
      Alert.alert('Success', 'Your roommate profile has been created!', [
        { text: 'OK', onPress: () => router.push('/listings') }
      ]);
    } catch (error) {
      console.error('Error saving roommate profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Roommate Profile',
      'You can always create your roommate profile later in settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Skip', onPress: () => router.push('/listings') }
      ]
    );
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
            <Text style={styles.title}>Roommate Profile</Text>
            <Text style={styles.subtitle}>Help others get to know you better</Text>
          </View>

          {/* Content */}
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              {/* Bio Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About You</Text>
                <Text style={styles.inputLabel}>Bio *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Tell potential roommates about yourself, your hobbies, and what you're looking for in a living situation..."
                  placeholderTextColor="#9CA3AF"
                  value={bio}
                  onChangeText={setBio}
                  multiline={true}
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Lifestyle Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Lifestyle *</Text>
                <Text style={styles.sectionSubtitle}>Select all that apply</Text>
                <View style={styles.optionsContainer}>
                  {LIFESTYLE_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        lifestyle.includes(option) && styles.optionButtonSelected
                      ]}
                      onPress={() => toggleLifestyle(option)}
                    >
                      <Text style={[
                        styles.optionText,
                        lifestyle.includes(option) && styles.optionTextSelected
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Cleanliness Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Cleanliness *</Text>
                <View style={styles.optionsContainer}>
                  {CLEANLINESS_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        cleanliness === option && styles.optionButtonSelected
                      ]}
                      onPress={() => setCleanliness(option)}
                    >
                      <Text style={[
                        styles.optionText,
                        cleanliness === option && styles.optionTextSelected
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Guest Policy Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Guest Policy</Text>
                <View style={styles.optionsContainer}>
                  {GUEST_POLICY.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        guestPolicy === option && styles.optionButtonSelected
                      ]}
                      onPress={() => setGuestPolicy(option)}
                    >
                      <Text style={[
                        styles.optionText,
                        guestPolicy === option && styles.optionTextSelected
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Preferred Gender Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Preferred Roommate Gender</Text>
                <View style={styles.optionsContainer}>
                  {PREFERRED_GENDER.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        preferredGender === option && styles.optionButtonSelected
                      ]}
                      onPress={() => setPreferredGender(option)}
                    >
                      <Text style={[
                        styles.optionText,
                        preferredGender === option && styles.optionTextSelected
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Deal Breakers Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Deal Breakers</Text>
                <Text style={styles.sectionSubtitle}>What's important to you?</Text>
                <View style={styles.optionsContainer}>
                  {DEAL_BREAKERS.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        dealBreakers.includes(option) && styles.optionButtonSelected
                      ]}
                      onPress={() => toggleDealBreaker(option)}
                    >
                      <Text style={[
                        styles.optionText,
                        dealBreakers.includes(option) && styles.optionTextSelected
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.skipButton}
              onPress={handleSkip}
            >
              <Text style={styles.skipButtonText}>Skip for Now</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.saveButton, isLoading && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Text style={styles.saveButtonText}>
                {isLoading ? 'Saving...' : 'Create Profile'}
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
    paddingTop: 20,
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
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#1F2937',
  },
  textArea: {
    height: 120,
    paddingVertical: 16,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 32,
    paddingBottom: 50,
    gap: 12,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  skipButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4F46E5',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
