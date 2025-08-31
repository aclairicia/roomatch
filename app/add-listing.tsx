import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { createListing } from '../lib/listings';

const ROOM_TYPES = ['Single', 'Double'];
const RENT_TYPES = ['Sublease', 'Yearly', 'Month to Month'];
const AMENITIES_OPTIONS = ['WiFi', 'Laundry', 'Kitchen Access', 'Parking', 'AC', 'Gym Access', 'Balcony', 'Doorman'];

export default function AddListingScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [description, setDescription] = useState('');
  const [optionalNotes, setOptionalNotes] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [roomType, setRoomType] = useState('');
  const [rentType, setRentType] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [moveOutDate, setMoveOutDate] = useState('');
  const [utilityEstimate, setUtilityEstimate] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload photos.');
      return false;
    }
    return true;
  };

  const pickImages = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets) {
        const newPhotos = result.assets.map(asset => asset.uri);
        setSelectedPhotos(prev => [...prev, ...newPhotos].slice(0, 5)); // Max 5 photos
      }
    } catch (error) {
      console.error('Error picking images:', error);
      Alert.alert('Error', 'Failed to select images. Please try again.');
    }
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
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
    if (!moveInDate.trim()) {
      Alert.alert('Error', 'Please enter a move-in date');
      return;
    }

    // Validate move-out date for subleases
    if (rentType === 'Sublease' && !moveOutDate.trim()) {
      Alert.alert('Error', 'Please enter a move-out date for sublease listings');
      return;
    }

    setIsLoading(true);
    
    try {
      // Create listing data
      const listingData = {
        title: title.trim(),
        bio: bio.trim(),
        description: description.trim() || `${roomType} room available for ${rentType.toLowerCase()} in ${location.trim()}`,
        optional_notes: optionalNotes.trim(),
        price: parseFloat(price),
        location: location.trim(),
        room_type: roomType,
        rent_type: rentType,
        move_in_date: moveInDate.trim(),
        move_out_date: rentType === 'Sublease' ? moveOutDate.trim() : undefined,
        utilities_cost: utilityEstimate ? parseFloat(utilityEstimate) : 0,
        amenities: selectedAmenities,
        images: selectedPhotos.length > 0 ? selectedPhotos : [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop'
        ], // Use selected photos or fallback to default images
      };

      const result = await createListing(listingData);
      
      if (result.success) {
        // Navigate back to listings immediately and show success message
        router.push('/listings');
        
        // Show success message after navigation
        setTimeout(() => {
          Alert.alert('Success', 'Your listing has been created and is now live!');
        }, 500);
      } else {
        console.error('Failed to create listing:', result.error);
        Alert.alert('Error', result.error || 'Failed to create listing. Please try again.');
      }
    } catch (error) {
      console.error('Error creating listing:', error);
      Alert.alert('Error', 'Failed to create listing. Please try again.');
    } finally {
      setIsLoading(false);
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
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Bio/Personal Message</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Hi! I'm looking for someone to sublease... Tell potential roommates about yourself and what you're looking for."
                    placeholderTextColor="#9CA3AF"
                    value={bio}
                    onChangeText={setBio}
                    autoCapitalize="sentences"
                    autoCorrect={true}
                    multiline={true}
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Description (Optional)</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Describe your room, location, and any special features..."
                    placeholderTextColor="#9CA3AF"
                    value={description}
                    onChangeText={setDescription}
                    autoCapitalize="sentences"
                    autoCorrect={true}
                    multiline={true}
                    numberOfLines={4}
                    textAlignVertical="top"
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

              {/* Optional Notes Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Optional Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="If you're interested or have any questions, feel free to message me. I'd be happy to share more details or schedule a tour!"
                  placeholderTextColor="#9CA3AF"
                  value={optionalNotes}
                  onChangeText={setOptionalNotes}
                  autoCapitalize="sentences"
                  autoCorrect={true}
                  multiline={true}
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Photos Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Photos (Optional)</Text>
                <Text style={styles.sectionSubtitle}>Add up to 5 photos to showcase your room</Text>
                
                {/* Selected Photos */}
                {selectedPhotos.length > 0 && (
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    style={styles.photosScrollView}
                  >
                    {selectedPhotos.map((photo, index) => (
                      <View key={index} style={styles.photoContainer}>
                        <Image source={{ uri: photo }} style={styles.selectedPhoto} />
                        <TouchableOpacity 
                          style={styles.removePhotoButton}
                          onPress={() => removePhoto(index)}
                        >
                          <Ionicons name="close-circle" size={24} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                )}

                {/* Add Photos Button */}
                <TouchableOpacity 
                  style={styles.addPhotosButton}
                  onPress={pickImages}
                  disabled={selectedPhotos.length >= 5}
                >
                  <Ionicons 
                    name="camera-outline" 
                    size={24} 
                    color={selectedPhotos.length >= 5 ? "#9CA3AF" : "#4F46E5"} 
                  />
                  <Text style={[
                    styles.addPhotosText,
                    selectedPhotos.length >= 5 && styles.addPhotosTextDisabled
                  ]}>
                    {selectedPhotos.length >= 5 
                      ? 'Maximum 5 photos reached' 
                      : `Add Photos (${selectedPhotos.length}/5)`
                    }
                  </Text>
                </TouchableOpacity>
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
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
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
  textArea: {
    height: 120,
    paddingVertical: 16,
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
  // Photo upload styles
  photosScrollView: {
    marginBottom: 16,
  },
  photoContainer: {
    position: 'relative',
    marginRight: 12,
  },
  selectedPhoto: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  removePhotoButton: {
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
  addPhotosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    borderStyle: 'dashed',
    backgroundColor: '#F9FAFB',
    gap: 12,
  },
  addPhotosText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4F46E5',
  },
  addPhotosTextDisabled: {
    color: '#9CA3AF',
  },
});
