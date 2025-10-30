import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Modal,
  ScrollView,
  PanResponder,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  interpolate,
  withSpring,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const videoFiles = [
  require('../assets/videos/video1.mp4'),
  require('../assets/videos/video2.mp4'),
  require('../assets/videos/video3.mp4'),
  require('../assets/videos/video4.mp4'),
  require('../assets/videos/video5.mp4'),
  require('../assets/videos/video6.mp4'),
  require('../assets/videos/video7.mp4'),
  require('../assets/videos/video8.mp4'),
  require('../assets/videos/video9.mp4'),
  require('../assets/videos/video10.mp4'),
];

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const videoRef = useRef<Video>(null);
  
  const [menuVisible, setMenuVisible] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isPressingFingerprint, setIsPressingFingerprint] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  
  // Animations
  const glowOpacity = useSharedValue(0.4);
  const fingerprintScale = useSharedValue(1);
  const menuTranslateX = useSharedValue(-300);
  const glitchOpacity = useSharedValue(1);

  // Pulsating glow for fingerprint button
  useEffect(() => {
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.4, { duration: 1500 })
      ),
      -1,
      false
    );
  }, []);

  // Animated styles
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const fingerprintStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fingerprintScale.value }],
  }));

  const menuStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: menuTranslateX.value }],
  }));

  const glitchStyle = useAnimatedStyle(() => ({
    opacity: glitchOpacity.value,
  }));

  // Switch video with glitch effect
  const switchVideoWithGlitch = () => {
    setIsGlitching(true);
    
    // Glitch animation
    glitchOpacity.value = withSequence(
      withTiming(0, { duration: 50 }),
      withTiming(1, { duration: 50 }),
      withTiming(0.5, { duration: 50 }),
      withTiming(1, { duration: 50 })
    );
    
    // Switch video after glitch
    setTimeout(() => {
      setCurrentVideoIndex((prevIndex) => (prevIndex + 1) % videoFiles.length);
      setIsGlitching(false);
    }, 200);
  };

  // Handle video playback status
  const handleVideoStatusUpdate = (status: any) => {
    if (status.didJustFinish) {
      switchVideoWithGlitch();
    }
  };

  // Handle fingerprint press
  const handleFingerprintPressIn = () => {
    setIsPressingFingerprint(true);
    fingerprintScale.value = withSpring(1.2);
    
    // After 1.5 seconds, open chat
    setTimeout(() => {
      if (isPressingFingerprint) {
        toggleChat();
      }
    }, 1500);
  };

  const handleFingerprintPressOut = () => {
    setIsPressingFingerprint(false);
    fingerprintScale.value = withSpring(1);
  };

  // Toggle chat - navigate to chat screen
  const toggleChat = () => {
    router.push('/chat' as any);
  };

  // Toggle menu
  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
    menuTranslateX.value = withSpring(!menuVisible ? 0 : -300, {
      damping: 20,
      stiffness: 90,
    });
  };

  // Pan responder for swipe gesture
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 50 && !menuVisible) {
          toggleMenu();
        } else if (gestureState.dx < -50 && menuVisible) {
          toggleMenu();
        }
      },
    })
  ).current;

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <LinearGradient
        colors={['#0a0a0a', '#1a1a2e', '#0a0a0a']}
        style={styles.gradient}
      >
        {/* Menu Button */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={toggleMenu}
        >
          <Ionicons name="menu" size={32} color="#dc2626" />
        </TouchableOpacity>

        {/* MAL0 Header - OUTSIDE video container */}
        <View style={styles.mal0HeaderContainer}>
          <Text style={styles.mal0Label}>MAL0</Text>
          <Text style={styles.statusLabel}>Онлайн</Text>
        </View>

        {/* Video Container */}
        <View style={styles.videoContainer}>
          <Animated.View style={[styles.videoWrapper, glitchStyle]}>
            <Video
              ref={videoRef}
              source={videoFiles[currentVideoIndex]}
              style={styles.video}
              isLooping={false}
              shouldPlay
              resizeMode={ResizeMode.CONTAIN}
              isMuted={false}
              volume={0.5}
              onPlaybackStatusUpdate={handleVideoStatusUpdate}
            />
          </Animated.View>
        </View>

        {/* Fingerprint Button */}
        <View style={styles.fingerprintContainer}>
          <Animated.View style={[styles.fingerprintGlow, glowStyle]}>
            <Pressable
              style={styles.fingerprintButton}
              onPressIn={handleFingerprintPressIn}
              onPressOut={handleFingerprintPressOut}
              android_ripple={null}
            >
              <Animated.View style={fingerprintStyle}>
                <MaterialCommunityIcons
                  name="fingerprint"
                  size={80}
                  color="#dc2626"
                />
              </Animated.View>
            </Pressable>
          </Animated.View>
          <Text style={styles.fingerprintHint}>
            Удержите для чата
          </Text>
        </View>
      </LinearGradient>

      {/* Slide Menu */}
      <Animated.View style={[styles.slideMenu, menuStyle]}>
        <LinearGradient
          colors={['#1a1a2e', '#0a0a0a']}
          style={styles.menuGradient}
        >
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>МЕНЮ</Text>
            <TouchableOpacity onPress={toggleMenu}>
              <Ionicons name="close" size={28} color="#dc2626" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.menuContent}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                toggleMenu();
                router.push('/profile' as any);
              }}
            >
              <Ionicons name="person" size={24} color="#dc2626" />
              <Text style={styles.menuItemText}>Личный кабинет</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="link" size={24} color="#dc2626" />
              <Text style={styles.menuItemText}>Подключённые приложения</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="settings" size={24} color="#dc2626" />
              <Text style={styles.menuItemText}>Настройки</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-circle" size={24} color="#dc2626" />
              <Text style={styles.menuItemText}>Помощь</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleLogout}
            >
              <Ionicons name="log-out" size={24} color="#ff006e" />
              <Text style={[styles.menuItemText, { color: '#ff006e' }]}>
                Выйти
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.menuFooter}>
            <Text style={styles.menuFooterText}>v0.02 ESMAL0</Text>
            <Text style={styles.menuFooterText}>SCP-1471 | Объект 0051</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Backdrop for menu */}
      {menuVisible && (
        <TouchableOpacity
          style={styles.backdrop}
          onPress={toggleMenu}
          activeOpacity={1}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  menuButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mal0HeaderContainer: {
    alignItems: 'center',
    marginTop: 80,
    marginBottom: 20,
  },
  mal0Label: {
    fontSize: 32,
    fontWeight: '900',
    color: '#dc2626',
    textShadowColor: '#dc2626',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    letterSpacing: 6,
  },
  statusLabel: {
    fontSize: 14,
    color: '#a0a0a0',
    marginTop: 8,
  },
  videoContainer: {
    width: width * 0.9,
    height: height * 0.65,
    alignSelf: 'center',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(220, 38, 38, 0.3)',
    marginBottom: 20,
  },
  videoWrapper: {
    width: '100%',
    height: '100%',
  },
  video: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  fingerprintContainer: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    alignItems: 'center',
  },
  fingerprintGlow: {
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 20,
  },
  fingerprintButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    borderWidth: 3,
    borderColor: '#dc2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fingerprintHint: {
    color: '#a0a0a0',
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },
  slideMenu: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 300,
    zIndex: 100,
  },
  menuGradient: {
    flex: 1,
    paddingTop: 50,
  },
  menuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(220, 38, 38, 0.2)',
  },
  menuTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#dc2626',
    letterSpacing: 2,
  },
  menuContent: {
    flex: 1,
    paddingTop: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  menuItemText: {
    color: '#ffffff',
    fontSize: 16,
    marginLeft: 16,
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(220, 38, 38, 0.2)',
    marginVertical: 12,
    marginHorizontal: 20,
  },
  menuFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(220, 38, 38, 0.2)',
    alignItems: 'center',
  },
  menuFooterText: {
    color: '#666',
    fontSize: 12,
    marginVertical: 2,
  },
  chatOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 100,
    bottom: 0,
    zIndex: 50,
  },
  chatGradient: {
    flex: 1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(220, 38, 38, 0.2)',
  },
  chatTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  chatSubtitle: {
    fontSize: 14,
    color: '#dc2626',
    marginTop: 4,
  },
  chatMessages: {
    flex: 1,
    padding: 20,
  },
  messageBubble: {
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
    marginBottom: 12,
  },
  messageText: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 24,
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(220, 38, 38, 0.2)',
  },
  voiceButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chatInput: {
    flex: 1,
    height: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 22,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
  },
  chatInputPlaceholder: {
    color: '#666',
    fontSize: 14,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 99,
  },
});