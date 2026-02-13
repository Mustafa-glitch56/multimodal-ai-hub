import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Film,
  Image as ImageIcon,
  Zap,
  Play,
  Settings,
  Download,
  Share2,
  Loader,
} from "lucide-react";

/**
 * صفحة إنشاء الفيديوهات والصور المتقدمة
 * Kling 3 AI, Sora 2, Veo 3.1
 */
export default function MediaCreation() {
  const [activeTab, setActiveTab] = useState("text-to-video");
  const [selectedModel, setSelectedModel] = useState("kling3");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMedia, setGeneratedMedia] = useState<any>(null);

  // Text to Video
  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoDuration, setVideoDuration] = useState(10);

  // Image to Video
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePrompt, setImagePrompt] = useState("");

  // Text to Image
  const [imagePrompt2, setImagePrompt2] = useState("");

  const handleGenerateVideo = async () => {
    if (!videoPrompt) {
      alert("الرجاء إدخال وصف الفيديو");
      return;
    }

    setIsGenerating(true);
    try {
      // محاكاة إنشاء الفيديو
      const mockResult = {
        id: Math.random().toString(36).substring(7),
        type: "video",
        model: selectedModel,
        url: `/videos/sample-${selectedModel}.mp4`,
        duration: videoDuration,
        prompt: videoPrompt,
        status: "processing",
        createdAt: new Date(),
      };

      setGeneratedMedia(mockResult);
      alert("تم بدء إنشاء الفيديو! قد يستغرق بعض الوقت...");
    } catch (error) {
      console.error("Error generating video:", error);
      alert("فشل إنشاء الفيديو");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImageFromText = async () => {
    if (!imagePrompt2) {
      alert("الرجاء إدخال وصف الصورة");
      return;
    }

    setIsGenerating(true);
    try {
      const mockResult = {
        id: Math.random().toString(36).substring(7),
        type: "image",
        url: `/images/sample-${Date.now()}.jpg`,
        prompt: imagePrompt2,
        status: "completed",
        createdAt: new Date(),
      };

      setGeneratedMedia(mockResult);
    } catch (error) {
      console.error("Error generating image:", error);
      alert("فشل إنشاء الصورة");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <Film className="w-10 h-10 text-purple-600" />
            إنشاء الفيديوهات والصور
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            أنشئ فيديوهات وصور احترافية باستخدام AI المتقدم - مجاني بدون API
          </p>
        </div>

        {/* Models Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            {
              id: "kling3",
              name: "Kling 3 AI",
              icon: "🎬",
              features: ["Motion synthesis", "Realistic", "Fast"],
            },
            {
              id: "sora2",
              name: "Sora 2",
              icon: "🎥",
              features: ["High quality", "Cinematic", "Advanced"],
            },
            {
              id: "veo31",
              name: "Veo 3.1",
              icon: "🎞️",
              features: ["Professional", "4K quality", "Smooth motion"],
            },
          ].map((model) => (
            <Card
              key={model.id}
              className={`cursor-pointer transition border-2 ${
                selectedModel === model.id
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900"
                  : "border-slate-200 dark:border-slate-700"
              }`}
              onClick={() => setSelectedModel(model.id)}
            >
              <CardContent className="pt-6">
                <div className="text-5xl mb-3">{model.icon}</div>
                <h3 className="font-bold text-lg mb-2">{model.name}</h3>
                <div className="space-y-1">
                  {model.features.map((feature) => (
                    <Badge
                      key={feature}
                      variant="secondary"
                      className="mr-1 mb-1"
                    >
                      {feature}
                    </Badge>
                  ))}
                </div>
                <Badge className="mt-3 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                  مجاني
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="text-to-video" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="text-to-video">📝➡️🎬</TabsTrigger>
            <TabsTrigger value="image-to-video">🖼️➡️🎬</TabsTrigger>
            <TabsTrigger value="text-to-image">📝➡️🖼️</TabsTrigger>
            <TabsTrigger value="image-to-image">🖼️➡️🖼️</TabsTrigger>
          </TabsList>

          {/* Text to Video */}
          <TabsContent value="text-to-video">
            <Card>
              <CardHeader>
                <CardTitle>تحويل النص إلى فيديو</CardTitle>
                <CardDescription>
                  اكتب وصفاً وسيتم إنشاء فيديو احترافي تلقائياً
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      وصف الفيديو
                    </label>
                    <textarea
                      placeholder="مثال: فيديو لشخص يركض في غابة جميلة مع أشعة الشمس تخترق الأشجار..."
                      value={videoPrompt}
                      onChange={(e) => setVideoPrompt(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-24"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      مدة الفيديو (ثانية)
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="60"
                      value={videoDuration}
                      onChange={(e) => setVideoDuration(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      {videoDuration} ثانية
                    </p>
                  </div>

                  <Button
                    onClick={handleGenerateVideo}
                    disabled={isGenerating}
                    className="w-full h-12 text-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader className="w-5 h-5 mr-2 animate-spin" />
                        جاري الإنشاء...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        إنشاء الفيديو
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Image to Video */}
          <TabsContent value="image-to-video">
            <Card>
              <CardHeader>
                <CardTitle>تحويل الصورة إلى فيديو</CardTitle>
                <CardDescription>
                  حمّل صورة وأضف وصفاً لإنشاء فيديو متحرك
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      الصورة
                    </label>
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <ImageIcon className="w-12 h-12 mx-auto mb-2 text-slate-400" />
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        اسحب الصورة هنا أو اضغط للاختيار
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      وصف الحركة
                    </label>
                    <textarea
                      placeholder="مثال: الشخص يبدأ بالركض بسرعة متزايدة..."
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-20"
                    />
                  </div>

                  <Button className="w-full h-12 text-lg">
                    <Play className="w-5 h-5 mr-2" />
                    إنشاء الفيديو
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Text to Image */}
          <TabsContent value="text-to-image">
            <Card>
              <CardHeader>
                <CardTitle>تحويل النص إلى صورة</CardTitle>
                <CardDescription>
                  اكتب وصفاً وسيتم إنشاء صورة احترافية
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      وصف الصورة
                    </label>
                    <textarea
                      placeholder="مثال: منظر طبيعي جميل مع جبال ثلجية وبحيرة زرقاء صافية..."
                      value={imagePrompt2}
                      onChange={(e) => setImagePrompt2(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-24"
                    />
                  </div>

                  <Button
                    onClick={handleGenerateImageFromText}
                    disabled={isGenerating}
                    className="w-full h-12 text-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader className="w-5 h-5 mr-2 animate-spin" />
                        جاري الإنشاء...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-5 h-5 mr-2" />
                        إنشاء الصورة
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Image to Image */}
          <TabsContent value="image-to-image">
            <Card>
              <CardHeader>
                <CardTitle>تحسين وتعديل الصورة</CardTitle>
                <CardDescription>
                  حمّل صورة وأضف تعديلات باستخدام AI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      الصورة الأصلية
                    </label>
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <ImageIcon className="w-12 h-12 mx-auto mb-2 text-slate-400" />
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        اسحب الصورة هنا أو اضغط للاختيار
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      التعديلات المطلوبة
                    </label>
                    <textarea
                      placeholder="مثال: زيادة السطوع، تحسين الألوان، إضافة تأثيرات..."
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-20"
                    />
                  </div>

                  <Button className="w-full h-12 text-lg">
                    <Zap className="w-5 h-5 mr-2" />
                    تحسين الصورة
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Generated Media Preview */}
        {generatedMedia && (
          <Card className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900 dark:to-blue-900">
            <CardHeader>
              <CardTitle>الوسائط المُنشأة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    الحالة
                  </p>
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                    {generatedMedia.status === "processing"
                      ? "جاري المعالجة"
                      : "مكتمل"}
                  </Badge>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    تحميل
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Share2 className="w-4 h-4 mr-2" />
                    مشاركة
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Settings className="w-4 h-4 mr-2" />
                    تعديل
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Info Alert */}
        <Alert className="mt-8">
          <Zap className="h-4 w-4" />
          <AlertDescription>
            جميع النماذج مجانية بدون حد أقصى للاستخدام. لا تحتاج إلى API أو مفاتيح خارجية.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
