import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter, Redirect } from 'wouter';
import { MainLayout } from '@/components/layout/main-layout';
import { useAuth } from '@/hooks/use-auth';

// Pages
import Login from '@/pages/login';
import Dashboard from '@/pages/dashboard';
import SemesterGuardian from '@/pages/semester-guardian';
import PromptToReel from '@/pages/prompt-to-reel';
import PromptEditor from '@/pages/prompt-editor';
import CreatorMemory from '@/pages/creator-memory';
import Workspaces from '@/pages/workspaces';
import Schedule from '@/pages/schedule';
import GrowthSimulator from '@/pages/growth-simulator';
import Analytics from '@/pages/analytics';
import Burnout from '@/pages/burnout';

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  return (
    <MainLayout>
      <Component />
    </MainLayout>
  );
}

function Router() {
  const { isAuthenticated } = useAuth();
  
  return (
    <Switch>
      <Route path="/login">
        {isAuthenticated ? <Redirect to="/" /> : <Login />}
      </Route>
      
      {/* Protected Routes */}
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/semester-guardian" component={() => <ProtectedRoute component={SemesterGuardian} />} />
      <Route path="/prompt-to-reel" component={() => <ProtectedRoute component={PromptToReel} />} />
      <Route path="/prompt-editor" component={() => <ProtectedRoute component={PromptEditor} />} />
      <Route path="/creator-memory" component={() => <ProtectedRoute component={CreatorMemory} />} />
      <Route path="/workspaces" component={() => <ProtectedRoute component={Workspaces} />} />
      <Route path="/schedule" component={() => <ProtectedRoute component={Schedule} />} />
      <Route path="/growth-simulator" component={() => <ProtectedRoute component={GrowthSimulator} />} />
      <Route path="/analytics" component={() => <ProtectedRoute component={Analytics} />} />
      <Route path="/burnout" component={() => <ProtectedRoute component={Burnout} />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
