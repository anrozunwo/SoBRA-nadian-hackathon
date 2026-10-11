import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from '@/lib/theme';
import { I18nProvider } from '@/lib/i18n';
import ScrollToTop from './components/ScrollToTop';
import Landing from './pages/Landing';
import Configure from './pages/Configure';
import Review from './pages/Review';
import ResearchProgress from './pages/ResearchProgress';
import Results from './pages/Results';
import Projects from './pages/Projects';
import Guide from './pages/Guide';
import SimpleGuide from './pages/SimpleGuide';
import ReportShort from './pages/ReportShort';
import AppShell from '@/components/AppShell';
import { LockProvider } from '@/lib/lock';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <LockProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Landing />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/guide/simple" element={<SimpleGuide />} />
          <Route path="/research/:id" element={<ResearchProgress />} />
          <Route path="/results/:id" element={<Results />} />
          <Route path="/r/:id" element={<ReportShort />} />
          <Route path="/configure" element={<Configure />} />
          <Route path="/review" element={<Review />} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
    </LockProvider>
  );
};

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClientInstance}>
            <Router>
              <ScrollToTop />
              <AuthenticatedApp />
            </Router>
            <Toaster />
          </QueryClientProvider>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}

export default App