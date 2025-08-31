import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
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
import { getCollegeFromEmail } from '../lib/collegeMapping';

const SCHOOL_YEARS = ['Freshman', 'Sophomore', 'Junior', 'Senior', '5+'];
const STUDENT_TYPES = ['Undergraduate', 'Graduate', 'Transfer'];
const YES_NO_OPTIONS = ['Yes', 'No'];
const GENDER_OPTIONS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];
const GENDER_PREFERENCE_OPTIONS = ['All Male', 'All Female', 'Coed'];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = params.email as string;
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [school, setSchool] = useState('');
  const [schoolYear, setSchoolYear] = useState('');
  const [studentType, setStudentType] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  
  // Optional fields
  const [pets, setPets] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [gender, setGender] = useState('');
  const [genderPreference, setGenderPreference] = useState('');
  const [requiredAmenities, setRequiredAmenities] = useState('');
  const [hasCar, setHasCar] = useState('');
  const [academicMajor, setAcademicMajor] = useState('');
  const [hometown, setHometown] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (email) {
      const college = getCollegeFromEmail(email);
      if (college) {
        setSchool(college);
      }
    }
  }, [email]);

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

  // Profile picture functions
  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload a profile picture.');
      return false;
    }
    return true;
  };

  const pickProfilePicture = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.[0]) {
        setProfilePicture(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking profile picture:', error);
      Alert.alert('Error', 'Failed to select profile picture. Please try again.');
    }
  };

  const removeProfilePicture = () => {
    setProfilePicture('');
  };

  const getDefaultAvatar = () => {
    return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face';
  };

  const handleContinue = async () => {
    console.log('handleContinue called');
    
    if (!firstName.trim()) {
      console.log('Validation failed: firstName missing');
      Alert.alert('Error', 'Please enter your first name');
      return;
    }

    if (!schoolYear) {
      console.log('Validation failed: schoolYear missing');
      Alert.alert('Error', 'Please select your school year');
      return;
    }

    if (!studentType) {
      console.log('Validation failed: studentType missing');
      Alert.alert('Error', 'Please select your student type');
      return;
    }

    console.log('All validation passed, setting loading...');
    setIsLoading(true);
    
    try {
      // Save profile data to AsyncStorage
      const profileData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email,
        school: school.trim() || 'Unknown College',
        schoolYear,
        studentType,
        avatar: profilePicture || getDefaultAvatar(),
        
        // Optional fields
        pets,
        hobbies: hobbies.trim(),
        gender,
        genderPreference,
        requiredAmenities: requiredAmenities.trim(),
        hasCar,
        academicMajor: academicMajor.trim(),
        hometown: hometown.trim(),
        
        joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        listingsCount: 0,
        messagesCount: 0,
      };

      await AsyncStorage.setItem('userProfile', JSON.stringify(profileData));
      
      console.log('Profile saved successfully, navigating...');
      
      setIsLoading(false);
      
      // Navigate directly to listings for now (simpler approach)
      console.log('About to navigate to listings...');
      
      // Use replace instead of push to prevent back navigation issues
      router.replace('/listings');
      
      // Optional: Show roommate profile option after navigation
      setTimeout(() => {
        try {
          Alert.alert(
            'Welcome to Roomatch! 🏠',
            'Would you like to create a roommate profile to connect with potential roommates? You can always do this later.',
            [
              { 
                text: 'Maybe Later', 
                style: 'cancel'
              },
              { 
                text: 'Create Now', 
                onPress: () => {
                  router.push('/roommate-profile');
                }
              }
            ]
          );
        } catch (alertError) {
          console.log('Alert not shown, but navigation completed successfully');
        }
      }, 1000); // Longer delay to ensure navigation completes
    } catch (error) {
      console.error('Error saving profile:', error);
      setIsLoading(false);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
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
            <Text style={styles.title}>Complete Your Profile</Text>
            <Text style={styles.subtitle}>Tell us a bit about yourself</Text>
          </View>

          {/* Content */}
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              {/* Profile Picture Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Profile Picture</Text>
                <View style={styles.profilePictureContainer}>
                  <View style={styles.avatarContainer}>
                    <Image 
                      source={{ uri: profilePicture || getDefaultAvatar() }} 
                      style={styles.avatar}
                    />
                    {profilePicture && (
                      <TouchableOpacity 
                        style={styles.removeAvatarButton}
                        onPress={removeProfilePicture}
                      >
                        <Ionicons name="close-circle" size={24} color="#EF4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                  <TouchableOpacity 
                    style={styles.changeAvatarButton}
                    onPress={pickProfilePicture}
                  >
                    <Ionicons name="camera-outline" size={20} color="#4F46E5" />
                    <Text style={styles.changeAvatarText}>
                      {profilePicture ? 'Change Picture' : 'Add Picture'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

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
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Last Name (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    value={lastName}
                    onChangeText={handleLastNameChange}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>School</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your school name"
                    placeholderTextColor="#9CA3AF"
                    value={school}
                    onChangeText={setSchool}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="done"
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

              {/* Optional Fields Section */}
              <View style={styles.optionalSection}>
                <Text style={styles.optionalSectionTitle}>Optional Information</Text>
                <Text style={styles.optionalSectionSubtitle}>Help others get to know you better</Text>

                {/* Pets Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Do you have pets?</Text>
                  <View style={styles.singleLineOptionsContainer}>
                    {YES_NO_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.singleLineOptionButton,
                          pets === option && styles.singleLineOptionButtonSelected
                        ]}
                        onPress={() => setPets(option)}
                      >
                        <Text style={[
                          styles.singleLineOptionText,
                          pets === option && styles.singleLineOptionTextSelected
                        ]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Hobbies Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Hobbies & Interests</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., reading, hiking, cooking, gaming..."
                    placeholderTextColor="#9CA3AF"
                    value={hobbies}
                    onChangeText={setHobbies}
                    autoCapitalize="none"
                    autoCorrect={true}
                  />
                </View>

                {/* Gender Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Gender</Text>
                  <View style={styles.singleLineOptionsContainer}>
                    {GENDER_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.singleLineOptionButton,
                          gender === option && styles.singleLineOptionButtonSelected
                        ]}
                        onPress={() => setGender(option)}
                      >
                        <Text style={[
                          styles.singleLineOptionText,
                          gender === option && styles.singleLineOptionTextSelected
                        ]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Gender Preference Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Living Preference</Text>
                  <View style={styles.singleLineOptionsContainer}>
                    {GENDER_PREFERENCE_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.singleLineOptionButton,
                          genderPreference === option && styles.singleLineOptionButtonSelected
                        ]}
                        onPress={() => setGenderPreference(option)}
                      >
                        <Text style={[
                          styles.singleLineOptionText,
                          genderPreference === option && styles.singleLineOptionTextSelected
                        ]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Required Amenities Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Required Amenities</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., WiFi, laundry, parking..."
                    placeholderTextColor="#9CA3AF"
                    value={requiredAmenities}
                    onChangeText={setRequiredAmenities}
                    autoCapitalize="none"
                    autoCorrect={true}
                  />
                </View>

                {/* Car Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Do you have a car?</Text>
                  <View style={styles.singleLineOptionsContainer}>
                    {YES_NO_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option}
                        style={[
                          styles.singleLineOptionButton,
                          hasCar === option && styles.singleLineOptionButtonSelected
                        ]}
                        onPress={() => setHasCar(option)}
                      >
                        <Text style={[
                          styles.singleLineOptionText,
                          hasCar === option && styles.singleLineOptionTextSelected
                        ]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Academic Major Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Academic Major</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Computer Science, Psychology..."
                    placeholderTextColor="#9CA3AF"
                    value={academicMajor}
                    onChangeText={setAcademicMajor}
                    autoCapitalize="words"
                    autoCorrect={true}
                  />
                </View>

                {/* Hometown Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Where are you from?</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., San Francisco, CA"
                    placeholderTextColor="#9CA3AF"
                    value={hometown}
                    onChangeText={setHometown}
                    autoCapitalize="words"
                    autoCorrect={true}
                  />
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
  profilePictureContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
  },
  removeAvatarButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  changeAvatarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#EEF2FF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    gap: 8,
  },
  changeAvatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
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
  optionalSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  optionalSectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  optionalSectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 20,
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
