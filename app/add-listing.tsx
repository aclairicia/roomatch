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

const ROOM_TYPES = ['Single', 'Double'];
const RENT_TYPES = ['Sublease', 'Yearly', 'Month to Month'];
const AMENITIES_OPTIONS = ['WiFi', 'Laundry', 'Kitchen Access', 'Parking', 'AC', 'Gym Access', 'Balcony', 'Doorman'];

export default function AddListingScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [roomType, setRoomType] = useState('');
  const [rentType, setRentType] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [moveOutDate, setMoveOutDate] = useState('');
  const [utilityEstimate, setUtilityEstimate] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a listing title');
      return;
    }
    if (!price.trim()) {
      Alert.alert('Error', 'Please enter the monthly rent');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Error', 'Please enter the location');
      return;
    }
    if (!roomType) {
      Alert.alert('Error', 'Please select a room type');
      return;
    }
    if (!rentType) {
      Alert.alert('Error', 'Please select a rent type');
      return;
    }

    setIsLoading(true);
    
    // Simulate listing creation
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert('Success', 'Your listing has been created!', [
        { text: 'OK', onPress: () => router.push('/listings') }
      ]);
    }, 1500);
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
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Create Listing</Text>
            <Text style={styles.subtitle}>Add your room to find the perfect roommate</Text>
          </View>

          {/* Content */}
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              {/* Basic Info Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Listing Title *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Cozy single room near campus"
                    placeholderTextColor="#9CA3AF"
                    value={title}
                    onChangeText={setTitle}
                    autoCapitalize="sentences"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Monthly Rent ($) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 800"
                    placeholderTextColor="#9CA3AF"
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="numeric"
                    returnKeyType="next"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Location *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Cambridge, MA"
                    placeholderTextColor="#9CA3AF"
                    value={location}
                    onChangeText={setLocation}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>
              </View>

              {/* Room Type Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Room Type</Text>
                <View style={styles.singleLineOptionsContainer}>
                  {ROOM_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.singleLineOptionButton,
                        roomType === type && styles.singleLineOptionButtonSelected
                      ]}
                      onPress={() => setRoomType(type)}
                    >
                      <Text style={[
                        styles.singleLineOptionText,
                        roomType === type && styles.singleLineOptionTextSelected
                      ]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Rent Type Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Rent Type</Text>
                <View style={styles.singleLineOptionsContainer}>
                  {RENT_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.singleLineOptionButton,
                        rentType === type && styles.singleLineOptionButtonSelected
                      ]}
                      onPress={() => setRentType(type)}
                    >
                      <Text style={[
                        styles.singleLineOptionText,
                        rentType === type && styles.singleLineOptionTextSelected
                      ]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Dates Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Availability</Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Move-in Date</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., September 1, 2024 or Available Now"
                    placeholderTextColor="#9CA3AF"
                    value={moveInDate}
                    onChangeText={setMoveInDate}
                    autoCapitalize="words"
                    returnKeyType="next"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>

                {rentType === 'Sublease' && (
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Move-out Date</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., May 15, 2025"
                      placeholderTextColor="#9CA3AF"
                      value={moveOutDate}
                      onChangeText={setMoveOutDate}
                      autoCapitalize="words"
                      returnKeyType="next"
                      onSubmitEditing={() => Keyboard.dismiss()}
                    />
                  </View>
                )}
              </View>

              {/* Utility Estimate Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Utility Cost Estimate</Text>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Monthly Utilities ($)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 120"
                    placeholderTextColor="#9CA3AF"
                    value={utilityEstimate}
                    onChangeText={setUtilityEstimate}
                    keyboardType="numeric"
                    returnKeyType="done"
                    onSubmitEditing={() => Keyboard.dismiss()}
                  />
                </View>
              </View>

              {/* Amenities Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Amenities</Text>
                <View style={styles.amenitiesContainer}>
                  {AMENITIES_OPTIONS.map((amenity) => (
                    <TouchableOpacity
                      key={amenity}
                      style={[
                        styles.amenityButton,
                        selectedAmenities.includes(amenity) && styles.amenityButtonSelected
                      ]}
                      onPress={() => handleAmenityToggle(amenity)}
                    >
                      <Text style={[
                        styles.amenityText,
                        selectedAmenities.includes(amenity) && styles.amenityTextSelected
                      ]}>
                        {amenity}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Submit Button */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              <Text style={styles.submitButtonText}>
                {isLoading ? 'Creating Listing...' : 'Create Listing'}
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
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  backText: {
    fontSize: 16,
    color: '#4F46E5',
    fontWeight: '500',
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
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  amenityButtonSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  amenityText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    textAlign: 'center',
  },
  amenityTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  buttonContainer: {
    paddingHorizontal: 32,
    paddingBottom: 50,
  },
  submitButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
