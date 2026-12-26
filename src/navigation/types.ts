import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import type { JobStage } from '../types/models';

export type CustomerTabParamList = {
  /** scrollToTypes: a changing number (e.g. Date.now()) that scrolls the screen down to the job types */
  PostTab: { scrollToTypes?: number } | undefined;
  MyJobsTab: undefined;
  CustomerUpdatesTab: undefined;
  CustomerAccountTab: undefined;
};

export type AdminTabParamList = {
  AdminOverviewTab: undefined;
  AdminPlumbersTab: undefined;
  AdminJobsTab: undefined;
  AdminDisputesTab: undefined;
};

export type PlumberTabParamList = {
  HomeTab: undefined;
  JobsTab: undefined;
  PlumberUpdatesTab: undefined;
  PlumberAccountTab: undefined;
};

export type Audience = 'customer' | 'plumber';
export type LegalDoc = 'customerTerms' | 'customerPrivacy' | 'plumberTerms' | 'plumberPrivacy';

/**
 * Every screen. Tabs sit inside CustomerTabs / PlumberTabs; everything else
 * is pushed on the one root stack, like the Flutter app's Navigator.
 */
export type RootStackParamList = {
  // Start, sign-in, admin
  RoleGate: undefined;
  /** Resolves the promise from verifyPhone() with the id in `requestId`. */
  PhoneAuth: { requestId: string; title?: string; intro?: string };
  PlumberSignup: undefined;
  AdminDashboard: NavigatorScreenParams<AdminTabParamList> | undefined;
  AdminPlumberCheck: { plumberId: string };
  AdminProfile: undefined;
  AdminNotifications: undefined;
  AdminAddPlumber: undefined;

  // Tab apps
  CustomerTabs: NavigatorScreenParams<CustomerTabParamList> | undefined;
  PlumberTabs: NavigatorScreenParams<PlumberTabParamList> | undefined;

  // Customer
  PostWizard: { categoryId: string; emergency?: boolean };
  JobPosted: { jobId: string; notified: number; area: string; emergency: boolean; invited?: number };
  PickPlumbers: { jobId: string; firstTime?: boolean; notified?: number };
  JobResponses: { jobId: string };
  /** The customer's own job, as posted. */
  JobDetails: { jobId: string };
  Responder: { jobId: string; plumberId: string };
  PlumberProfile: { plumberId: string; jobId?: string };
  Review: { jobId: string; plumberId: string; plumberName: string; reason?: string };
  CustomerContact: undefined;
  Addresses: undefined;
  /** Edit one saved address, or add one when `index` is missing. */
  AddressEdit: { index?: number };
  Tips: undefined;

  // Plumber
  JobDetail: { jobId: string };
  PickedJob: { jobId: string };
  JobsList: { stages: JobStage[]; title: string; emptyText: string };
  BusinessBio: undefined;
  Reviews: undefined;
  Gallery: undefined;
  ContactInfo: undefined;
  SavedJobs: undefined;
  Membership: undefined;
  Documents: undefined;
  CoverageArea: undefined;
  Services: undefined;
  Hours: undefined;
  Alerts: undefined;

  // Shared
  HelpCentre: { audience: Audience };
  ContactUs: { audience: Audience };
  Feedback: undefined;
  Legal: { doc: LegalDoc };
  /** Full-screen photo viewer. */
  PhotoViewer: { urls: string[]; index: number };
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
