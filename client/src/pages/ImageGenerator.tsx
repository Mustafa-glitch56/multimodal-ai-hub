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
import { Loader2, Download, RefreshCw, Copy } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { RESOLUTION_DETAILS } from "@shared/types";

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [resolution, setResolution] = useState<"1080p" | "2K" | "4K" | "8K">("4K");
  const [format, setFormat] = useState<"jpeg" | "png" | "webp">("png");
  const [style, setStyle] = useState<"realistic" | "artistic" | "cartoon" | "anime" | "cinematic">("realistic");
  const [quality, setQuality] = useState(85);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "4:3" | "1:1" | "9:16" | "21:9">("16:9");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateImageMutation = trpc.image.generate.useMutation({
    onSuccess: (data) => {
      setGeneratedImage(data.imageUrl || null);
      setIsGenerating(false);
      toast.success("تم توليد الصورة بنجاح!");
    },
    onError: (error) => {
      setIsGenerating(false);
      toast.error(`خطأ: ${error.message}`);
    },
  });

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("الرجاء إدخال وصف الصورة");
      return;
    }

    setIsGenerating(true);
    await generateImageMutation.mutateAsync({
      prompt: prompt.trim(),
      options: {
        resolution,
        format,
        style,
        quality,
        aspectRatio,
      },
    });
  };

  const handleDownload = () => {
    if (!generatedImage) return;

    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `image-${Date.now()}.${format}`;
    link.click();
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    toast.success("تم نسخ الوصف!");
  };

  const resolutionInfo = RESOLUTION_DETAILS.image[resolution];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          🖼️ مولد الصور الاحترافي
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          قم بإنشاء صور احترافية حتى دقة 8K باستخدام Nano Banana Pro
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
                <Label htmlFor="prompt">وصف الصورة</Label>
                <Textarea
                  id="prompt"
                  placeholder="مثال: منظر طبيعي جميل مع جبال وشمس غاربة..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-24 resize-none"
                />
                <Button
                  onClick={handleCopyPrompt}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  نسخ الوصف
                </Button>
              </div>

              {/* Resolution */}
              <div className="space-y-2">
                <Label htmlFor="resolution">الدقة</Label>
                <Select value={resolution} onValueChange={(value) => setResolution(value as any)}>
                  <SelectTrigger id="resolution">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1080p">1080p (1920x1080)</SelectItem>
                    <SelectItem value="2K">2K (2560x1440)</SelectItem>
                    <SelectItem value="4K">4K (3840x2160)</SelectItem>
                    <SelectItem value="8K">⭐ 8K (7680x4320)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {resolutionInfo.label}
                </p>
              </div>

              {/* Format */}
              <div className="space-y-2">
                <Label htmlFor="format">صيغة الملف</Label>
                <Select value={format} onValueChange={(value) => setFormat(value as any)}>
                  <SelectTrigger id="format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="png">PNG (بدون فقدان)</SelectItem>
                    <SelectItem value="jpeg">JPEG (ضغط عالي)</SelectItem>
                    <SelectItem value="webp">WebP (حديثة)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Style */}
              <div className="space-y-2">
                <Label htmlFor="style">أسلوب الصورة</Label>
                <Select value={style} onValueChange={(value) => setStyle(value as any)}>
                  <SelectTrigger id="style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realistic">واقعي</SelectItem>
                    <SelectItem value="artistic">فني</SelectItem>
                    <SelectItem value="cartoon">كرتون</SelectItem>
                    <SelectItem value="anime">أنمي</SelectItem>
                    <SelectItem value="cinematic">سينمائي</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-2">
                <Label htmlFor="aspect">نسبة العرض</Label>
                <Select value={aspectRatio} onValueChange={(value) => setAspectRatio(value as any)}>
                  <SelectTrigger id="aspect">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="16:9">16:9 (عريض)</SelectItem>
                    <SelectItem value="4:3">4:3 (قياسي)</SelectItem>
                    <SelectItem value="1:1">1:1 (مربع)</SelectItem>
                    <SelectItem value="9:16">9:16 (عمودي)</SelectItem>
                    <SelectItem value="21:9">21:9 (سينمائي)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Quality Slider */}
              <div className="space-y-2">
                <Label>جودة الصورة: {quality}%</Label>
                <Slider
                  value={[quality]}
                  onValueChange={(value) => setQuality(value[0])}
                  min={1}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {quality >= 80 ? "عالية جداً" : quality >= 60 ? "عالية" : "متوسطة"}
                </p>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    جاري التوليد...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    توليد الصورة
                  </>
                )}
              </Button>

              <div className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
                <p className="font-semibold mb-2">💡 نصائح:</p>
                <ul className="space-y-1 text-xs">
                  <li>• استخدم 8K للصور عالية الجودة</li>
                  <li>• PNG أفضل للتفاصيل الدقيقة</li>
                  <li>• جودة 85%+ موصى بها</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 dark:border-slate-800 h-full">
            <CardHeader>
              <CardTitle>معاينة الصورة</CardTitle>
              <CardDescription>الصورة المولدة ستظهر هنا</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center min-h-96 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800 rounded-lg">
              {isGenerating ? (
                <div className="text-center space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mx-auto" />
                  <p className="text-slate-600 dark:text-slate-400">جاري توليد الصورة...</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    قد يستغرق بضع ثوان حسب الدقة المختارة
                  </p>
                </div>
              ) : generatedImage ? (
                <div className="space-y-4 w-full">
                  <img
                    src={generatedImage}
                    alt="Generated"
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                  <Button
                    onClick={handleDownload}
                    className="w-full bg-green-500 hover:bg-green-600"
                    size="lg"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    تحميل الصورة
                  </Button>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-slate-600 dark:text-slate-400">أدخل وصفاً وانقر على "توليد الصورة"</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500">
                    ستظهر الصورة المولدة هنا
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
