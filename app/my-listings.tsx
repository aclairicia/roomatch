import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    Modal,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { deleteListing, getUserListings, Listing, updateListing } from '../lib/listings';

const { width } = Dimensions.get('window');
const itemWidth = (width - 72) / 2;

const ROOM_TYPES = ['Single', 'Double'];
const RENT_TYPES = ['Sublease', 'Yearly', 'Month to Month'];
const AMENITIES_OPTIONS = ['WiFi', 'Laundry', 'Kitchen Access', 'Parking', 'AC', 'Gym Access', 'Balcony', 'Doorman'];

export default function MyListingsScreen() {
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Edit form state
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    room_type: '',
    rent_type: '',
    move_in_date: '',
    move_out_date: '',
    utilities_cost: '',
    amenities: [] as string[],
  });

  useEffect(() => {
    loadMyListings();
  }, []);

  const loadMyListings = async () => {
    try {
      const result = await getUserListings();
      if (result.success && result.data) {
        setListings(result.data);
      } else {
        console.error('Failed to load user listings:', result.error);
      }
    } catch (error) {
      console.error('Error loading user listings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadMyListings();
    setIsRefreshing(false);
  };

  const handleEditListing = (listing: Listing) => {
    setSelectedListing(listing);
    setEditData({
      title: listing.title,
      description: listing.description || '',
      price: listing.price.toString(),
      location: listing.location,
      room_type: listing.room_type,
      rent_type: listing.rent_type,
      move_in_date: listing.move_in_date,
      move_out_date: listing.move_out_date || '',
      utilities_cost: listing.utilities_cost.toString(),
      amenities: [...listing.amenities],
    });
    setEditModalVisible(true);
  };

  const handleDeleteListing = (listing: Listing) => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this listing? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteListing(listing.id);
              if (result.success) {
                setListings(prev => prev.filter(l => l.id !== listing.id));
                Alert.alert('Success', 'Listing deleted successfully');
              } else {
                Alert.alert('Error', result.error || 'Failed to delete listing');
              }
            } catch (error) {
              console.error('Error deleting listing:', error);
              Alert.alert('Error', 'Failed to delete listing');
            }
          }
        }
      ]
    );
  };

  const handleSaveListing = async () => {
    if (!selectedListing) return;

    if (!editData.title.trim()) {
      Alert.alert('Error', 'Please enter a listing title');
      return;
    }
    if (!editData.price.trim()) {
      Alert.alert('Error', 'Please enter the monthly rent');
      return;
    }
    if (!editData.location.trim()) {
      Alert.alert('Error', 'Please enter the location');
      return;
    }

    setIsSaving(true);

    try {
      const updateData = {
        title: editData.title.trim(),
        description: editData.description.trim(),
        price: parseFloat(editData.price),
        location: editData.location.trim(),
        room_type: editData.room_type,
        rent_type: editData.rent_type,
        move_in_date: editData.move_in_date.trim(),
        move_out_date: editData.rent_type === 'Sublease' ? editData.move_out_date.trim() : undefined,
        utilities_cost: parseFloat(editData.utilities_cost) || 0,
        amenities: editData.amenities,
      };

      const result = await updateListing(selectedListing.id, updateData);
      
      if (result.success && result.data) {
        // Update the listing in the local state
        setListings(prev => prev.map(listing => 
          listing.id === selectedListing.id ? result.data! : listing
        ));
        setEditModalVisible(false);
        Alert.alert('Success', 'Listing updated successfully!');
      } else {
        Alert.alert('Error', result.error || 'Failed to update listing');
      }
    } catch (error) {
      console.error('Error updating listing:', error);
      Alert.alert('Error', 'Failed to update listing');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAmenityToggle = (amenity: string) => {
    setEditData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const renderListingItem = ({ item }: { item: Listing }) => (
    <View style={styles.listingCard}>
      {/* Image */}
      <Image source={{ uri: item.images[0] }} style={styles.listingImage} />
      
      {/* Content */}
      <View style={styles.listingContent}>
        <Text style={styles.listingPrice}>${item.price}/month</Text>
        <Text style={styles.listingLocation}>{item.location}</Text>
        <Text style={styles.listingRoomType}>{item.room_type}</Text>
        
        {/* Status */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, item.is_active ? styles.activeBadge : styles.inactiveBadge]}>
            <Text style={[styles.statusText, item.is_active ? styles.activeText : styles.inactiveText]}>
              {item.is_active ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => handleEditListing(item)}
          >
            <Ionicons name="create-outline" size={16} color="#4F46E5" />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]} 
            onPress={() => handleDeleteListing(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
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
        <Text style={styles.headerTitle}>My Listings</Text>
        <TouchableOpacity 
          onPress={() => router.push('/add-listing')} 
          style={styles.addButton}
        >
          <Ionicons name="add" size={24} color="#4F46E5" />
        </TouchableOpacity>
      </View>

      {/* Listings Grid */}
      <FlatList
        data={listings}
        renderItem={renderListingItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#4F46E5']}
            tintColor="#4F46E5"
          />
        }
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="home-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>
              {isLoading ? 'Loading your listings...' : 'No listings yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {isLoading 
                ? 'Please wait while we fetch your listings'
                : 'Create your first listing to get started'
              }
            </Text>
            {!isLoading && (
              <TouchableOpacity 
                style={styles.createFirstButton}
                onPress={() => router.push('/add-listing')}
              >
                <Text style={styles.createFirstButtonText}>Create Listing</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      {/* Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View style={styles.headerSpacer} />
                <Text style={styles.modalTitle}>Edit Listing</Text>
                <TouchableOpacity 
                  onPress={() => setEditModalVisible(false)} 
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Basic Info */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Basic Information</Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Title *</Text>
                  <TextInput
                    style={styles.input}
                    value={editData.title}
                    onChangeText={(text) => setEditData(prev => ({ ...prev, title: text }))}
                    placeholder="Listing title"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Description</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editData.description}
                    onChangeText={(text) => setEditData(prev => ({ ...prev, description: text }))}
                    placeholder="Describe your room..."
                    multiline={true}
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Monthly Rent ($) *</Text>
                  <TextInput
                    style={styles.input}
                    value={editData.price}
                    onChangeText={(text) => setEditData(prev => ({ ...prev, price: text }))}
                    placeholder="800"
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Location *</Text>
                  <TextInput
                    style={styles.input}
                    value={editData.location}
                    onChangeText={(text) => setEditData(prev => ({ ...prev, location: text }))}
                    placeholder="City, State"
                  />
                </View>
              </View>

              {/* Room & Lease Details */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Room & Lease Details</Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Room Type *</Text>
                  <View style={styles.optionsContainer}>
                    {ROOM_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.optionButton,
                          editData.room_type === type && styles.optionButtonSelected
                        ]}
                        onPress={() => setEditData(prev => ({ ...prev, room_type: type }))}
                      >
                        <Text style={[
                          styles.optionText,
                          editData.room_type === type && styles.optionTextSelected
                        ]}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Rent Type *</Text>
                  <View style={styles.optionsContainer}>
                    {RENT_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.optionButton,
                          editData.rent_type === type && styles.optionButtonSelected
                        ]}
                        onPress={() => setEditData(prev => ({ ...prev, rent_type: type }))}
                      >
                        <Text style={[
                          styles.optionText,
                          editData.rent_type === type && styles.optionTextSelected
                        ]}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Move-in Date *</Text>
                  <TextInput
                    style={styles.input}
                    value={editData.move_in_date}
                    onChangeText={(text) => setEditData(prev => ({ ...prev, move_in_date: text }))}
                    placeholder="MM/DD/YYYY"
                  />
                </View>

                {editData.rent_type === 'Sublease' && (
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Move-out Date *</Text>
                    <TextInput
                      style={styles.input}
                      value={editData.move_out_date}
                      onChangeText={(text) => setEditData(prev => ({ ...prev, move_out_date: text }))}
                      placeholder="MM/DD/YYYY"
                    />
                  </View>
                )}

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Utility Estimate ($)</Text>
                  <TextInput
                    style={styles.input}
                    value={editData.utilities_cost}
                    onChangeText={(text) => setEditData(prev => ({ ...prev, utilities_cost: text }))}
                    placeholder="150"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              {/* Amenities */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Amenities</Text>
                <View style={styles.amenitiesContainer}>
                  {AMENITIES_OPTIONS.map((amenity) => (
                    <TouchableOpacity
                      key={amenity}
                      style={[
                        styles.amenityButton,
                        editData.amenities.includes(amenity) && styles.amenityButtonSelected
                      ]}
                      onPress={() => handleAmenityToggle(amenity)}
                    >
                      <Text style={[
                        styles.amenityText,
                        editData.amenities.includes(amenity) && styles.amenityTextSelected
                      ]}>
                        {amenity}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Save Button */}
              <TouchableOpacity 
                style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                onPress={handleSaveListing}
                disabled={isSaving}
              >
                <Text style={styles.saveButtonText}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Bottom Toolbar */}
      <View style={styles.bottomToolbar}>
        <TouchableOpacity style={styles.toolbarButton} onPress={() => router.push('/listings')}>
          <Ionicons name="home-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Listings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.toolbarButton} onPress={() => {}}>
          <Ionicons name="list" size={24} color="#4F46E5" />
          <Text style={styles.toolbarButtonTextActive}>My Listings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.toolbarButton} onPress={() => router.push('/messages')}>
          <Ionicons name="chatbubble-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Messages</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.toolbarButton} onPress={() => router.push('/profile')}>
          <Ionicons name="person-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>Profile</Text>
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
    paddingVertical: 16,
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
  addButton: {
    padding: 8,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
  },
  listingCard: {
    width: itemWidth,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  listingImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  listingContent: {
    padding: 12,
  },
  listingPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  listingLocation: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  listingRoomType: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  statusContainer: {
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: '#D1FAE5',
  },
  inactiveBadge: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeText: {
    color: '#065F46',
  },
  inactiveText: {
    color: '#991B1B',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    gap: 4,
  },
  deleteButton: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4F46E5',
  },
  deleteButtonText: {
    color: '#EF4444',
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
    marginBottom: 24,
  },
  createFirstButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#4F46E5',
    borderRadius: 25,
  },
  createFirstButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalContent: {
    paddingHorizontal: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerSpacer: {
    width: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  section: {
    paddingVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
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
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
  },
  amenityButtonSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#EEF2FF',
  },
  amenityText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  amenityTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#4F46E5',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    marginBottom: 40,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bottomToolbar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 8,
    paddingBottom: 20,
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
