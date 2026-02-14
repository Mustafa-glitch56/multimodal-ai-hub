import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Dashboard from "./pages/Dashboard";
import ImageGenerator from "./pages/ImageGenerator";
import VideoGenerator from "./pages/VideoGenerator";
import AudioGenerator from "./pages/AudioGenerator";
import BatchManager from "./pages/BatchManager";
import Projects from "./pages/Projects";
import Gallery from "./pages/Gallery";
import Settings from "./pages/Settings";
import CryptoPayment from "./pages/CryptoPayment";
import Referrals from "./pages/Referrals";
import Analytics from "./pages/Analytics";
import AdvancedSettings from "./pages/AdvancedSettings";
import AdminDashboard from "./pages/AdminDashboard";
import NotificationCenter from "./pages/NotificationCenter";
import ReferralsAdvanced from "./pages/ReferralsAdvanced";
import EncryptionSecurity from "./pages/EncryptionSecurity";
import BlockchainVerification from "./pages/BlockchainVerification";
import WalletIntegration from "./pages/WalletIntegration";
import MediaCreation from "./pages/MediaCreation";
import HybridMediaStudio from "./pages/HybridMediaStudio";
import AdvancedPaymentSystem from "./pages/AdvancedPaymentSystem";
import { UserSettings } from "./pages/UserSettings";
import MainLayout from "./components/MainLayout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/create/image" component={ImageGenerator} />
      <Route path="/create/video" component={VideoGenerator} />
      <Route path="/create/audio" component={AudioGenerator} />
      <Route path="/batch" component={BatchManager} />
      <Route path="/projects" component={Projects} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/settings" component={Settings} />
      <Route path="/payments" component={CryptoPayment} />
      <Route path="/referrals" component={Referrals} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/advanced-settings" component={AdvancedSettings} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/notifications" component={NotificationCenter} />
      <Route path="/referrals-advanced" component={ReferralsAdvanced} />
      <Route path="/encryption-security" component={EncryptionSecurity} />
      <Route path="/blockchain-verification" component={BlockchainVerification} />
      <Route path="/wallet-integration" component={WalletIntegration} />
      <Route path="/media-creation" component={MediaCreation} />
      <Route path="/hybrid-media-studio" component={HybridMediaStudio} />
      <Route path="/advanced-payment" component={AdvancedPaymentSystem} />
      <Route path="/user-settings" component={UserSettings} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <MainLayout>
            <Router />
          </MainLayout>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
