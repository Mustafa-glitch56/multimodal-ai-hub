import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ImagePlus, Video, Mic, Zap, TrendingUp, Clock } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const creationTools = [
    {
      title: "Image Generator",
      description: "Create stunning images with Nano Banana Pro at 4K resolution",
      icon: ImagePlus,
      href: "/create/image",
      color: "from-blue-500 to-cyan-500",
    },
    {
      title: "Video Generator",
      description: "Generate videos with Veo 3.1 and consistent characters",
      icon: Video,
      href: "/create/video",
      color: "from-purple-500 to-pink-500",
    },
    {
      title: "Audio Generator",
      description: "Convert text to speech with emotional tones in Arabic & English",
      icon: Mic,
      href: "/create/audio",
      color: "from-orange-500 to-red-500",
    },
  ];

  const stats = [
    { label: "Total Projects", value: "0", icon: TrendingUp },
    { label: "Media Items", value: "0", icon: Zap },
    { label: "Generation Time", value: "0h", icon: Clock },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
          Welcome back, {user?.name || "Creator"}! 👋
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Create professional multimedia content with AI-powered tools
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-slate-200 dark:border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <Icon className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Creation Tools */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Start Creating
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Choose a tool to begin your creative journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {creationTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Card
                key={tool.title}
                className="border-slate-200 dark:border-slate-800 hover:shadow-lg transition-shadow cursor-pointer overflow-hidden group"
                onClick={() => navigate(tool.href)}
              >
                <div className={`h-32 bg-gradient-to-br ${tool.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
                <CardHeader className="relative -mt-16">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${tool.color} p-2.5 mb-4`}>
                    <Icon className="w-full h-full text-white" />
                  </div>
                  <CardTitle className="text-xl">{tool.title}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(tool.href);
                    }}
                  >
                    Get Started
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Recent Activity
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            No recent projects yet. Start creating to see your work here.
          </p>
        </div>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <div className="text-slate-400 mb-4">
                <Zap className="w-12 h-12 mx-auto opacity-50" />
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Your recent projects will appear here
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
