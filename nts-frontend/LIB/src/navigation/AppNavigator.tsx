import React, { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLibrary } from '../context/LibraryContext';
import { Header } from '../components/Header';
import { ToastBanner } from '../components/ToastBanner';
import { StaffWorkModal } from '../components/modals/StaffWorkModal';
import { AddEditStaffModal } from '../components/modals/AddEditStaffModal';
import { ShiftModal } from '../components/modals/ShiftModal';
import { NewTaskModal } from '../components/modals/NewTaskModal';
import { RaiseTicketModal, type RaisedTicketEntry } from '../components/modals/RaiseTicketModal';
import { OverviewScreen } from '../screens/OverviewScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { RaiseTicketScreen } from '../screens/RaiseTicketScreen';
import { UnassignedScreen } from '../screens/UnassignedScreen';
import { ManageStaffScreen } from '../screens/ManageStaffScreen';

export const AppNavigator: React.FC = () => {
  const { loading, topTab, toastMessage, dismissToast, showToast } = useLibrary();
  const [raiseTicketOpen, setRaiseTicketOpen] = useState(false);
  const [notifications, setNotifications] = useState<RaisedTicketEntry[]>([]);

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      style={
        Platform.OS === 'web' && raiseTicketOpen
          ? ({
              filter: 'blur(4px)',
              transition: 'filter 160ms ease',
            } as never)
          : undefined
      }
    >
      <Header
        onOpenRaiseTicket={() => setRaiseTicketOpen(true)}
        notifications={notifications}
        onNotificationsRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
      />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#800020" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 bg-white"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-6">
            {topTab === 'roster' ? (
              <OverviewScreen />
            ) : topTab === 'notifications' ? (
              <NotificationsScreen />
            ) : topTab === 'tickets' ? (
              <RaiseTicketScreen />
            ) : topTab === 'unassigned' ? (
              <UnassignedScreen />
            ) : (
              <ManageStaffScreen />
            )}
          </View>
        </ScrollView>
      )}

      {/* Modals */}
      <StaffWorkModal />
      <AddEditStaffModal />
      <ShiftModal />
      <NewTaskModal />
      <RaiseTicketModal
        visible={raiseTicketOpen}
        onClose={() => setRaiseTicketOpen(false)}
        onSubmitTicket={(ticket) => {
          setNotifications((prev) => [ticket, ...prev]);
          showToast(`Ticket raised to ${ticket.toDept}!`);
        }}
      />

      {/* Centered Toast */}
      <ToastBanner message={toastMessage} onDismiss={dismissToast} />
    </SafeAreaView>
  );
};
