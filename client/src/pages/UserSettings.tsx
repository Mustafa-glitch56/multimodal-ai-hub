import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export function UserSettings() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch user preferences
  const { data: preferences, isLoading: preferencesLoading } = trpc.user.getPreferences.useQuery();

  // Update preferences mutation
  const updatePreferences = trpc.user.updatePreferences.useMutation({
    onSuccess: () => {
      setMessage({ type: 'success', text: "Your preferences have been updated." });
      setTimeout(() => setMessage(null), 3000);
    },
    onError: (error) => {
      setMessage({ type: 'error', text: error.message });
      setTimeout(() => setMessage(null), 3000);
    },
  });

  // Update profile mutation
  const updateProfile = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      setMessage({ type: 'success', text: "Your profile has been updated." });
      setTimeout(() => setMessage(null), 3000);
    },
    onError: (error) => {
      setMessage({ type: 'error', text: error.message });
      setTimeout(() => setMessage(null), 3000);
    },
  });

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    defaultLanguage: preferences?.defaultLanguage || "en",
    defaultImageResolution: preferences?.defaultImageResolution || "2k",
    defaultVideoResolution: preferences?.defaultVideoResolution || "1080p",
    defaultAspectRatio: preferences?.defaultAspectRatio || "16:9",
    defaultAudioLanguage: preferences?.defaultAudioLanguage || "en",
    autoSaveToGallery: preferences?.autoSaveToGallery ?? true,
    emailNotifications: preferences?.emailNotifications ?? true,
    theme: preferences?.theme || "light",
  });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updateProfile.mutateAsync({
        name: formData.name,
        email: formData.email,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreferencesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updatePreferences.mutateAsync({
        defaultLanguage: formData.defaultLanguage,
        defaultImageResolution: formData.defaultImageResolution,
        defaultVideoResolution: formData.defaultVideoResolution,
        defaultAspectRatio: formData.defaultAspectRatio,
        defaultAudioLanguage: formData.defaultAudioLanguage,
        autoSaveToGallery: formData.autoSaveToGallery,
        emailNotifications: formData.emailNotifications,
        theme: formData.theme,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (preferencesLoading) {
    return <div className="p-8">Loading preferences...</div>;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">User Settings</h1>
      
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message.text}
        </div>
      )}

      {/* Profile Settings */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your full name"
              />
            </div>

            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="your.email@example.com"
              />
            </div>

            <Button type="submit" disabled={isLoading || updateProfile.isPending}>
              {updateProfile.isPending ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Generation Preferences */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Generation Preferences</CardTitle>
          <CardDescription>Set your default generation settings</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePreferencesSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="language">Default Language</Label>
                <Select value={formData.defaultLanguage} onValueChange={(value) => setFormData({ ...formData, defaultLanguage: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="ja">Japanese</SelectItem>
                    <SelectItem value="zh">Chinese</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="imageResolution">Default Image Resolution</Label>
                <Select value={formData.defaultImageResolution} onValueChange={(value) => setFormData({ ...formData, defaultImageResolution: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1k">1K (1024x1024)</SelectItem>
                    <SelectItem value="2k">2K (2048x2048)</SelectItem>
                    <SelectItem value="4k">4K (4096x4096)</SelectItem>
                    <SelectItem value="8k">8K (8192x8192)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="videoResolution">Default Video Resolution</Label>
                <Select value={formData.defaultVideoResolution} onValueChange={(value) => setFormData({ ...formData, defaultVideoResolution: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="720p">720p</SelectItem>
                    <SelectItem value="1080p">1080p</SelectItem>
                    <SelectItem value="2k">2K</SelectItem>
                    <SelectItem value="4k">4K</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="aspectRatio">Default Aspect Ratio</Label>
                <Select value={formData.defaultAspectRatio} onValueChange={(value) => setFormData({ ...formData, defaultAspectRatio: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="16:9">16:9 (Widescreen)</SelectItem>
                    <SelectItem value="9:16">9:16 (Portrait)</SelectItem>
                    <SelectItem value="1:1">1:1 (Square)</SelectItem>
                    <SelectItem value="4:3">4:3 (Standard)</SelectItem>
                    <SelectItem value="21:9">21:9 (Ultrawide)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="audioLanguage">Default Audio Language</Label>
                <Select value={formData.defaultAudioLanguage} onValueChange={(value) => setFormData({ ...formData, defaultAudioLanguage: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="theme">Theme</Label>
                <Select value={formData.theme} onValueChange={(value) => setFormData({ ...formData, theme: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" disabled={isLoading || updatePreferences.isPending}>
              {updatePreferences.isPending ? "Saving..." : "Save Preferences"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>Control how you receive notifications</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePreferencesSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="autoSave">Auto-save to Gallery</Label>
              <Switch
                id="autoSave"
                checked={formData.autoSaveToGallery}
                onCheckedChange={(checked) => setFormData({ ...formData, autoSaveToGallery: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="emailNotifications">Email Notifications</Label>
              <Switch
                id="emailNotifications"
                checked={formData.emailNotifications}
                onCheckedChange={(checked) => setFormData({ ...formData, emailNotifications: checked })}
              />
            </div>

            <Button type="submit" disabled={isLoading || updatePreferences.isPending}>
              {updatePreferences.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
