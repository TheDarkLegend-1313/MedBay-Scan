import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ScanProvider } from "./contexts/scan-context";
import { MobileLayout } from "./components/layout/mobile-layout";

// Pages
import HomePage from "./pages/home";
import ScanPage from "./pages/scan";
import PurposePage from "./pages/purpose";
import ResultPage from "./pages/result";
import HistoryPage from "./pages/history";
import HistoryDetailPage from "./pages/history-detail";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <MobileLayout>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/scan" component={ScanPage} />
        <Route path="/purpose" component={PurposePage} />
        <Route path="/result" component={ResultPage} />
        <Route path="/history" component={HistoryPage} />
        <Route path="/history/:id" component={HistoryDetailPage} />
        <Route component={NotFound} />
      </Switch>
    </MobileLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ScanProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </ScanProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
