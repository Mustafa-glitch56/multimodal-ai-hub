import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import {
  LayoutGrid,
  ImagePlus,
  Video,
  Mic,
  Package,
  FolderOpen,
  Image as ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const [location, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-4 rounded-2xl">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-white">Multimodal AI Hub</h1>
            <p className="text-xl text-slate-300">
              Professional Multimedia Creation Platform
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-slate-400 max-w-md mx-auto">
              Create stunning images, videos, and audio content with AI-powered tools
            </p>
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              size="lg"
              className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-8"
            >
              Sign In to Get Started
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const navigationItems = [
    { label: "Dashboard", href: "/", icon: LayoutGrid },
    { label: "Create", items: [
      { label: "Image", href: "/create/image", icon: ImagePlus },
      { label: "Video", href: "/create/video", icon: Video },
      { label: "Audio", href: "/create/audio", icon: Mic },
    ]},
    { label: "Batch Manager", href: "/batch", icon: Package },
    { label: "Projects", href: "/projects", icon: FolderOpen },
    { label: "Gallery", href: "/gallery", icon: ImageIcon },
    { label: "Settings", href: "/settings", icon: Settings },
  ];

  const isActive = (href: string) => location === href;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                AI Hub
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              {user?.name || user?.email}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => logout()}
              className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[calc(100vh-64px)]">
            <nav className="p-4 space-y-2">
              {navigationItems.map((item) => {
                if ("items" in item && item.items) {
                  // Submenu
                  return (
                    <div key={item.label} className="space-y-1">
                      <div className="px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        {item.label}
                      </div>
                      {item.items.map((subitem) => {
                        const Icon = subitem.icon;
                        return (
                          <button
                            key={subitem.href}
                            onClick={() => navigate(subitem.href)}
                            className={cn(
                              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                              isActive(subitem.href)
                                ? "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            )}
                          >
                            <Icon className="w-4 h-4" />
                            {subitem.label}
                          </button>
                        );
                      })}
                    </div>
                  );
                }

                const Icon = item.icon;
                const href = "href" in item ? item.href : undefined;
                if (!href) return null;
                return (
                  <button
                    key={href}
                    onClick={() => navigate(href)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive(item.href!)
                        ? "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-64px)] overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
