import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');
const cardWidth = width - 64; // Full width cards with padding

// Mock roommate profiles data
const mockRoommateProfiles = [
  {
    id: '1',
    name: 'Sarah Johnson',
    school: 'UC Berkeley',
    year: 'Junior',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face',
    bio: 'Psychology major who loves hiking and cooking! Looking for a clean, respectful roommate to share a cozy apartment near campus.',
    lifestyle: ['Early Bird', 'Social', 'Active'],
    cleanliness: 'Very Clean',
    guestPolicy: 'Occasional Guests',
    preferredGender: 'Same Gender',
    dealBreakers: ['No Smoking', 'Quiet Hours'],
  },
  {
    id: '2',
    name: 'Mike Chen',
    school: 'Stanford University',
    year: 'Senior',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    bio: 'Computer Science student who enjoys gaming and working on side projects. Chill roommate who respects personal space.',
    lifestyle: ['Night Owl', 'Studious', 'Homebody'],
    cleanliness: 'Moderately Clean',
    guestPolicy: 'Guests Welcome',
    preferredGender: 'No Preference',
    dealBreakers: ['No Parties'],
  },
  {
    id: '3',
    name: 'Emma Davis',
    school: 'UCLA',
    year: 'Sophomore',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    bio: 'Art major with a passion for sustainable living. Love to cook vegetarian meals and host small gatherings with friends.',
    lifestyle: ['Social', 'Active', 'Early Bird'],
    cleanliness: 'Very Clean',
    guestPolicy: 'Guests Welcome',
    preferredGender: 'Any Gender',
    dealBreakers: ['No Smoking', 'No Pets'],
  },
  {
    id: '4',
    name: 'David Wilson',
    school: 'USC',
    year: 'Graduate',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    bio: 'MBA student focused on studies but enjoy weekend activities. Looking for a mature, responsible roommate.',
    lifestyle: ['Studious', 'Social'],
    cleanliness: 'Very Clean',
    guestPolicy: 'Occasional Guests',
    preferredGender: 'Same Gender',
    dealBreakers: ['No Parties', 'Quiet Hours'],
  },
];

export default function RoommateSearchScreen() {
  const router = useRouter();
  const [profiles] = useState(mockRoommateProfiles);

  const renderProfileCard = ({ item }: { item: typeof mockRoommateProfiles[0] }) => (
    <View style={styles.profileCard}>
      {/* Header with Avatar and Basic Info */}
      <View style={styles.profileHeader}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{item.name}</Text>
          <Text style={styles.profileSchool}>{item.school}</Text>
          <Text style={styles.profileYear}>{item.year}</Text>
        </View>
        <TouchableOpacity style={styles.messageButton}>
          <Ionicons name="chatbubble-outline" size={20} color="#4F46E5" />
        </TouchableOpacity>
      </View>

      {/* Bio */}
      <Text style={styles.bio}>{item.bio}</Text>

      {/* Lifestyle Tags */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lifestyle</Text>
        <View style={styles.tagsContainer}>
          {item.lifestyle.map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.preferencesGrid}>
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Cleanliness</Text>
            <Text style={styles.preferenceValue}>{item.cleanliness}</Text>
          </View>
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Guests</Text>
            <Text style={styles.preferenceValue}>{item.guestPolicy}</Text>
          </View>
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Gender</Text>
            <Text style={styles.preferenceValue}>{item.preferredGender}</Text>
          </View>
        </View>
      </View>

      {/* Deal Breakers */}
      {item.dealBreakers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deal Breakers</Text>
          <View style={styles.tagsContainer}>
            {item.dealBreakers.map((dealBreaker, index) => (
              <View key={index} style={[styles.tag, styles.dealBreakerTag]}>
                <Text style={[styles.tagText, styles.dealBreakerText]}>{dealBreaker}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.passButton}>
          <Ionicons name="close" size={20} color="#EF4444" />
          <Text style={styles.passButtonText}>Pass</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.likeButton}>
          <Ionicons name="heart" size={20} color="#10B981" />
          <Text style={styles.likeButtonText}>Interested</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Roommates</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* Profiles List */}
      <FlatList
        data={profiles}
        renderItem={renderProfileCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No roommate profiles found</Text>
            <Text style={styles.emptySubtitle}>
              Check back later or adjust your preferences
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  filterButton: {
    padding: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F4F6',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  profileSchool: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  profileYear: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '500',
  },
  messageButton: {
    padding: 12,
    backgroundColor: '#EEF2FF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  bio: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#EEF2FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  tagText: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '500',
  },
  dealBreakerTag: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  dealBreakerText: {
    color: '#DC2626',
  },
  preferencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  preferenceItem: {
    flex: 1,
    minWidth: '30%',
  },
  preferenceLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 4,
  },
  preferenceValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  passButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#FEF2F2',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 8,
  },
  passButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
  },
  likeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#ECFDF5',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 8,
  },
  likeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
});
