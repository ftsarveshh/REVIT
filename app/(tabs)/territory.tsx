import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Platform } from 'react-native';
import { MapPin, Play, Pause, Square, Timer, Footprints, Flame, Navigation, Map, Trophy } from 'lucide-react-native';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';

interface Coordinate {
  latitude: number;
  longitude: number;
}

export default function TerritoryScreen() {
  const { runSessions, addRunSession, theme, distanceUnit, userProfile } = useApp();
  const { showAlert, showError, showSuccess } = useAlert();
  const { view } = useLocalSearchParams<{ view?: string }>();
  const currentTheme = THEME_CONFIG[theme];
  
  const [mapView, setMapView] = useState<'trail' | 'territory'>(view === 'territories' ? 'territory' : 'trail');
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [distance, setDistance] = useState(0); // kilometers
  const [steps, setSteps] = useState(0);
  const [calories, setCalories] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [gpsCoordinates, setGpsCoordinates] = useState<Coordinate[]>([]);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  // Helper to compute steps from distance
  const strideLengthMeters = (userProfile?.height ?? 175) * 0.415 / 100; // approximate stride
  const caloriesPerStep = 0.045 * (userProfile?.weight ?? 70) / 70; // scaled by weight
  
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);
  const lastPosition = useRef<Coordinate | null>(null);

  const requestLocationPermission = async () => {
    if (Platform.OS === 'web') {
      setHasLocationPermission(true);
      return;
    }

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasLocationPermission(status === 'granted');
      
      if (status !== 'granted') {
        showAlert({
          type: 'warning',
          title: 'Location Permission Required',
          message: 'Please enable location permissions to track your runs.',
          buttons: [{ text: 'OK' }],
        });
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const calculateDistance = (coord1: Coordinate, coord2: Coordinate): number => {
    const R = 6371e3;
    const φ1 = (coord1.latitude * Math.PI) / 180;
    const φ2 = (coord2.latitude * Math.PI) / 180;
    const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
    const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const startGPSTracking = useCallback(async () => {
    if (!hasLocationPermission) {
      console.log('No location permission');
      return;
    }

    try {
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (location) => {
          const newCoord = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          setAccuracy(location.coords.accuracy || null);
          setGpsCoordinates(prev => [...prev, newCoord]);

          if (lastPosition.current) {
            const distanceInMeters = calculateDistance(
              lastPosition.current,
              newCoord
            );

            // update distance in kilometers
            setDistance(prev => {
              const next = prev + distanceInMeters / 1000;

              // derive steps from distance delta using approximate stride length
              const stepDelta = Math.round(distanceInMeters / strideLengthMeters);
              setSteps(prevSteps => prevSteps + stepDelta);

              // approximate calories from steps and user weight
              setCalories(prevCal => prevCal + Math.round(stepDelta * caloriesPerStep));

              return next;
            });
          }

          lastPosition.current = newCoord;
        }
      );
    } catch (error) {
      console.error('Error starting GPS tracking:', error);
    }
  }, [hasLocationPermission, caloriesPerStep, strideLengthMeters]);

  useEffect(() => {
    requestLocationPermission();
    
    return () => {
      if (locationSubscription.current) {
        try {
          locationSubscription.current.remove();
        } catch (error) {
          console.error('Error removing location subscription:', error);
        }
        locationSubscription.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
        setSteps(prev => prev + 2);
        setCalories(prev => prev + 0.15);
      }, 1000);

      if (Platform.OS !== 'web') {
        // Start GPS tracking and handle any errors
        startGPSTracking().catch((error) => {
          console.error('Failed to start GPS tracking:', error);
          showError('GPS Error', 'Could not start GPS tracking. Check your permissions.');
        });
      }
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (locationSubscription.current && isPaused) {
        try {
          locationSubscription.current.remove();
        } catch (error) {
          console.error('Error removing location subscription:', error);
        }
        locationSubscription.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (locationSubscription.current) {
        try {
          locationSubscription.current.remove();
        } catch (error) {
          console.error('Error removing location subscription in cleanup:', error);
        }
        locationSubscription.current = null;
      }
    };
  }, [isRunning, isPaused, startGPSTracking]);

  const startRun = () => {
    if (!hasLocationPermission && Platform.OS !== 'web') {
      showAlert({
        type: 'warning',
        title: 'Location Required',
        message: 'Please grant location permissions to track your run.',
        buttons: [{ 
          text: 'OK', 
          onPress: requestLocationPermission 
        }],
      });
      return;
    }

    setIsRunning(true);
    setIsPaused(false);
    setDuration(0);
    setDistance(0);
    setSteps(0);
    setCalories(0);
    setGpsCoordinates([]);
    lastPosition.current = null;
  };

  const pauseRun = () => {
    setIsPaused(!isPaused);
  };

  const stopRun = () => {
    setIsRunning(false);
    setIsPaused(false);
    
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
    
    if (duration > 0) {
      setShowSummary(true);
    }
  };

  const saveRun = async () => {
    // Validation
    if (duration <= 0) {
      showError('Invalid Run', 'Duration must be greater than 0');
      return;
    }

    if (distance < 0 || !isFinite(distance)) {
      showError('Invalid Distance', 'Distance value is invalid');
      return;
    }

    if (steps < 0 || !isFinite(steps)) {
      showError('Invalid Steps', 'Steps value is invalid');
      return;
    }

    if (calories < 0 || !isFinite(calories)) {
      showError('Invalid Calories', 'Calories value is invalid');
      return;
    }

    // Validate minimum distance for outdoor runs
    if (mapView === 'trail' && distance > 0 && distance < 0.1 && gpsCoordinates.length === 0) {
      showError('Invalid Run', 'Run distance too short or no GPS data. Please try again.');
      return;
    }

    const newRun = {
      id: Date.now().toString(),
      distance: parseFloat(distance.toFixed(2)),
      steps: Math.round(steps),
      calories: Math.round(calories),
      duration,
      date: new Date().toISOString(),
      gpsCoordinates: gpsCoordinates.map(c => ({ lat: c.latitude, lng: c.longitude })),
    };
    
    try {
      await addRunSession(newRun as any);
      showSuccess('Run Saved', `${distance.toFixed(2)} km completed!`);
      setShowSummary(false);
      resetRunStats();
    } catch (error) {
      showError('Save Failed', 'Could not save run. Please try again.');
      console.error('Error saving run:', error);
    }
  };

  const resetRunStats = () => {
    setDuration(0);
    setDistance(0);
    setSteps(0);
    setCalories(0);
    setGpsCoordinates([]);
    setAccuracy(null);
    lastPosition.current = null;
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const totalTerritory = runSessions.reduce((sum, run) => sum + (run.distance * 0.15), 0);
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekTerritory = runSessions
    .filter(run => new Date(run.date) >= weekAgo)
    .reduce((sum, run) => sum + (run.distance * 0.15), 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: currentTheme.background }]} contentContainerStyle={styles.contentContainer}>
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Territory</Text>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleButton, mapView === 'trail' && { ...styles.toggleButtonActive, backgroundColor: currentTheme.accent }]}
            onPress={() => setMapView('trail')}
          >
            <Map size={16} color={mapView === 'trail' ? '#FFFFFF' : '#0D1B2A'} />
            <Text style={[styles.toggleText, mapView === 'trail' && styles.toggleTextActive]}>My Runs</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, mapView === 'territory' && { ...styles.toggleButtonActive, backgroundColor: currentTheme.accent }]}
            onPress={() => setMapView('territory')}
          >
            <Trophy size={16} color={mapView === 'territory' ? '#FFFFFF' : '#0D1B2A'} />
            <Text style={[styles.toggleText, mapView === 'territory' && styles.toggleTextActive]}>Territories</Text>
          </TouchableOpacity>
        </View>
      </View>

      {mapView === 'trail' ? (
        <View style={[styles.mapPlaceholder, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
          <Navigation size={48} color="#8B5CF6" />
          <Text style={[styles.mapText, { color: currentTheme.text }]}>Personal Trail Map</Text>
          <Text style={[styles.mapSubtext, { color: currentTheme.accent }]}>Your Running Routes</Text>
          {accuracy !== null && Platform.OS !== 'web' && (
            <Text style={[styles.accuracyText, { color: currentTheme.secondaryText }]}>GPS Accuracy: ±{accuracy.toFixed(0)}m</Text>
          )}
          <Text style={[styles.mapDescription, { color: currentTheme.secondaryText }]}>Shows only your past and current run trails</Text>
        </View>
      ) : (
        <View style={[styles.mapPlaceholder, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
          <Trophy size={48} color="#F59E0B" />
          <Text style={[styles.mapText, { color: currentTheme.text }]}>Global Territory Map</Text>
          <Text style={[styles.mapSubtext, { color: currentTheme.accent }]}>Hex Grid Capture Game</Text>
          <Text style={[styles.mapDescription, { color: currentTheme.secondaryText }]}>Compete with others • Capture hexes • Build your empire</Text>
        </View>
      )}

      <View style={[styles.statsCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: currentTheme.accent }]}>{totalTerritory.toFixed(1)} km²</Text>
            <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Total Territory</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: currentTheme.accent }]}>{weekTerritory.toFixed(1)} km²</Text>
            <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>This Week</Text>
          </View>
        </View>
      </View>

      {mapView === 'territory' && (
        <View style={[styles.territoryInfoCard, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
          <Text style={[styles.territoryInfoTitle, { color: currentTheme.text }]}>🏆 Territory Capture System</Text>
          <Text style={[styles.territoryInfoText, { color: currentTheme.secondaryText }]}>
            • Run through areas to claim hex territories{'\n'}
            • Compete with other users globally{'\n'}
            • Defend your captured zones{'\n'}
            • Earn badges and achievements{'\n'}
            • View leaderboards and rankings
          </Text>
        </View>
      )}

      {!isRunning && mapView === 'trail' && (
        <TouchableOpacity style={styles.startButton} onPress={startRun}>
          <Play size={20} color="#FFFFFF" fill="#FFFFFF" />
          <Text style={styles.startButtonText}>Start Run</Text>
        </TouchableOpacity>
      )}

      {runSessions.length > 0 && mapView === 'trail' && (
        <View style={[styles.historySection, { backgroundColor: currentTheme.background }]}>
          <Text style={[styles.historyTitle, { color: currentTheme.text }]}>Recent Runs</Text>
          {runSessions.map(run => (
            <View key={run.id} style={[styles.runCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <View style={styles.runHeader}>
                <Text style={[styles.runDistance, { color: currentTheme.accent }]}>{run.distance.toFixed(2)} km</Text>
                <Text style={[styles.runDate, { color: currentTheme.secondaryText }]}>{formatDate(run.date)}</Text>
              </View>
              <View style={styles.runStats}>
                <View style={styles.runStat}>
                  <Timer size={14} color={currentTheme.secondaryText} />
                  <Text style={[styles.runStatText, { color: currentTheme.secondaryText }]}>{formatTime(run.duration)}</Text>
                </View>
                <View style={styles.runStat}>
                  <Footprints size={14} color={currentTheme.secondaryText} />
                  <Text style={[styles.runStatText, { color: currentTheme.secondaryText }]}>{run.steps.toLocaleString()}</Text>
                </View>
                <View style={styles.runStat}>
                  <Flame size={14} color={currentTheme.secondaryText} />
                  <Text style={[styles.runStatText, { color: currentTheme.secondaryText }]}>{run.calories} kcal</Text>
                </View>
              </View>
              {run.gpsCoordinates && run.gpsCoordinates.length > 0 && (
                <Text style={[styles.gpsInfo, { color: currentTheme.accent }]}>📍 {run.gpsCoordinates.length} GPS points recorded</Text>
              )}
            </View>
          ))}
        </View>
      )}

      {isRunning && (
        <View style={styles.runOverlay}>
          <View style={styles.overlayContent}>
            <View style={styles.overlayHeader}>
              <Navigation size={20} color="#FFFFFF" />
              <Text style={[styles.overlayHeaderText, { color: '#FFFFFF' }]}>
                {isPaused ? 'Paused' : 'Running...'}
              </Text>
            </View>

            <View style={styles.mainStat}>
              <Text style={[styles.mainStatValue, { color: '#FFFFFF' }]}>{distance.toFixed(2)}</Text>
              <Text style={[styles.mainStatLabel, { color: '#E9D5FF' }]}>kilometers</Text>
            </View>

            <View style={styles.overlayStats}>
              <View style={styles.overlayStat}>
                <Timer size={24} color={currentTheme.accent} />
                <Text style={[styles.overlayStatValue, { color: '#FFFFFF' }]}>{formatTime(duration)}</Text>
                <Text style={[styles.overlayStatLabel, { color: '#E9D5FF' }]}>Duration</Text>
              </View>
              <View style={styles.overlayStat}>
                <Footprints size={24} color={currentTheme.accent} />
                <Text style={[styles.overlayStatValue, { color: '#FFFFFF' }]}>{steps.toLocaleString()}</Text>
                <Text style={[styles.overlayStatLabel, { color: '#E9D5FF' }]}>Steps</Text>
              </View>
              <View style={styles.overlayStat}>
                <Flame size={24} color={currentTheme.accent} />
                <Text style={[styles.overlayStatValue, { color: '#FFFFFF' }]}>{Math.round(calories)}</Text>
                <Text style={[styles.overlayStatLabel, { color: '#E9D5FF' }]}>Calories</Text>
              </View>
            </View>

            {gpsCoordinates.length > 0 && Platform.OS !== 'web' && (
              <View style={[styles.gpsIndicator, { backgroundColor: 'rgba(255, 255, 255, 0.2)', borderColor: 'rgba(255, 255, 255, 0.4)' }]}>
                <MapPin size={16} color={currentTheme.accent} />
                <Text style={[styles.gpsIndicatorText, { color: '#FFFFFF' }]}>
                  {gpsCoordinates.length} GPS points • Accuracy: ±{accuracy?.toFixed(0) || '?'}m
                </Text>
              </View>
            )}

            <View style={styles.overlayControls}>
              <TouchableOpacity style={[styles.pauseButton, { backgroundColor: currentTheme.accent }]} onPress={pauseRun}>
                {isPaused ? (
                  <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
                ) : (
                  <Pause size={28} color="#FFFFFF" />
                )}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.stopButton, { backgroundColor: '#EF4444' }]} onPress={stopRun}>
                <Square size={28} color="#FFFFFF" fill="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      <Modal
        visible={showSummary}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSummary(false)}
      >
        <View style={styles.summaryOverlay}>
          <View style={[styles.summaryContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <Text style={[styles.summaryTitle, { color: currentTheme.text }]}>Run Complete! 🎉</Text>
            
            <View style={[styles.summaryMainStat, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
              <Text style={[styles.summaryMainValue, { color: currentTheme.accent }]}>{distance.toFixed(2)} km</Text>
              <Text style={[styles.summaryMainLabel, { color: currentTheme.secondaryText }]}>Distance Covered</Text>
            </View>

            <View style={styles.summaryGrid}>
              <View style={[styles.summaryGridItem, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <Timer size={32} color={currentTheme.accent} />
                <Text style={[styles.summaryGridValue, { color: currentTheme.text }]}>{formatTime(duration)}</Text>
                <Text style={[styles.summaryGridLabel, { color: currentTheme.secondaryText }]}>Duration</Text>
              </View>
              <View style={[styles.summaryGridItem, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <Footprints size={32} color={currentTheme.accent} />
                <Text style={[styles.summaryGridValue, { color: currentTheme.text }]}>{steps.toLocaleString()}</Text>
                <Text style={[styles.summaryGridLabel, { color: currentTheme.secondaryText }]}>Steps</Text>
              </View>
              <View style={[styles.summaryGridItem, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <Flame size={32} color={currentTheme.accent} />
                <Text style={[styles.summaryGridValue, { color: currentTheme.text }]}>{Math.round(calories)}</Text>
                <Text style={[styles.summaryGridLabel, { color: currentTheme.secondaryText }]}>Calories</Text>
              </View>
            </View>

            {gpsCoordinates.length > 0 && (
              <View style={[styles.gpsSummary, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
                <MapPin size={20} color={currentTheme.accent} />
                <Text style={[styles.gpsSummaryText, { color: currentTheme.text }]}>
                  {gpsCoordinates.length} GPS coordinates recorded
                </Text>
              </View>
            )}

            <View style={styles.summaryActions}>
              <TouchableOpacity style={[styles.saveRunButton, { backgroundColor: currentTheme.accent }]} onPress={saveRun}>
                <Text style={styles.saveRunButtonText}>Save Run</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.discardButton, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]} 
                onPress={() => {
                  setShowSummary(false);
                  resetRunStats();
                }}
              >
                <Text style={[styles.discardButtonText, { color: currentTheme.secondaryText }]}>Discard</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
    paddingTop: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: '#111827',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  toggleButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#0D1B2A',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  mapPlaceholder: {
    borderRadius: 14,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    minHeight: 220,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  mapText: {
    fontSize: 18,
    fontWeight: '600' as const,
    marginTop: 16,
  },
  mapSubtext: {
    fontSize: 13,
    marginTop: 6,
    fontWeight: '600' as const,
  },
  mapDescription: {
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },
  accuracyText: {
    fontSize: 11,
    marginTop: 8,
  },
  statsCard: {
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
  },
  divider: {
    width: 1,
  },
  infoCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
  },
  territoryInfoCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  territoryInfoTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    marginBottom: 10,
  },
  territoryInfoText: {
    fontSize: 14,
    lineHeight: 22,
  },
  startButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  historySection: {
    marginTop: 20,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    marginBottom: 12,
  },
  runCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  runHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  runDistance: {
    fontSize: 20,
    fontWeight: '700' as const,
  },
  runDate: {
    fontSize: 12,
  },
  runStats: {
    flexDirection: 'row',
    gap: 16,
  },
  runStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  runStatText: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  gpsInfo: {
    fontSize: 11,
    marginTop: 8,
    fontWeight: '600' as const,
  },
  runOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(139, 92, 246, 0.98)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  overlayContent: {
    width: '90%',
    alignItems: 'center',
  },
  overlayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 40,
  },
  overlayHeaderText: {
    fontSize: 18,
    fontWeight: '600' as const,
  },
  mainStat: {
    alignItems: 'center',
    marginBottom: 40,
  },
  mainStatValue: {
    fontSize: 72,
    fontWeight: '700' as const,
  },
  mainStatLabel: {
    fontSize: 16,
    marginTop: 8,
  },
  overlayStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  overlayStat: {
    alignItems: 'center',
  },
  overlayStatValue: {
    fontSize: 20,
    fontWeight: '700' as const,
    marginTop: 8,
  },
  overlayStatLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  gpsIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  gpsIndicatorText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  overlayControls: {
    flexDirection: 'row',
    gap: 20,
  },
  pauseButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  summaryContent: {
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  summaryTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    textAlign: 'center',
    marginBottom: 24,
  },
  summaryMainStat: {
    alignItems: 'center',
    marginBottom: 32,
    paddingVertical: 20,
    borderRadius: 14,
    borderWidth: 1,
  },
  summaryMainValue: {
    fontSize: 48,
    fontWeight: '700' as const,
  },
  summaryMainLabel: {
    fontSize: 14,
    marginTop: 8,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  summaryGridItem: {
    alignItems: 'center',
  },
  summaryGridValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    marginTop: 8,
  },
  summaryGridLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  gpsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 24,
    borderWidth: 1,
  },
  gpsSummaryText: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  summaryActions: {
    gap: 12,
  },
  saveRunButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  saveRunButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  discardButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  discardButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
});
