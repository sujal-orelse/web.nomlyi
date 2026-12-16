import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { AuthProvider } from '@/hooks/useAuth';
import { SiteDataProvider } from '@/hooks/useSiteData';
import { LanguageProvider } from '@/i18n/translations';
import { ToastProvider } from '@/components/ui/Toast';
import { DrawerProvider } from '@/components/drawers/DrawerContext';
import { Layout } from '@/components/layout/Layout';
import { HomePage } from '@/features/home/HomePage';
import { DestinationsPage, DestinationDetailPage } from '@/features/destinations/DestinationsPage';
import { ColivePage } from '@/features/rooms/ColivePage';
import { CoworkPage } from '@/features/cowork/CoworkPage';
import { BusinessOpsPage } from '@/features/business/BusinessOpsPage';
import { WellnessPage } from '@/features/wellness/WellnessPage';
import { TeamRetreatsPage } from '@/features/retreats/TeamRetreatsPage';
import { EventsPage } from '@/features/events/EventsPage';
import { ThePostPage } from '@/features/posts/ThePostPage';
import { MembershipPage } from '@/features/membership/MembershipPage';
import { DealsPage } from '@/features/deals/DealsPage';
import { TrailPage } from '@/features/pages/TrailPage';
import { BrandPage } from '@/features/pages/BrandPage';
import {
  AboutPage,
  ContactPage,
  FaqsPage,
  LegalPage,
  NotFoundPage,
  StyleguidePage,
} from '@/features/pages/InfoPages';
import { AccountBookingsPage } from '@/features/account/AccountBookingsPage';
import { AdminPage } from '@/features/admin/AdminPage';
import { EcosystemPage } from '@/features/ecosystem/EcosystemPage';
import { JoinPage } from '@/features/join/JoinPage';
import { PlanWithNomiPage } from '@/features/nomi/PlanWithNomiPage';

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <SiteDataProvider>
              <DrawerProvider>
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/destinations" element={<DestinationsPage />} />
                    <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
                    <Route path="/trail" element={<TrailPage />} />
                    <Route path="/colive" element={<ColivePage />} />
                    <Route path="/cowork" element={<CoworkPage />} />
                    <Route path="/business-ops" element={<BusinessOpsPage />} />
                    <Route path="/wellness" element={<WellnessPage />} />
                    <Route path="/team-retreats" element={<TeamRetreatsPage />} />
                    <Route path="/events" element={<EventsPage />} />
                    <Route path="/the-post" element={<ThePostPage />} />
                    <Route path="/the-post/:slug" element={<ThePostPage />} />
                    <Route path="/membership" element={<MembershipPage />} />
                    <Route path="/ecosystem" element={<EcosystemPage />} />
                    <Route path="/join" element={<JoinPage />} />
                    <Route path="/plan-with-nomi" element={<PlanWithNomiPage />} />
                    <Route path="/deals" element={<DealsPage />} />
                    <Route path="/brand" element={<BrandPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/faqs" element={<FaqsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/legal" element={<LegalPage />} />
                    <Route path="/styleguide" element={<StyleguidePage />} />
                    <Route path="/login" element={<AccountBookingsPage initialMode="login" />} />
                    <Route path="/register" element={<AccountBookingsPage initialMode="register" />} />
                    <Route path="/account" element={<Navigate to="/account/bookings" replace />} />
                    <Route path="/account/bookings" element={<AccountBookingsPage />} />
                    <Route path="/admin" element={<AdminPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Layout>
              </DrawerProvider>
            </SiteDataProvider>
          </AuthProvider>
        </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
