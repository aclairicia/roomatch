import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();

  // Mock user data - in a real app, this would come from your state management/database
  const userData = {
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex.johnson@university.edu',
    schoolYear: 'Junior',
    studentType: 'Undergraduate',
    school: 'University of California',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    joinDate: 'September 2024',
    listingsCount: 2,
    messagesCount: 5,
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
        { label: 'Active Listings', value: userData.listingsCount.toString() },
        { label: 'Messages', value: userData.messagesCount.toString() },
      ],
    },
  ];

  const handleEditProfile = () => {
    // Navigate to edit profile or profile setup
    router.push('/profile-setup');
  };

  const handleSettings = () => {
    // Navigate to settings page (would be created later)
    console.log('Settings pressed');
  };

  const handleLogout = () => {
    // Handle logout logic
    console.log('Logout pressed');
  };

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
          
          <TouchableOpacity onPress={handleEditProfile} style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Sections */}
        {profileSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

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
          onPress={() => router.push('/profile')}
        >
          <Ionicons name="person" size={24} color="#4F46E5" />
          <Text style={styles.toolbarButtonTextActive}>Profile</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={() => router.push('/add-listing')}
        >
          <Ionicons name="add-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Add</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.toolbarButton}
          onPress={() => router.push('/messages')}
        >
          <Ionicons name="chatbubble-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Messages</Text>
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
  editButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#4F46E5',
    backgroundColor: '#FFFFFF',
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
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
