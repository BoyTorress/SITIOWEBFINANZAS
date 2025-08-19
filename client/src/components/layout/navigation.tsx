import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "next-themes";
import { Sun, Moon, LogOut, Menu, X, BarChart3, Calendar, CreditCard, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navigation() {
  const [location] = useLocation();
  const { logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { path: "/", label: "Dashboard", icon: BarChart3 },
    { path: "/schedule", label: "Horarios", icon: Calendar },
    { path: "/expenses", label: "Gastos", icon: CreditCard },
    { path: "/projections", label: "Proyecciones", icon: TrendingUp },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    return path !== "/" && location.startsWith(path);
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="apple-card sticky top-0 z-50 border-0 rounded-none backdrop-blur-xl bg-card/80">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-18">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-apple-blue to-apple-purple flex items-center justify-center shadow-lg">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-title font-bold text-foreground">FinanceApp</h1>
                <p className="text-caption text-muted-foreground">Brandon & Nadia</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-2 bg-apple-gray-1 dark:bg-apple-gray-1 rounded-2xl p-1.5">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "px-4 py-2.5 rounded-xl text-body font-medium transition-all duration-300 hover:scale-105",
                        "flex items-center space-x-2",
                        isActive(item.path) 
                          ? "bg-white dark:bg-apple-gray-3 text-foreground shadow-sm" 
                          : "text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-apple-gray-2"
                      )}
                    >
                      <IconComponent className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="w-10 h-10 rounded-2xl bg-apple-gray-2 dark:bg-apple-gray-2 hover:scale-110 transition-all duration-300 border-0"
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden w-10 h-10 rounded-2xl"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
              
              <Button
                variant="ghost"
                onClick={logout}
                className="hidden md:flex px-6 py-2.5 rounded-2xl text-apple-red hover:bg-apple-red hover:text-white transition-all duration-300 hover:scale-105"
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span className="text-body font-medium">Salir</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden backdrop-blur-xl bg-card/90 border-t border-border/20">
            <div className="px-6 py-4 space-y-2">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full justify-start px-4 py-3 rounded-2xl text-body font-medium transition-all duration-300",
                        "flex items-center space-x-3",
                        isActive(item.path) 
                          ? "bg-primary text-primary-foreground" 
                          : "hover:bg-apple-gray-2 dark:hover:bg-apple-gray-2"
                      )}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <IconComponent className="h-5 w-5" />
                      <span>{item.label}</span>
                    </Button>
                  </Link>
                );
              })}
              <Button
                variant="ghost"
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full justify-start px-4 py-3 rounded-2xl text-apple-red hover:bg-apple-red hover:text-white transition-all duration-300 flex items-center space-x-3"
              >
                <LogOut className="h-5 w-5" />
                <span>Salir</span>
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden backdrop-blur-xl bg-card/90 border-t border-border/20 fixed bottom-0 left-0 right-0 z-50 pb-safe">
        <div className="flex justify-around py-2 px-4">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant="ghost"
                  className={cn(
                    "flex flex-col items-center p-3 h-auto min-w-[4rem] transition-all duration-300",
                    isActive(item.path) 
                      ? "text-primary scale-110" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <IconComponent className="w-5 h-5 mb-1" />
                  <span className="text-xs font-medium">{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
