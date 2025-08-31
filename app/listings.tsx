import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { Listing as DatabaseListing, deleteListing, getAllListings } from '../lib/listings';
import { supabase } from '../lib/supabase';

const { width } = Dimensions.get('window');
const itemWidth = (width - 72) / 2; // 2 columns with more padding

const DEAL_BREAKERS = ['No Pets', 'No Smoking', 'No Parties', 'Quiet Hours'];

// Use the database listing type but extend it for UI compatibility
type Listing = DatabaseListing & {
  roomType?: string; // For backward compatibility
  utilities?: {
    electricity: number;
    water: number;
    internet: number;
    gas?: number;
  };
};

// Mock data for listings
const mockListings: Listing[] = [
  {
    id: '1',
    price: 800,
    location: 'Cambridge, MA',
    roomType: 'Single',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Cozy single room near Harvard',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access', 'Parking'],
    rentType: 'Yearly',
    moveInDate: 'September 1, 2024',
    utilities: {
      electricity: 45,
      water: 25,
      internet: 30,
      gas: 20,
    },
  },
  {
    id: '2',
    price: 650,
    location: 'Boston, MA',
    roomType: 'Double',
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1566195992011-5f6b21e539aa?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Shared double room downtown',
    amenities: ['WiFi', 'Gym Access', 'Kitchen Access'],
    rentType: 'Month to Month',
    moveInDate: 'Available Now',
    utilities: {
      electricity: 35,
      water: 20,
      internet: 25,
    },
  },
  {
    id: '3',
    price: 750,
    location: 'Somerville, MA',
    roomType: 'Single',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1571624436279-b272aff752b5?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Modern single with great view',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access', 'Balcony', 'AC'],
    rentType: 'Sublease',
    moveInDate: 'January 15, 2025',
    moveOutDate: 'May 15, 2025',
    utilities: {
      electricity: 55,
      water: 30,
      internet: 35,
      gas: 25,
    },
  },
  {
    id: '4',
    price: 550,
    location: 'Allston, MA',
    roomType: 'Double',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Affordable double room',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access'],
    rentType: 'Yearly',
    moveInDate: 'August 15, 2024',
    utilities: {
      electricity: 30,
      water: 18,
      internet: 20,
    },
  },
  {
    id: '5',
    price: 900,
    location: 'Cambridge, MA',
    roomType: 'Single',
    images: [
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Premium single near MIT',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access', 'Parking', 'AC', 'Gym Access'],
    rentType: 'Yearly',
    moveInDate: 'September 1, 2024',
    utilities: {
      electricity: 60,
      water: 35,
      internet: 40,
      gas: 30,
    },
  },
  {
    id: '6',
    price: 600,
    location: 'Brighton, MA',
    roomType: 'Double',
    images: [
      'https://images.unsplash.com/photo-1566195992011-5f6b21e539aa?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Spacious double room',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access', 'Parking'],
    rentType: 'Month to Month',
    moveInDate: 'February 1, 2025',
    utilities: {
      electricity: 40,
      water: 22,
      internet: 28,
    },
  },
  {
    id: '7',
    price: 850,
    location: 'Back Bay, MA',
    roomType: 'Single',
    images: [
      'https://images.unsplash.com/photo-1571624436279-b272aff752b5?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Luxury single in Back Bay',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access', 'AC', 'Gym Access', 'Doorman'],
    rentType: 'Sublease',
    moveInDate: 'December 1, 2024',
    moveOutDate: 'June 1, 2025',
    utilities: {
      electricity: 65,
      water: 40,
      internet: 45,
      gas: 35,
    },
  },
  {
    id: '8',
    price: 700,
    location: 'Fenway, MA',
    roomType: 'Single',
    images: [
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1571624436279-b272aff752b5?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Single room near Fenway',
    amenities: ['WiFi', 'Laundry', 'Kitchen Access', 'Balcony'],
    rentType: 'Yearly',
    moveInDate: 'August 1, 2024',
    utilities: {
      electricity: 42,
      water: 28,
      internet: 32,
      gas: 22,
    },
  },
  {
    id: '9',
    price: 500,
    location: 'Dorchester, MA',
    roomType: 'Double',
    images: [
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=400&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=400&fit=crop&crop=center'
    ],
    description: 'Budget-friendly double',
    amenities: ['WiFi', 'Kitchen Access'],
    rentType: 'Month to Month',
    moveInDate: 'Available Now',
    utilities: {
      electricity: 25,
      water: 15,
      internet: 20,
    },
  },
];

interface Filters {
  leaseTypes: string[];
  roomTypes: string[];
  priceRange: { min: number; max: number };
  amenities: string[];
  dealBreakers: string[];
}

export default function ListingsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentImageIndices, setCurrentImageIndices] = useState<{ [key: string]: number }>({});
  const [modalImageIndex, setModalImageIndex] = useState(0);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [fullScreenImageVisible, setFullScreenImageVisible] = useState(false);
  const [fullScreenImageUrl, setFullScreenImageUrl] = useState('');
  const [filters, setFilters] = useState<Filters>({
    leaseTypes: [],
    roomTypes: [],
    priceRange: { min: 0, max: 2000 },
    amenities: [],
    dealBreakers: []
  });
  const [tempFilters, setTempFilters] = useState<Filters>({
    leaseTypes: [],
    roomTypes: [],
    priceRange: { min: 0, max: 2000 },
    amenities: [],
    dealBreakers: []
  });
  const [minPriceInput, setMinPriceInput] = useState('0');
  const [maxPriceInput, setMaxPriceInput] = useState('2000');
  
  // Database state
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [savedListings, setSavedListings] = useState<string[]>([]);
  const [savedRoommates, setSavedRoommates] = useState<string[]>([]);
  
  // Navigation state
  const [activeTab, setActiveTab] = useState<'listings' | 'roommates'>('listings');

  // Load listings and current user on component mount
  useEffect(() => {
    loadListings();
    getCurrentUser();
    loadSavedItems();
  }, []);

  const getCurrentUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);
    } catch (error) {
      console.error('Error getting current user:', error);
    }
  };

  const loadSavedItems = async () => {
    try {
      const savedListingsData = await AsyncStorage.getItem('savedListings');
      const savedRoommatesData = await AsyncStorage.getItem('savedRoommates');
      
      if (savedListingsData) {
        setSavedListings(JSON.parse(savedListingsData));
      }
      if (savedRoommatesData) {
        setSavedRoommates(JSON.parse(savedRoommatesData));
      }
    } catch (error) {
      console.error('Error loading saved items:', error);
    }
  };

  const toggleSaveListing = async (listingId: string) => {
    try {
      const newSavedListings = savedListings.includes(listingId)
        ? savedListings.filter(id => id !== listingId)
        : [...savedListings, listingId];
      
      setSavedListings(newSavedListings);
      await AsyncStorage.setItem('savedListings', JSON.stringify(newSavedListings));
    } catch (error) {
      console.error('Error saving listing:', error);
    }
  };

  const toggleSaveRoommate = async (roommateId: string) => {
    try {
      const newSavedRoommates = savedRoommates.includes(roommateId)
        ? savedRoommates.filter(id => id !== roommateId)
        : [...savedRoommates, roommateId];
      
      setSavedRoommates(newSavedRoommates);
      await AsyncStorage.setItem('savedRoommates', JSON.stringify(newSavedRoommates));
    } catch (error) {
      console.error('Error saving roommate:', error);
    }
  };

  // Reload listings when screen comes into focus (when user returns from add-listing)
  useFocusEffect(
    useCallback(() => {
      loadListings();
    }, [])
  );

  const loadListings = async () => {
    try {
      const result = await getAllListings();
      if (result.success && result.data) {
        // Transform database listings to match UI expectations
        const transformedListings = result.data.map(listing => ({
          ...listing,
          roomType: listing.room_type, // Add backward compatibility
          moveInDate: listing.move_in_date,
          moveOutDate: listing.move_out_date,
          rentType: listing.rent_type as 'Sublease' | 'Yearly' | 'Month to Month',
        }));
        setListings(transformedListings);
      } else {
        console.error('Failed to load listings:', result.error);
      }
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadListings();
    setIsRefreshing(false);
  };

  const handleDeleteListing = async (listingId: string, listingTitle: string) => {
    Alert.alert(
      'Delete Listing',
      `Are you sure you want to delete "${listingTitle}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteListing(listingId);
              if (result.success) {
                // Remove the listing from local state immediately
                setListings(prev => prev.filter(listing => listing.id !== listingId));
                Alert.alert('Success', 'Listing deleted successfully');
              } else {
                Alert.alert('Error', result.error || 'Failed to delete listing');
              }
            } catch (error) {
              console.error('Error deleting listing:', error);
              Alert.alert('Error', 'Failed to delete listing. Please try again.');
            }
          }
        }
      ]
    );
  };

  const filteredListings = useMemo(() => {
    let results = listings;
    
    // Apply search filter
    if (searchQuery.trim()) {
      results = results.filter(listing =>
        listing.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        listing.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply lease type filter
    if (filters.leaseTypes.length > 0) {
      results = results.filter(listing =>
        filters.leaseTypes.includes(listing.rentType)
      );
    }
    
    // Apply room type filter
    if (filters.roomTypes.length > 0) {
      results = results.filter(listing =>
        filters.roomTypes.includes(listing.roomType)
      );
    }
    
    // Apply price range filter
    results = results.filter(listing =>
      listing.price >= filters.priceRange.min && listing.price <= filters.priceRange.max
    );
    
    // Apply amenities filter
    if (filters.amenities.length > 0) {
      results = results.filter(listing =>
        filters.amenities.every(amenity => listing.amenities.includes(amenity))
      );
    }
    
    return results;
  }, [listings, searchQuery, filters]);

  const handleListingPress = (listing: Listing) => {
    setSelectedListing(listing);
    setModalImageIndex(0);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedListing(null);
  };

  const handleImagePress = (imageUrl: string) => {
    setFullScreenImageUrl(imageUrl);
    setFullScreenImageVisible(true);
  };

  const handleCloseFullScreenImage = () => {
    setFullScreenImageVisible(false);
    setFullScreenImageUrl('');
  };

  const handleImageScroll = (listingId: string, event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / (itemWidth - 24));
    setCurrentImageIndices(prev => ({
      ...prev,
      [listingId]: currentIndex
    }));
  };

  const handleModalImageScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / (width * 0.9));
    setModalImageIndex(currentIndex);
  };

  const toggleTempFilter = (type: keyof Filters, value: string) => {
    setTempFilters(prev => {
      if (type === 'leaseTypes' || type === 'roomTypes' || type === 'amenities') {
        const currentArray = prev[type] as string[];
        const newArray = currentArray.includes(value)
          ? currentArray.filter(item => item !== value)
          : [...currentArray, value];
        return { ...prev, [type]: newArray };
      }
      return prev;
    });
  };

  const updateTempPriceRange = () => {
    const min = parseInt(minPriceInput) || 0;
    const max = parseInt(maxPriceInput) || 2000;
    setTempFilters(prev => ({ ...prev, priceRange: { min, max } }));
  };

  const openFilterModal = () => {
    setTempFilters(filters);
    setMinPriceInput(filters.priceRange.min.toString());
    setMaxPriceInput(filters.priceRange.max.toString());
    setFilterModalVisible(true);
  };

  const applyFilters = () => {
    updateTempPriceRange();
    setFilters(tempFilters);
    setFilterModalVisible(false);
  };

  const clearAllFilters = () => {
    const emptyFilters = {
      leaseTypes: [],
      roomTypes: [],
      priceRange: { min: 0, max: 2000 },
      amenities: []
    };
    setTempFilters(emptyFilters);
    setMinPriceInput('0');
    setMaxPriceInput('2000');
  };

  const removeFilter = (type: keyof Filters, value?: string) => {
    if (type === 'priceRange') {
      setFilters(prev => ({ ...prev, priceRange: { min: 0, max: 2000 } }));
    } else if (value && (type === 'leaseTypes' || type === 'roomTypes' || type === 'amenities')) {
      setFilters(prev => ({
        ...prev,
        [type]: (prev[type] as string[]).filter(item => item !== value)
      }));
    }
  };

  const getActiveFiltersCount = () => {
    return filters.leaseTypes.length + 
           filters.roomTypes.length + 
           filters.amenities.length + 
           (filters.priceRange.min > 0 || filters.priceRange.max < 2000 ? 1 : 0);
  };

  const renderListingItem = ({ item }: { item: Listing }) => {
    const currentIndex = currentImageIndices[item.id] || 0;
    
    return (
      <View style={styles.listingCard}>
        <View style={styles.listingItem}>
          <TouchableOpacity onPress={() => handleListingPress(item)}>
            <View style={styles.listingHeader}>
              <Text style={styles.listingPrice}>${item.price}/mo</Text>
              <Text style={styles.listingLocation}>{item.location}</Text>
              <Text style={styles.listingRoomType}>{item.roomType}</Text>
            </View>
          </TouchableOpacity>
          
          <View style={styles.imageContainer}>
            <ScrollView 
              horizontal 
              pagingEnabled 
              showsHorizontalScrollIndicator={false}
              style={styles.imageScroller}
              onScroll={(event) => handleImageScroll(item.id, event)}
              scrollEventThrottle={16}
            >
              {item.images.map((imageUrl, index) => (
                <TouchableOpacity 
                  key={index} 
                  onPress={() => handleListingPress(item)}
                  activeOpacity={1}
                >
                  <Image source={{ uri: imageUrl }} style={styles.listingImage} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            {/* Action buttons */}
            <View style={styles.listingActionButtons}>
              {/* Save button for all listings (except user's own) */}
              {currentUserId && item.user_id !== currentUserId && (
                <TouchableOpacity 
                  style={styles.saveButton}
                  onPress={() => toggleSaveListing(item.id)}
                >
                  <Ionicons 
                    name={savedListings.includes(item.id) ? "heart" : "heart-outline"} 
                    size={16} 
                    color={savedListings.includes(item.id) ? "#EF4444" : "#FFFFFF"} 
                  />
                </TouchableOpacity>
              )}
              
              {/* Delete button for user's own listings */}
              {currentUserId && item.user_id === currentUserId && (
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDeleteListing(item.id, item.title)}
                >
                  <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
            
            {item.images.length > 1 && (
              <View style={styles.imageIndicator}>
                <Text style={styles.imageCount}>{currentIndex + 1}/{item.images.length}</Text>
              </View>
            )}

          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>🏠 Roomatch</Text>
            <Text style={styles.headerSubtitle}>Find Your Perfect Room</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.searchButton} 
              onPress={() => setSearchModalVisible(true)}
            >
              <Ionicons name="search" size={20} color="#6B7280" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.addButton} 
              onPress={() => router.push('/add-listing')}
            >
              <Ionicons name="add" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Tab Toggle */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'listings' && styles.tabButtonActive
          ]}
          onPress={() => setActiveTab('listings')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'listings' && styles.tabTextActive
          ]}>
            Listings
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'roommates' && styles.tabButtonActive
          ]}
          onPress={() => setActiveTab('roommates')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'roommates' && styles.tabTextActive
          ]}>
            Roommate Search
          </Text>
        </TouchableOpacity>
      </View>



      {/* Filter Toolbar */}
      <View style={styles.filterToolbar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
          <TouchableOpacity 
            style={[styles.filterButton, getActiveFiltersCount() > 0 && styles.filterButtonActive]}
            onPress={openFilterModal}
          >
            <Ionicons name="options-outline" size={16} color={getActiveFiltersCount() > 0 ? '#FFFFFF' : '#6B7280'} />
            <Text style={[styles.filterButtonText, getActiveFiltersCount() > 0 && styles.filterButtonTextActive]}>
              Filters
              {getActiveFiltersCount() > 0 && ` (${getActiveFiltersCount()})`}
            </Text>
          </TouchableOpacity>

          {filters.leaseTypes.map(type => (
            <TouchableOpacity 
              key={`lease-${type}`}
              style={styles.activeFilterChip}
              onPress={() => removeFilter('leaseTypes', type)}
            >
              <Text style={styles.activeFilterText}>{type}</Text>
              <Ionicons name="close" size={14} color="#4F46E5" />
            </TouchableOpacity>
          ))}

          {filters.roomTypes.map(type => (
            <TouchableOpacity 
              key={`room-${type}`}
              style={styles.activeFilterChip}
              onPress={() => removeFilter('roomTypes', type)}
            >
              <Text style={styles.activeFilterText}>{type}</Text>
              <Ionicons name="close" size={14} color="#4F46E5" />
            </TouchableOpacity>
          ))}

          {filters.amenities.map(amenity => (
            <TouchableOpacity 
              key={`amenity-${amenity}`}
              style={styles.activeFilterChip}
              onPress={() => removeFilter('amenities', amenity)}
            >
              <Text style={styles.activeFilterText}>{amenity}</Text>
              <Ionicons name="close" size={14} color="#4F46E5" />
            </TouchableOpacity>
          ))}

          {(filters.priceRange.min > 0 || filters.priceRange.max < 2000) && (
            <TouchableOpacity 
              style={styles.activeFilterChip}
              onPress={() => removeFilter('priceRange')}
            >
              <Text style={styles.activeFilterText}>
                ${filters.priceRange.min}-${filters.priceRange.max}
              </Text>
              <Ionicons name="close" size={14} color="#4F46E5" />
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>



      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {filteredListings.length} room{filteredListings.length !== 1 ? 's' : ''} available
        </Text>
      </View>

      {/* Content based on active tab */}
      {activeTab === 'listings' ? (
        /* Listings Grid */
        <FlatList
          data={filteredListings}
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
                {isLoading ? 'Loading listings...' : 'No listings found'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {isLoading 
                  ? 'Please wait while we fetch the latest listings'
                  : 'Try adjusting your search or filters'
                }
              </Text>
            </View>
          )}
        />
      ) : (
        /* Roommate Search */
        <View style={styles.roommateSearchContainer}>
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>Roommate Search</Text>
            <Text style={styles.emptySubtitle}>
              Connect with potential roommates who share your lifestyle and preferences
            </Text>
            <TouchableOpacity 
              style={styles.exploreButton}
              onPress={() => router.push('/roommate-search')}
            >
              <Text style={styles.exploreButtonText}>Explore Roommates</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Listing Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedListing && (
              <>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <View style={styles.headerSpacer} />
                  <Text style={styles.modalTitle}>Room Details</Text>
                  <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color="#6B7280" />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Images */}
                  <View style={styles.modalImageContainer}>
                    <ScrollView 
                      horizontal 
                      pagingEnabled 
                      showsHorizontalScrollIndicator={false}
                      onScroll={handleModalImageScroll}
                      scrollEventThrottle={16}
                    >
                      {selectedListing.images.map((imageUrl, index) => (
                        <TouchableOpacity key={index} onPress={() => handleImagePress(imageUrl)} activeOpacity={0.9}>
                          <Image source={{ uri: imageUrl }} style={styles.modalImage} />
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                    {selectedListing.images.length > 1 && (
                      <View style={styles.modalImageIndicator}>
                        <Text style={styles.modalImageCount}>{modalImageIndex + 1}/{selectedListing.images.length}</Text>
                      </View>
                    )}
                  </View>
                  
                  {/* Basic Info */}
                  <View style={styles.modalInfo}>
                    <Text style={styles.modalPrice}>${selectedListing.price}/month</Text>
                    <Text style={styles.modalLocation}>{selectedListing.location}</Text>
                    <Text style={styles.modalDescription}>{selectedListing.description}</Text>
                    <Text style={styles.modalRoomType}>{selectedListing.roomType} Room</Text>
                  </View>

                  {/* Rent Type */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Rent Type</Text>
                    <View style={styles.rentTypeTag}>
                      <Text style={styles.rentTypeText}>{selectedListing.rentType}</Text>
                    </View>
                  </View>

                  {/* Move In/Out Dates */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Availability</Text>
                    <View style={styles.dateContainer}>
                      <Text style={styles.dateLabel}>Move In:</Text>
                      <Text style={styles.dateValue}>{selectedListing.moveInDate}</Text>
                    </View>
                    {selectedListing.moveOutDate && (
                      <View style={styles.dateContainer}>
                        <Text style={styles.dateLabel}>Move Out:</Text>
                        <Text style={styles.dateValue}>{selectedListing.moveOutDate}</Text>
                      </View>
                    )}
                  </View>

                  {/* Utility Cost Estimate */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Utility Cost Estimate</Text>
                    <View style={styles.utilitySimpleContainer}>
                      <Text style={styles.utilityTotalValue}>
                        ${selectedListing.utilities_cost || 0}/month
                      </Text>
                      <Text style={styles.utilityNote}>
                        Estimated monthly utilities cost
                      </Text>
                    </View>
                  </View>

                  {/* Amenities */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Amenities</Text>
                    <View style={styles.amenitiesContainer}>
                      {selectedListing.amenities.map((amenity, index) => (
                        <View key={index} style={styles.amenityTag}>
                          <Text style={styles.amenityText}>{amenity}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Filter Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={filterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.filterModalContainer}
            >
              <View style={styles.filterModalContent}>
                {/* Modal Header with Drag Indicator */}
                <View style={styles.modalHeader}>
                  <View style={styles.dragIndicator} />
                  <View style={styles.modalHeaderRow}>
                    <View style={styles.headerSpacer} />
                    <Text style={styles.modalTitle}>Filters</Text>
                    <TouchableOpacity onPress={() => setFilterModalVisible(false)} style={styles.closeButton}>
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} style={styles.filterModalScroll}>
                  {/* Price Range Filter - First */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Price Range</Text>
                    <View style={styles.priceInputsContainer}>
                      <View style={styles.priceInputWrapper}>
                        <Text style={styles.priceInputLabel}>Min Price</Text>
                        <TextInput
                          style={styles.priceInput}
                          placeholder="0"
                          placeholderTextColor="#9CA3AF"
                          value={minPriceInput}
                          onChangeText={setMinPriceInput}
                          keyboardType="numeric"
                          returnKeyType="next"
                        />
                      </View>
                      <Text style={styles.priceSeparator}>—</Text>
                      <View style={styles.priceInputWrapper}>
                        <Text style={styles.priceInputLabel}>Max Price</Text>
                        <TextInput
                          style={styles.priceInput}
                          placeholder="2000"
                          placeholderTextColor="#9CA3AF"
                          value={maxPriceInput}
                          onChangeText={setMaxPriceInput}
                          keyboardType="numeric"
                          returnKeyType="done"
                        />
                      </View>
                    </View>
                  </View>

                  {/* Lease Type Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Lease Type</Text>
                    <View style={styles.filterOptionsRow}>
                      {['Sublease', 'Yearly', 'Month to Month'].map(type => (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.filterOption,
                            tempFilters.leaseTypes.includes(type) && styles.filterOptionSelected
                          ]}
                          onPress={() => toggleTempFilter('leaseTypes', type)}
                        >
                          <Text style={[
                            styles.filterOptionText,
                            tempFilters.leaseTypes.includes(type) && styles.filterOptionTextSelected
                          ]}>
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Room Type Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Room Type</Text>
                    <View style={styles.filterOptionsRow}>
                      {['Single', 'Double'].map(type => (
                        <TouchableOpacity
                          key={type}
                          style={[
                            styles.filterOption,
                            tempFilters.roomTypes.includes(type) && styles.filterOptionSelected
                          ]}
                          onPress={() => toggleTempFilter('roomTypes', type)}
                        >
                          <Text style={[
                            styles.filterOptionText,
                            tempFilters.roomTypes.includes(type) && styles.filterOptionTextSelected
                          ]}>
                            {type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Amenities Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Amenities</Text>
                    <View style={styles.filterOptionsRow}>
                      {['WiFi', 'Laundry', 'Kitchen Access', 'Parking', 'AC', 'Gym Access', 'Balcony', 'Doorman', 'Pool', 'Pet Friendly', 'Furnished', 'Utilities Included'].map(amenity => (
                        <TouchableOpacity
                          key={amenity}
                          style={[
                            styles.filterOption,
                            tempFilters.amenities.includes(amenity) && styles.filterOptionSelected
                          ]}
                          onPress={() => toggleTempFilter('amenities', amenity)}
                        >
                          <Text style={[
                            styles.filterOptionText,
                            tempFilters.amenities.includes(amenity) && styles.filterOptionTextSelected
                          ]}>
                            {amenity}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Deal Breakers Filter */}
                  <View style={styles.filterSection}>
                    <Text style={styles.filterSectionTitle}>Deal Breakers</Text>
                    <Text style={styles.filterSectionSubtitle}>Select preferences that are important to you</Text>
                    <View style={styles.filterOptionsRow}>
                      {DEAL_BREAKERS.map(dealBreaker => (
                        <TouchableOpacity
                          key={dealBreaker}
                          style={[
                            styles.filterOption,
                            tempFilters.dealBreakers.includes(dealBreaker) && styles.filterOptionSelected
                          ]}
                          onPress={() => toggleTempFilter('dealBreakers', dealBreaker)}
                        >
                          <Text style={[
                            styles.filterOptionText,
                            tempFilters.dealBreakers.includes(dealBreaker) && styles.filterOptionTextSelected
                          ]}>
                            {dealBreaker}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </ScrollView>

                {/* Modal Footer with Buttons */}
                <View style={styles.filterModalFooter}>
                  <TouchableOpacity style={styles.clearButton} onPress={clearAllFilters}>
                    <Text style={styles.clearButtonText}>Clear All</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.applyButton} onPress={applyFilters}>
                    <Text style={styles.applyButtonText}>Apply Filters</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Search Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={searchModalVisible}
        onRequestClose={() => setSearchModalVisible(false)}
      >
        <View style={styles.searchModalContainer}>
          <View style={styles.searchModalContent}>
            <View style={styles.searchModalHeader}>
              <Text style={styles.searchModalTitle}>
                {activeTab === 'listings' ? 'Search Listings' : 'Search Roommates'}
              </Text>
              <TouchableOpacity onPress={() => setSearchModalVisible(false)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#6B7280" style={styles.searchIcon} />
              <TextInput
                style={styles.searchModalInput}
                placeholder={activeTab === 'listings' ? "Search by location..." : "Search by name..."}
                placeholderTextColor="#6B7280"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus={true}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#6B7280" />
                </TouchableOpacity>
              )}
            </View>
            
            <TouchableOpacity 
              style={styles.searchButton}
              onPress={() => setSearchModalVisible(false)}
            >
              <Text style={styles.searchButtonText}>Search</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Full Screen Image Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={fullScreenImageVisible}
        onRequestClose={handleCloseFullScreenImage}
      >
        <View style={styles.fullScreenOverlay}>
          <TouchableOpacity onPress={handleCloseFullScreenImage} style={styles.fullScreenCloseButton}>
            <Ionicons name="close" size={30} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.fullScreenImageContainer}
            onPress={handleCloseFullScreenImage}
            activeOpacity={1}
          >
            <Image source={{ uri: fullScreenImageUrl }} style={styles.fullScreenImage} resizeMode="contain" />
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Bottom Toolbar */}
      <View style={styles.bottomToolbar}>
        <TouchableOpacity style={styles.toolbarButton} onPress={() => {}}>
          <Ionicons name="home" size={24} color="#4F46E5" />
          <Text style={styles.toolbarButtonTextActive}>Listings</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.toolbarButton} onPress={() => router.push('/my-listings')}>
          <Ionicons name="list-outline" size={24} color="#6B7280" />
          <Text style={styles.toolbarButtonText}>My Listings</Text>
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
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  addButton: {
    backgroundColor: '#4F46E5',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    marginHorizontal: 20,
    marginVertical: 16,
    borderRadius: 25,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  tabButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#1F2937',
  },
  roommateSearchContainer: {
    flex: 1,
  },
  exploreButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    marginTop: 20,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  resultsContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  resultsText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  row: {
    justifyContent: 'space-between',
  },
  listingCard: {
    width: itemWidth,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listingItem: {
    width: '100%',
  },
  listingHeader: {
    marginBottom: 12,
  },
  listingPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4F46E5',
    marginBottom: 4,
  },
  listingLocation: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 2,
  },
  listingRoomType: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  imageScroller: {
    height: itemWidth - 24, // Account for card padding
  },
  listingImage: {
    width: itemWidth - 24, // Account for card padding
    height: itemWidth - 24,
    backgroundColor: '#E5E7EB',
  },
  imageIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  listingActionButtons: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    gap: 8,
  },
  saveButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  imageCount: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    width: width * 0.9,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerSpacer: {
    width: 24, // Same width as close button to center the title
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    marginBottom: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  modalImageContainer: {
    position: 'relative',
  },
  modalImage: {
    width: width * 0.9,
    height: 200,
    backgroundColor: '#E5E7EB',
  },
  modalImageIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  modalImageCount: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  modalInfo: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4F46E5',
    marginBottom: 4,
  },
  modalLocation: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 22,
    marginBottom: 8,
  },
  modalRoomType: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  rentTypeTag: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 25,
    alignSelf: 'flex-start',
  },
  rentTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4F46E5',
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  dateValue: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '600',
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  amenityText: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  // Utility styles
  utilitySimpleContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  utilityTotalValue: {
    fontSize: 24,
    color: '#4F46E5',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  utilityNote: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  // Filter styles
  filterToolbar: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  filterScrollContent: {
    paddingHorizontal: 24,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#4F46E5',
    gap: 6,
  },
  activeFilterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4F46E5',
  },
  clearFiltersButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  clearFiltersText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },

  filterSection: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  filterSectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  filterOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  filterOptionSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#4F46E5',
  },
  filterOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterOptionTextSelected: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  priceSeparator: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '600',
  },
  // Filter Modal styles
  filterModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    width: width * 0.9,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  filterModalScroll: {
    maxHeight: '70%',
  },
  priceInputsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  priceInputWrapper: {
    flex: 1,
  },
  priceInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  priceInput: {
    height: 48,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#1F2937',
  },
  filterModalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  clearButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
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
  // Full Screen Image Modal styles
  fullScreenOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenCloseButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 10,
  },
  fullScreenImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  fullScreenImage: {
    width: '100%',
    height: '100%',
  },
  // Bottom Toolbar styles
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
  
  // Search Modal styles
  searchModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  searchModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  searchModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  searchModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  searchModalInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
});
