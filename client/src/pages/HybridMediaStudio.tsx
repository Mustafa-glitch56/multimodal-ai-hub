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
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { trpc } from "@/lib/trpc";

/**
 * استوديو الوسائط الهجين المتقدم
 * Replicate + Hugging Face + Runway
 * جودة حتى 8K
 */
export default function HybridMediaStudio() {
  const [activeTab, setActiveTab] = useState("text-to-video");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMedia, setGeneratedMedia] = useState<any>(null);

  // Text to Video
  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoDuration, setVideoDuration] = useState(10);
  const [videoResolution, setVideoResolution] = useState("1080p");
  const [videoFps, setVideoFps] = useState(30);

  // Image to Video
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageVideoResolution, setImageVideoResolution] = useState("1080p");

  // Text to Image
  const [imagePrompt2, setImagePrompt2] = useState("");
  const [imageResolution, setImageResolution] = useState("1024x1024");

  // tRPC hooks
  const generateVideoMutation = trpc.hybridMedia.generateVideo.useMutation();
  const generateImageMutation = trpc.hybridMedia.generateImage.useMutation();
  const getVideoStatusQuery = trpc.hybridMedia.getVideoStatus.useQuery(
    { videoId: generatedMedia?.videoId || "" },
    { enabled: !!generatedMedia?.videoId && generatedMedia?.status === "processing" }
  );

  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) {
      alert("الرجاء إدخال وصف الفيديو");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateVideoMutation.mutateAsync({
        prompt: videoPrompt,
        duration: videoDuration,
        resolution: videoResolution as any,
        fps: videoFps,
      });

      setGeneratedMedia({
        ...result,
        type: "video",
        createdAt: new Date(),
      });
    } catch (error) {
      console.error("Error generating video:", error);
      alert("فشل إنشاء الفيديو");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt2.trim()) {
      alert("الرجاء إدخال وصف الصورة");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateImageMutation.mutateAsync({
        prompt: imagePrompt2,
        resolution: imageResolution as any,
      });

      setGeneratedMedia({
        ...result,
        type: "image",
        createdAt: new Date(),
      });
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
          <div className="flex items-center gap-3 mb-2">
            <Film className="w-10 h-10 text-purple-600" />
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
              استوديو الوسائط الهجين
            </h1>
            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              8K Pro
            </Badge>
          </div>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            أنشئ فيديوهات وصور احترافية بجودة 8K باستخدام أفضل نماذج AI الحقيقية
          </p>
        </div>

        {/* Technology Stack */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            {
              name: "Replicate",
              icon: "🎬",
              description: "فيديوهات احترافية",
              features: ["8K Support", "60 FPS", "Advanced Models"],
            },
            {
              name: "Hugging Face",
              icon: "🖼️",
              description: "صور عالية الجودة",
              features: ["4K Resolution", "Stable Diffusion 3", "Fast"],
            },
            {
              name: "Runway",
              icon: "🎥",
              description: "فيديوهات متقدمة",
              features: ["Gen-3 Model", "Real-time", "Professional"],
            },
          ].map((tech) => (
            <Card key={tech.name} className="border-2 border-slate-200 dark:border-slate-700">
              <CardContent className="pt-6">
                <div className="text-5xl mb-3">{tech.icon}</div>
                <h3 className="font-bold text-lg mb-1">{tech.name}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  {tech.description}
                </p>
                <div className="space-y-1">
                  {tech.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-3 h-3 text-green-500" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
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
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  تحويل النص إلى فيديو
                </CardTitle>
                <CardDescription>
                  اكتب وصفاً وسيتم إنشاء فيديو احترافي بجودة 8K
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      وصف الفيديو
                    </label>
                    <textarea
                      placeholder="مثال: فيديو سينمائي لشخص يركض في غابة جميلة مع أشعة الشمس الذهبية تخترق الأشجار، حركة سلسة وواقعية جداً..."
                      value={videoPrompt}
                      onChange={(e) => setVideoPrompt(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-24"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        الدقة
                      </label>
                      <select
                        value={videoResolution}
                        onChange={(e) => setVideoResolution(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
                      >
                        <option value="720p">HD (720p)</option>
                        <option value="1080p">Full HD (1080p)</option>
                        <option value="2k">2K</option>
                        <option value="4k">4K Ultra HD</option>
                        <option value="8k">8K Ultra HD</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        عدد الإطارات (FPS)
                      </label>
                      <select
                        value={videoFps}
                        onChange={(e) => setVideoFps(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
                      >
                        <option value="24">24 FPS</option>
                        <option value="30">30 FPS</option>
                        <option value="60">60 FPS</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      مدة الفيديو: {videoDuration} ثانية
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="60"
                      value={videoDuration}
                      onChange={(e) => setVideoDuration(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>

                  <Button
                    onClick={handleGenerateVideo}
                    disabled={isGenerating || generateVideoMutation.isPending}
                    className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    {isGenerating || generateVideoMutation.isPending ? (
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
                  حمّل صورة وأضف وصفاً لإنشاء فيديو متحرك احترافي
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
                      placeholder="مثال: الشخص يبدأ بالركض بسرعة متزايدة مع حركة كاميرا سلسة..."
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-20"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      الدقة
                    </label>
                    <select
                      value={imageVideoResolution}
                      onChange={(e) => setImageVideoResolution(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
                    >
                      <option value="720p">HD (720p)</option>
                      <option value="1080p">Full HD (1080p)</option>
                      <option value="2k">2K</option>
                      <option value="4k">4K Ultra HD</option>
                      <option value="8k">8K Ultra HD</option>
                    </select>
                  </div>

                  <Button className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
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
                  اكتب وصفاً وسيتم إنشاء صورة احترافية بجودة عالية جداً
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      وصف الصورة
                    </label>
                    <textarea
                      placeholder="مثال: منظر طبيعي جميل مع جبال ثلجية وبحيرة زرقاء صافية وسماء صافية..."
                      value={imagePrompt2}
                      onChange={(e) => setImagePrompt2(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-24"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      الدقة
                    </label>
                    <select
                      value={imageResolution}
                      onChange={(e) => setImageResolution(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
                    >
                      <option value="512x512">Small (512x512)</option>
                      <option value="768x768">Medium (768x768)</option>
                      <option value="1024x1024">Large (1024x1024)</option>
                      <option value="2048x2048">XL (2048x2048)</option>
                      <option value="4096x4096">XXL (4096x4096)</option>
                    </select>
                  </div>

                  <Button
                    onClick={handleGenerateImage}
                    disabled={isGenerating || generateImageMutation.isPending}
                    className="w-full h-12 text-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  >
                    {isGenerating || generateImageMutation.isPending ? (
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
                  حمّل صورة وأضف تعديلات باستخدام AI المتقدم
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
                      placeholder="مثال: زيادة السطوع، تحسين الألوان، إضافة تأثيرات سينمائية..."
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 min-h-20"
                    />
                  </div>

                  <Button className="w-full h-12 text-lg bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700">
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
          <Card className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900 dark:to-blue-900 border-2 border-purple-200 dark:border-purple-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                الوسائط المُنشأة
              </CardTitle>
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

                {generatedMedia.videoUrl || generatedMedia.imageUrl ? (
                  <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      الرابط
                    </p>
                    <a
                      href={generatedMedia.videoUrl || generatedMedia.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 break-all"
                    >
                      {generatedMedia.videoUrl || generatedMedia.imageUrl}
                    </a>
                  </div>
                ) : null}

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
        <Alert className="mt-8 border-purple-200 bg-purple-50 dark:bg-purple-900 dark:border-purple-700">
          <Zap className="h-4 w-4 text-purple-600" />
          <AlertDescription className="text-purple-900 dark:text-purple-100">
            🚀 نظام هجين حقيقي يدعم Replicate + Hugging Face + Runway. جودة حتى 8K بدون حد أقصى للاستخدام.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
