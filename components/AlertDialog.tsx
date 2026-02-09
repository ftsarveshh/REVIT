import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Pressable,
  Animated,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react-native';
import { THEME_CONFIG } from '@/providers/AppProvider';

export type AlertType = 'info' | 'success' | 'warning' | 'error' | 'confirm';
export type AlertAction = 'confirm' | 'cancel' | 'delete' | 'yes' | 'no';

export interface AlertButton {
  text: string;
  onPress?: () => void | Promise<void>;
  style?: 'default' | 'cancel' | 'destructive';
  isLoading?: boolean;
}

export interface AlertDialogProps {
  visible: boolean;
  type?: AlertType;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  onDismiss?: () => void;
  theme?: typeof THEME_CONFIG['light'] | typeof THEME_CONFIG['dark'];
}

const { width: screenWidth } = Dimensions.get('window');

/**
 * Professional AlertDialog Component
 * Replaces native Alert.alert() with a themed, polished popup matching app design
 * 
 * Usage:
 * <AlertDialog
 *   visible={showAlert}
 *   type="success"
 *   title="Success"
 *   message="Habit order updated successfully"
 *   buttons={[{ text: 'OK', onPress: () => setShowAlert(false) }]}
 *   theme={currentTheme}
 * />
 */
const AlertDialog = React.forwardRef<any, AlertDialogProps>(
  (
    {
      visible,
      type = 'info',
      title,
      message,
      buttons,
      onDismiss,
      theme = THEME_CONFIG.dark,
    },
    ref
  ) => {
    const [scaleAnim] = useState(new Animated.Value(0.9));
    const [opacityAnim] = useState(new Animated.Value(0));
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
      if (visible) {
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 0.9,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, [visible, scaleAnim, opacityAnim]);

    const getIconColor = () => {
      switch (type) {
        case 'success':
          return '#22C55E';
        case 'error':
        case 'confirm':
          return '#EF4444';
        case 'warning':
          return '#F59E0B';
        case 'info':
        default:
          return theme.accent;
      }
    };

    const getIcon = () => {
      switch (type) {
        case 'success':
          return <CheckCircle size={40} color={getIconColor()} strokeWidth={1.5} />;
        case 'error':
        case 'warning':
          return <AlertCircle size={40} color={getIconColor()} strokeWidth={1.5} />;
        case 'info':
        case 'confirm':
        default:
          return <Info size={40} color={getIconColor()} strokeWidth={1.5} />;
      }
    };

    const handleButtonPress = async (button: AlertButton) => {
      if (button.onPress) {
        setIsLoading(true);
        try {
          await button.onPress();
        } finally {
          setIsLoading(false);
        }
      }
    };

    const defaultButtons: AlertButton[] =
      buttons ||
      (type === 'confirm'
        ? [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Confirm', style: 'default' },
          ]
        : [{ text: 'OK', style: 'default' }]);

    return (
      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={onDismiss}
      >
        <BlurView intensity={type === 'error' ? 95 : 85} style={styles.blurContainer}>
          <Pressable
            style={styles.backdrop}
            onPress={onDismiss}
          />

          <Animated.View
            style={[
              styles.centeredView,
              {
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View
              style={[
                styles.alertContainer,
                {
                  backgroundColor: theme.secondaryBackground,
                  borderColor: theme.border,
                  borderWidth: 1,
                  shadowColor: theme.text,
                  shadowOffset: {
                    width: 0,
                    height: 10,
                  },
                  shadowOpacity: theme.text === '#0D1B2A' ? 0.08 : 0.15, // Lower opacity for light theme
                  shadowRadius: 20,
                },
              ]}
            >
              {/* Close button */}
              {type !== 'error' && type !== 'confirm' && (
                <TouchableOpacity
                  onPress={onDismiss}
                  style={[
                    styles.closeButton,
                    {
                      backgroundColor: theme.tertiaryBackground,
                    },
                  ]}
                  activeOpacity={0.6}
                >
                  <X size={24} color={theme.secondaryText} strokeWidth={2} />
                </TouchableOpacity>
              )}

              {/* Icon */}
              <View style={styles.iconContainer}>
                {getIcon()}
              </View>

              {/* Title */}
              <Text
                style={[
                  styles.title,
                  { color: theme.text },
                ]}
                numberOfLines={2}
              >
                {title}
              </Text>

              {/* Message */}
              {message && (
                <Text
                  style={[
                    styles.message,
                    { color: theme.secondaryText },
                  ]}
                >
                  {message}
                </Text>
              )}

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                {defaultButtons.length === 1 ? (
                  <TouchableOpacity
                    onPress={() => handleButtonPress(defaultButtons[0])}
                    disabled={isLoading}
                    activeOpacity={0.7}
                    style={[
                      styles.button,
                      styles.fullWidthButton,
                      {
                        backgroundColor:
                          defaultButtons[0].style === 'destructive'
                            ? '#EF4444'
                            : theme.accent,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.buttonText,
                        { color: '#FFFFFF' },
                      ]}
                    >
                      {defaultButtons[0].text}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.buttonRow}>
                    {defaultButtons.map((button, index) => (
                      <TouchableOpacity
                        key={index}
                        onPress={() => handleButtonPress(button)}
                        disabled={isLoading}
                        activeOpacity={0.7}
                        style={[
                          styles.button,
                          button.style === 'cancel'
                            ? {
                                backgroundColor: 'transparent',
                                borderWidth: 1.5,
                                borderColor: theme.border,
                              }
                            : button.style === 'destructive'
                            ? styles.destructiveButton
                            : styles.actionButton,
                          { flex: 1 },
                        ]}
                      >
                        <Text
                          style={[
                            styles.buttonText,
                            {
                              color:
                                button.style === 'cancel'
                                  ? theme.accent
                                  : button.style === 'destructive'
                                  ? '#FFFFFF'
                                  : '#FFFFFF',
                            },
                          ]}
                        >
                          {button.text}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </Animated.View>
        </BlurView>
      </Modal>
    );
  }
);

AlertDialog.displayName = 'AlertDialog';

export default AlertDialog;

const styles = StyleSheet.create({
  blurContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  alertContainer: {
    borderRadius: 20,
    paddingTop: 32,
    paddingHorizontal: 24,
    paddingBottom: 24,
    maxWidth: 340,
    width: '100%',
    elevation: 12,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 24,
  },
  buttonContainer: {
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 44,
  },
  fullWidthButton: {
    width: '100%',
  },
  actionButton: {
    backgroundColor: '#FF6B35',
  },
  destructiveButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
});
