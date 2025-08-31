import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { getUserActiveListingsCount } from '../lib/listings';

const SCHOOL_YEARS = ['Freshman', 'Sophomore', 'Junior', 'Senior', '5+'];
const STUDENT_TYPES = ['Undergraduate', 'Graduate', 'Transfer'];

export default function ProfileScreen() {
  const router = useRouter();

  // Editable user data state
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeListingsCount, setActiveListingsCount] = useState(0);
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    schoolYear: '',
    studentType: '',
    school: '',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    joinDate: '',
    listingsCount: 0,
    messagesCount: 0,
  });

  const [editData, setEditData] = useState({
    firstName: userData.firstName,
    lastName: userData.lastName,
    schoolYear: userData.schoolYear,
    studentType: userData.studentType,
    school: userData.school,
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      // Load profile data from AsyncStorage
      const profileData = await AsyncStorage.getItem('userProfile');
      if (profileData) {
        const parsedData = JSON.parse(profileData);
        setUserData(parsedData);
        setEditData({
          firstName: parsedData.firstName,
          lastName: parsedData.lastName,
          schoolYear: parsedData.schoolYear,
          studentType: parsedData.studentType,
          school: parsedData.school,
        });
      }

      // Load active listings count from database
      const listingsResult = await getUserActiveListingsCount();
      if (listingsResult.success) {
        setActiveListingsCount(listingsResult.count || 0);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const profileSections = [
    {
      title: 'Personal Information',
      items: [
        { label: 'Full Name', value: `${userData.firstName} ${userData.lastName}` },
        { label: 'Email', value: userData.email },
        { label: 'School', value: userData.school },
        { label: 'Year', value: userData.schoolYear },
        { label: 'Student Type', value: userData.studentType },
        { label: 'Member Since', value: userData.joinDate },
      ],
    },
    {
      title: 'Activity',
      items: [
        { 
          label: 'Active Listings', 
          value: activeListingsCount.toString(),
          clickable: true,
          onPress: () => router.push('/my-listings')
        },
        { label: 'Messages', value: userData.messagesCount.toString() },
      ],
    },
  ];

  const handleEditProfile = () => {
    if (isEditing) {
      // Cancel editing
      setEditData({
        firstName: userData.firstName,
        lastName: userData.lastName,
        schoolYear: userData.schoolYear,
        studentType: userData.studentType,
        school: userData.school,
      });
      setIsEditing(false);
    } else {
      // Start editing
      setIsEditing(true);
    }
  };

  const handleSaveProfile = async () => {
    // Validate required fields
    if (!editData.firstName.trim()) {
      Alert.alert('Error', 'First name is required');
      return;
    }

    try {
      // Update user data
      const updatedData = {
        ...userData,
        firstName: editData.firstName.trim(),
        lastName: editData.lastName.trim(),
        schoolYear: editData.schoolYear,
        studentType: editData.studentType,
        school: editData.school.trim(),
      };

      setUserData(updatedData);
      
      // Save to AsyncStorage
      await AsyncStorage.setItem('userProfile', JSON.stringify(updatedData));

      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  };

  const handleSettings = () => {
    // Navigate to settings page (would be created later)
    console.log('Settings pressed');
  };

  const handleLogout = () => {
    // Handle logout logic
    console.log('Logout pressed');
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={handleSettings} style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: userData.avatar }} style={styles.avatar} />
          </View>
          <Text style={styles.name}>{userData.firstName} {userData.lastName}</Text>
          <Text style={styles.email}>{userData.email}</Text>
          <Text style={styles.schoolInfo}>{userData.schoolYear} • {userData.studentType}</Text>
          
          <View style={styles.buttonRow}>
            {isEditing ? (
              <>
                <TouchableOpacity onPress={handleEditProfile} style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSaveProfile} style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity onPress={handleEditProfile} style={styles.editButton}>
                <Ionicons name="create-outline" size={16} color="#4F46E5" />
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Editable Profile Sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.sectionContent}>
            
            {/* First Name */}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>First Name</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={editData.firstName}
                  onChangeText={(text) => setEditData(prev => ({ ...prev, firstName: text }))}
                  placeholder="First Name"
                />
              ) : (
                <Text style={styles.infoValue}>{userData.firstName}</Text>
              )}
            </View>

            {/* Last Name */}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Last Name</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={editData.lastName}
                  onChangeText={(text) => setEditData(prev => ({ ...prev, lastName: text }))}
                  placeholder="Last Name"
                />
              ) : (
                <Text style={styles.infoValue}>{userData.lastName}</Text>
              )}
            </View>

            {/* Email (Non-editable) */}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={[styles.infoValue, styles.nonEditableText]}>{userData.email}</Text>
            </View>

            {/* School */}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>School</Text>
              {isEditing ? (
                <TextInput
                  style={styles.editInput}
                  value={editData.school}
                  onChangeText={(text) => setEditData(prev => ({ ...prev, school: text }))}
                  placeholder="School Name"
                />
              ) : (
                <Text style={styles.infoValue}>{userData.school}</Text>
              )}
            </View>

            {/* School Year */}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Year</Text>
              {isEditing ? (
                <View style={styles.buttonGroup}>
                  {SCHOOL_YEARS.map((year) => (
                    <TouchableOpacity
                      key={year}
                      style={[
                        styles.optionButton,
                        editData.schoolYear === year && styles.optionButtonSelected
                      ]}
                      onPress={() => setEditData(prev => ({ ...prev, schoolYear: year }))}
                    >
                      <Text style={[
                        styles.optionText,
                        editData.schoolYear === year && styles.optionTextSelected
                      ]}>
                        {year}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <Text style={styles.infoValue}>{userData.schoolYear}</Text>
              )}
            </View>

            {/* Student Type */}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Student Type</Text>
              {isEditing ? (
                <View style={styles.buttonGroup}>
                  {STUDENT_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.optionButton,
                        editData.studentType === type && styles.optionButtonSelected
                      ]}
                      onPress={() => setEditData(prev => ({ ...prev, studentType: type }))}
                    >
                      <Text style={[
                        styles.optionText,
                        editData.studentType === type && styles.optionTextSelected
                      ]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <Text style={styles.infoValue}>{userData.studentType}</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Member Since</Text>
              <Text style={[styles.infoValue, styles.nonEditableText]}>{userData.joinDate}</Text>
            </View>
          </View>
        </View>



        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Toolbar */}
      <View style={styles.bottomToolbar}>
        <TouchableOpacity 
          style={styles.toolbarButton} 
          onPress={() => router.push('/listings')}
        >
          <Ionicons name="home-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Listings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={() => router.push('/my-listings')}
        >
          <Ionicons name="list-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>My Listings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={() => router.push('/messages')}
        >
          <Ionicons name="chatbubble-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Messages</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={() => router.push('/profile')}
        >
          <Ionicons name="person" size={24} color="#4F46E5" />
          <Text style={styles.toolbarButtonTextActive}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  settingsButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 32,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E5E7EB',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  schoolInfo: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#4F46E5',
    backgroundColor: '#FFFFFF',
    gap: 6,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#9CA3AF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 25,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  saveButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  section: {
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  sectionContent: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  clickableValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nonEditableText: {
    color: '#9CA3AF',
  },
  editInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
    textAlign: 'right',
    borderBottomWidth: 1,
    borderBottomColor: '#4F46E5',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    flex: 1,
    justifyContent: 'flex-end',
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  optionButtonSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  optionText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  actionSection: {
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  // Bottom Toolbar styles
  bottomToolbar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingBottom: 20,
    paddingTop: 12,
  },
  toolbarButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  toolbarButtonText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '500',
  },
  toolbarButtonTextActive: {
    fontSize: 12,
    color: '#4F46E5',
    marginTop: 4,
    fontWeight: '600',
  },
});
