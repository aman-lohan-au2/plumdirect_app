import React from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../contexts/AuthContext';
import { colors } from '../theme';
import AdminAddPlumberScreen from '../screens/admin/AdminAddPlumberScreen';
import AdminNotificationsScreen from '../screens/admin/AdminNotificationsScreen';
import AdminProfileScreen from '../screens/admin/AdminProfileScreen';
import AdminTabs from './AdminTabs';
import CustomerTabs from './CustomerTabs';
import PlumberTabs from './PlumberTabs';
import type { RootStackParamList } from './types';

import AdminPlumberCheckScreen from '../screens/admin/AdminPlumberCheckScreen';
import PhoneAuthScreen from '../screens/auth/PhoneAuthScreen';
import PlumberSignupScreen from '../screens/auth/PlumberSignupScreen';
import RoleGateScreen from '../screens/auth/RoleGateScreen';

import AddressEditScreen from '../screens/customer/AddressEditScreen';
import AddressesScreen from '../screens/customer/AddressesScreen';
import CustomerContactScreen from '../screens/customer/CustomerContactScreen';
import JobDetailsScreen from '../screens/customer/JobDetailsScreen';
import JobPostedScreen from '../screens/customer/JobPostedScreen';
import JobResponsesScreen from '../screens/customer/JobResponsesScreen';
import PickPlumbersScreen from '../screens/customer/PickPlumbersScreen';
import PlumberProfileScreen from '../screens/customer/PlumberProfileScreen';
import PostWizardScreen from '../screens/customer/PostWizardScreen';
import ResponderScreen from '../screens/customer/ResponderScreen';
import ReviewScreen from '../screens/customer/ReviewScreen';
import TipsScreen from '../screens/customer/TipsScreen';

import AlertsScreen from '../screens/plumber/AlertsScreen';
import BusinessBioScreen from '../screens/plumber/BusinessBioScreen';
import ContactInfoScreen from '../screens/plumber/ContactInfoScreen';
import CoverageAreaScreen from '../screens/plumber/CoverageAreaScreen';
import DocumentsScreen from '../screens/plumber/DocumentsScreen';
import GalleryScreen from '../screens/plumber/GalleryScreen';
import HoursScreen from '../screens/plumber/HoursScreen';
import JobDetailScreen from '../screens/plumber/JobDetailScreen';
import JobsListScreen from '../screens/plumber/JobsListScreen';
import MembershipScreen from '../screens/plumber/MembershipScreen';
import PickedJobScreen from '../screens/plumber/PickedJobScreen';
import ReviewsScreen from '../screens/plumber/ReviewsScreen';
import SavedJobsScreen from '../screens/plumber/SavedJobsScreen';
import ServicesScreen from '../screens/plumber/ServicesScreen';

import { ContactUsScreen, FeedbackScreen, HelpCentreScreen, LegalScreen } from '../screens/shared/HelpScreens';
import PhotoViewerScreen from '../screens/shared/PhotoViewerScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * One stack for the whole app, like the Flutter Navigator. RoleGate is the
 * welcome screen and sends a signed-in user on to their side of the app.
 */
export default function RootNavigator() {
  const { isAuthLoading } = useAuth();
  if (isAuthLoading) return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;

  return (
    <Stack.Navigator
      initialRouteName="RoleGate"
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas }, animation: 'slide_from_right' }}>
      <Stack.Screen name="RoleGate" component={RoleGateScreen} />
      <Stack.Screen name="PhoneAuth" component={PhoneAuthScreen} />
      <Stack.Screen name="PlumberSignup" component={PlumberSignupScreen} />
      <Stack.Screen name="AdminDashboard" component={AdminTabs} />
      <Stack.Screen name="AdminPlumberCheck" component={AdminPlumberCheckScreen} />
      <Stack.Screen name="AdminProfile" component={AdminProfileScreen} />
      <Stack.Screen name="AdminNotifications" component={AdminNotificationsScreen} />
      <Stack.Screen name="AdminAddPlumber" component={AdminAddPlumberScreen} />

      <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
      <Stack.Screen name="PlumberTabs" component={PlumberTabs} />

      <Stack.Screen name="PostWizard" component={PostWizardScreen} />
      <Stack.Screen name="JobPosted" component={JobPostedScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="PickPlumbers" component={PickPlumbersScreen} />
      <Stack.Screen name="JobResponses" component={JobResponsesScreen} />
      <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
      <Stack.Screen name="Responder" component={ResponderScreen} />
      <Stack.Screen name="PlumberProfile" component={PlumberProfileScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} />
      <Stack.Screen name="CustomerContact" component={CustomerContactScreen} />
      <Stack.Screen name="Addresses" component={AddressesScreen} />
      <Stack.Screen name="AddressEdit" component={AddressEditScreen} />
      <Stack.Screen name="Tips" component={TipsScreen} />

      <Stack.Screen name="JobDetail" component={JobDetailScreen} />
      <Stack.Screen name="PickedJob" component={PickedJobScreen} />
      <Stack.Screen name="JobsList" component={JobsListScreen} />
      <Stack.Screen name="BusinessBio" component={BusinessBioScreen} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} />
      <Stack.Screen name="Gallery" component={GalleryScreen} />
      <Stack.Screen name="ContactInfo" component={ContactInfoScreen} />
      <Stack.Screen name="SavedJobs" component={SavedJobsScreen} />
      <Stack.Screen name="Membership" component={MembershipScreen} />
      <Stack.Screen name="Documents" component={DocumentsScreen} />
      <Stack.Screen name="CoverageArea" component={CoverageAreaScreen} />
      <Stack.Screen name="Services" component={ServicesScreen} />
      <Stack.Screen name="Hours" component={HoursScreen} />
      <Stack.Screen name="Alerts" component={AlertsScreen} />

      <Stack.Screen name="HelpCentre" component={HelpCentreScreen} />
      <Stack.Screen name="ContactUs" component={ContactUsScreen} />
      <Stack.Screen name="Feedback" component={FeedbackScreen} />
      <Stack.Screen name="Legal" component={LegalScreen} />
      <Stack.Screen name="PhotoViewer" component={PhotoViewerScreen} options={{ animation: 'fade' }} />
    </Stack.Navigator>
  );
}
