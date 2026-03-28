import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import AlertDialog, { AlertButton, AlertType } from '@/components/AlertDialog';
import { THEME_CONFIG, ThemeType } from '@/providers/AppProvider';

export interface AlertState {
  visible: boolean;
  type: AlertType;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  theme?: typeof THEME_CONFIG['light'] | typeof THEME_CONFIG['dark'];
}

interface AlertContextType {
  showAlert: (config: Omit<AlertState, 'visible'>) => Promise<void>;
  showError: (title: string, message?: string) => Promise<void>;
  showSuccess: (title: string, message?: string) => Promise<void>;
  showWarning: (title: string, message?: string) => Promise<void>;
  showInfo: (title: string, message?: string) => Promise<void>;
  showConfirm: (
    title: string,
    message?: string,
    onConfirm?: () => void | Promise<void>
  ) => Promise<boolean>;
  dismiss: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

/**
 * Alert Provider - Global alert management for the entire app
 * 
 * Usage in root app file:
 * <AlertProvider theme={currentTheme}>
 *   <YourApp />
 * </AlertProvider>
 */
export function AlertProvider({
  children,
  theme = 'dark',
}: {
  children: ReactNode;
  theme?: ThemeType;
}) {
  const [alertState, setAlertState] = useState<AlertState>({
    visible: false,
    type: 'info',
    title: '',
  });

  const dismiss = useCallback(() => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(
    async (config: Omit<AlertState, 'visible'>) => {
      return new Promise<void>((resolve) => {
        // Wrap buttons to resolve promise when pressed
        const wrappedButtons = (config.buttons || []).map((btn) => ({
          ...btn,
          onPress: async () => {
            await btn.onPress?.();
            dismiss();
            resolve();
          },
        }));

        setAlertState({
          visible: true,
          ...config,
          buttons: wrappedButtons,
          theme: config.theme || THEME_CONFIG[theme],
        });
      });
    },
    [dismiss, theme]
  );

  const showError = useCallback(
    (title: string, message?: string) => {
      return showAlert({
        type: 'error',
        title,
        message,
        buttons: [{ text: 'OK', style: 'default' }],
      });
    },
    [showAlert]
  );

  const showSuccess = useCallback(
    (title: string, message?: string) => {
      return showAlert({
        type: 'success',
        title,
        message,
        buttons: [{ text: 'OK', style: 'default' }],
      });
    },
    [showAlert]
  );

  const showWarning = useCallback(
    (title: string, message?: string) => {
      return showAlert({
        type: 'warning',
        title,
        message,
        buttons: [{ text: 'OK', style: 'default' }],
      });
    },
    [showAlert]
  );

  const showInfo = useCallback(
    (title: string, message?: string) => {
      return showAlert({
        type: 'info',
        title,
        message,
        buttons: [{ text: 'OK', style: 'default' }],
      });
    },
    [showAlert]
  );

  const showConfirm = useCallback(
    (
      title: string,
      message?: string,
      onConfirm?: () => void | Promise<void>
    ) => {
      return new Promise<boolean>((resolve) => {
        showAlert({
          type: 'confirm',
          title,
          message,
          buttons: [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: 'Confirm',
              style: 'default',
              onPress: async () => {
                await onConfirm?.();
                resolve(true);
              },
            },
          ],
        });
      });
    },
    [showAlert]
  );

  return (
    <AlertContext.Provider
      value={{
        showAlert,
        showError,
        showSuccess,
        showWarning,
        showInfo,
        showConfirm,
        dismiss,
      }}
    >
      <>
        {children}
        <AlertDialog
          visible={alertState.visible}
          type={alertState.type}
          title={alertState.title}
          message={alertState.message}
          buttons={alertState.buttons}
          onDismiss={dismiss}
          theme={alertState.theme}
        />
      </>
    </AlertContext.Provider>
  );
}

/**
 * Hook to use alert functionality
 * 
 * Usage in components:
 * const { showAlert, showSuccess, showError } = useAlert();
 * 
 * // Simple success
 * showSuccess('Success', 'Operation completed!');
 * 
 * // Custom alert
 * showAlert({
 *   type: 'warning',
 *   title: 'Confirm Delete',
 *   message: 'This action cannot be undone',
 *   buttons: [
 *     { text: 'Cancel', style: 'cancel' },
 *     { text: 'Delete', style: 'destructive', onPress: handleDelete }
 *   ]
 * });
 */
export function useAlert(): AlertContextType {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error(
      'useAlert must be used within AlertProvider. Make sure AlertProvider wraps your app root.'
    );
  }
  return context;
}

export default AlertContext;
