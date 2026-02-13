import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Download, Play, Upload } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { RESOLUTION_DETAILS, FRAME_RATE_DETAILS } from "@shared/types";

export default function VideoGenerator() {
  const [prompt, setPrompt] = useState("");
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [resolution, setResolution] = useState<"720p" | "1080p" | "2K" | "4K">("1080p");
  const [frameRate, setFrameRate] = useState<"24fps" | "30fps" | "60fps" | "120fps">("60fps");
  const [duration, setDuration] = useState(10);
  const [codec, setCodec] = useState<"h264" | "h265" | "vp9" | "av1">("h265");
  const [bitrate, setBitrate] = useState<"low" | "medium" | "high" | "ultra">("high");
  const [enableMotionBlur, setEnableMotionBlur] = useState(true);
  const [enableColorGrading, setEnableColorGrading] = useState(true);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateVideoMutation = trpc.video.generate.useMutation({
    onSuccess: (data) => {
      setGeneratedVideo(data.videoUrl || null);
      setIsGenerating(false);
      toast.success("تم توليد الفيديو بنجاح!");
    },
    onError: (error) => {
      setIsGenerating(false);
      toast.error(`خطأ: ${error.message}`);
    },
  });

  const handleGenerateVideo = async () => {
    if (!prompt.trim()) {
      toast.error("الرجاء إدخال وصف الفيديو");
      return;
    }

    setIsGenerating(true);
    await generateVideoMutation.mutateAsync({
      prompt: prompt.trim(),
      options: {
        resolution,
        frameRate,
        duration,
        codec,
        bitrate,
        enableMotionBlur,
        enableColorGrading,
      },
    });
  };

  const handleDownload = () => {
    if (!generatedVideo) return;

    const link = document.createElement("a");
    link.href = generatedVideo;
    link.download = `video-${Date.now()}.mp4`;
    link.click();
  };

  const handleReferenceImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setReferenceImage(e.target.files[0]);
      toast.success("تم تحميل صورة مرجعية!");
    }
  };

  const resolutionInfo = RESOLUTION_DETAILS.video[resolution];
  const frameRateInfo = FRAME_RATE_DETAILS[frameRate];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          🎬 مولد الفيديو الاحترافي
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          قم بإنشاء فيديوهات احترافية حتى دقة 4K بـ 120fps باستخدام Veo 3.1 مع ثبات الشخصيات
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Panel */}
        <div className="lg:col-span-1">
          <Card className="border-slate-200 dark:border-slate-800 sticky top-6">
            <CardHeader>
              <CardTitle>إعدادات التوليد</CardTitle>
              <CardDescription>اختر الخيارات المناسبة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Prompt */}
              <div className="space-y-2">
                <Label htmlFor="prompt">وصف الفيديو</Label>
                <Textarea
                  id="prompt"
                  placeholder="مثال: شخص يمشي في غابة جميلة مع موسيقى هادئة..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-24 resize-none"
                />
              </div>

              {/* Reference Image */}
              <div className="space-y-2">
                <Label htmlFor="reference">صورة مرجعية (اختيارية)</Label>
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-4 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 transition">
                  <input
                    id="reference"
                    type="file"
                    accept="image/*"
                    onChange={handleReferenceImageChange}
                    className="hidden"
                  />
                  <label htmlFor="reference" className="cursor-pointer block">
                    <Upload className="w-6 h-6 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {referenceImage ? referenceImage.name : "انقر لتحميل صورة"}
                    </p>
                  </label>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  لثبات الشخصيات عبر المشاهد (Character Reference)
                </p>
              </div>

              {/* Resolution */}
              <div className="space-y-2">
                <Label htmlFor="resolution">الدقة</Label>
                <Select value={resolution} onValueChange={(value) => setResolution(value as any)}>
                  <SelectTrigger id="resolution">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="720p">720p (1280x720)</SelectItem>
                    <SelectItem value="1080p">1080p (1920x1080)</SelectItem>
                    <SelectItem value="2K">2K (2560x1440)</SelectItem>
                    <SelectItem value="4K">⭐ 4K (3840x2160)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {resolutionInfo.label}
                </p>
              </div>

              {/* Frame Rate */}
              <div className="space-y-2">
                <Label htmlFor="frameRate">معدل الإطارات</Label>
                <Select value={frameRate} onValueChange={(value) => setFrameRate(value as any)}>
                  <SelectTrigger id="frameRate">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="24fps">24 fps (سينمائي)</SelectItem>
                    <SelectItem value="30fps">30 fps (قياسي)</SelectItem>
                    <SelectItem value="60fps">60 fps (سلس)</SelectItem>
                    <SelectItem value="120fps">⭐ 120 fps (حركة بطيئة)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {frameRateInfo.label}
                </p>
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <Label>المدة: {duration}s</Label>
                <Slider
                  value={[duration]}
                  onValueChange={(value) => setDuration(value[0])}
                  min={5}
                  max={60}
                  step={5}
                  className="w-full"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  من 5 إلى 60 ثانية
                </p>
              </div>

              {/* Codec */}
              <div className="space-y-2">
                <Label htmlFor="codec">الترميز</Label>
                <Select value={codec} onValueChange={(value) => setCodec(value as any)}>
                  <SelectTrigger id="codec">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h264">H.264 (متوافق)</SelectItem>
                    <SelectItem value="h265">H.265 (حديث)</SelectItem>
                    <SelectItem value="vp9">VP9 (ويب)</SelectItem>
                    <SelectItem value="av1">AV1 (أفضل ضغط)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Bitrate */}
              <div className="space-y-2">
                <Label htmlFor="bitrate">معدل البت</Label>
                <Select value={bitrate} onValueChange={(value) => setBitrate(value as any)}>
                  <SelectTrigger id="bitrate">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">منخفض (ملف صغير)</SelectItem>
                    <SelectItem value="medium">متوسط</SelectItem>
                    <SelectItem value="high">عالي (موصى به)</SelectItem>
                    <SelectItem value="ultra">عالي جداً (أفضل جودة)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Effects */}
              <div className="space-y-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="motionBlur"
                    checked={enableMotionBlur}
                    onCheckedChange={(checked) => setEnableMotionBlur(checked as boolean)}
                  />
                  <Label htmlFor="motionBlur" className="text-sm cursor-pointer">
                    تفعيل Motion Blur
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="colorGrading"
                    checked={enableColorGrading}
                    onCheckedChange={(checked) => setEnableColorGrading(checked as boolean)}
                  />
                  <Label htmlFor="colorGrading" className="text-sm cursor-pointer">
                    تفعيل Color Grading
                  </Label>
                </div>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerateVideo}
                disabled={isGenerating || !prompt.trim()}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    جاري التوليد...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    توليد الفيديو
                  </>
                )}
              </Button>

              <div className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
                <p className="font-semibold mb-2">💡 نصائح:</p>
                <ul className="space-y-1 text-xs">
                  <li>• استخدم 4K 120fps للحركة البطيئة</li>
                  <li>• أضف صورة مرجعية لثبات الشخصيات</li>
                  <li>• H.265 أفضل للضغط والجودة</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 dark:border-slate-800 h-full">
            <CardHeader>
              <CardTitle>معاينة الفيديو</CardTitle>
              <CardDescription>الفيديو المولد سيظهر هنا</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center min-h-96 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800 rounded-lg">
              {isGenerating ? (
                <div className="text-center space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-pink-500 mx-auto" />
                  <p className="text-slate-600 dark:text-slate-400">جاري توليد الفيديو...</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    قد يستغرق بضع دقائق حسب المدة والدقة المختارة
                  </p>
                </div>
              ) : generatedVideo ? (
                <div className="space-y-4 w-full">
                  <video
                    src={generatedVideo}
                    controls
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                  <Button
                    onClick={handleDownload}
                    className="w-full bg-green-500 hover:bg-green-600"
                    size="lg"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    تحميل الفيديو
                  </Button>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-slate-600 dark:text-slate-400">أدخل وصفاً وانقر على "توليد الفيديو"</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500">
                    سيظهر الفيديو المولد هنا
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
