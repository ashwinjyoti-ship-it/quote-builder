import { Switch, Route } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import QuoteBuilder from "@/pages/QuoteBuilder";
import ManageEquipment from "@/pages/ManageEquipment";
import NotFound from "@/pages/not-found";
import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";

function ThemeToggle({ theme, setTheme }: { theme: string; setTheme: (t: string) => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      data-testid="button-theme-toggle"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="h-8 w-8"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function AppLayout({ children, theme, setTheme }: { children: React.ReactNode; theme: string; setTheme: (t: string) => void }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-label="Quote Builder">
              <rect width="32" height="32" rx="6" fill="hsl(222 47% 18%)"/>
              <path d="M7 10h14M7 14h10M7 18h12M7 22h8" stroke="hsl(42 96% 55%)" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="24" cy="22" r="4" fill="hsl(42 96% 55%)"/>
              <path d="M22.5 22l1 1 2-2" stroke="hsl(222 47% 14%)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="font-semibold text-sm tracking-tight text-foreground">Quote Builder</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">Sound Equipment Hire</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">
        {children}
      </main>
      <footer className="border-t border-border mt-12 py-4">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>NCPA Sound Equipment Hire</span>
          <a href="https://www.perplexity.ai/computer" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
            Created with Perplexity Computer
          </a>
        </div>
      </footer>
    </div>
  );
}

function Router() {
  const [theme, setThemeState] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  );

  const setTheme = (t: string) => {
    setThemeState(t);
    document.documentElement.classList.toggle("dark", t === "dark");
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, []);

  return (
    <AppLayout theme={theme} setTheme={setTheme}>
      <Router hook={useHashLocation}>
        <Switch>
          <Route path="/" component={QuoteBuilder} />
          <Route path="/manage" component={ManageEquipment} />
          <Route component={NotFound} />
        </Switch>
      </Router>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
