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
import { Loader2, Volume2, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AudioGenerator() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState<"ar" | "en">("en");
  const [emotionalTone, setEmotionalTone] = useState<"neutral" | "enthusiastic" | "serious" | "warm" | "sad" | "angry" | "confused" | "professional">("neutral");
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const generateTTSMutation = trpc.audio.generateTTS.useMutation({
    onSuccess: (data) => {
      setAudioUrl(data.audioUrl || null);
      setIsGenerating(false);
      toast.success("تم توليد الصوت بنجاح!");
    },
    onError: (error) => {
      setIsGenerating(false);
      toast.error(`خطأ: ${error.message}`);
    },
  });

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast.error("الرجاء إدخال النص");
      return;
    }

    setIsGenerating(true);
    await generateTTSMutation.mutateAsync({
      text: text.trim(),
      language,
      emotionalTone,
    });
  };

  const handleDownload = () => {
    if (!audioUrl) return;

    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = `audio-${Date.now()}.mp3`;
    link.click();
  };

  const emotionalTones = [
    { value: "neutral", label: "محايد" },
    { value: "enthusiastic", label: "متحمس" },
    { value: "serious", label: "جاد" },
    { value: "warm", label: "دافئ" },
    { value: "sad", label: "حزين" },
    { value: "angry", label: "غاضب" },
    { value: "confused", label: "مرتبك" },
    { value: "professional", label: "احترافي" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          🎙️ مولد الصوت الاحترافي
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          تحويل النص إلى صوت بنبرات عاطفية متعددة - العربية والإنجليزية
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="border-slate-200 dark:border-slate-800 sticky top-6">
            <CardHeader>
              <CardTitle>إعدادات الصوت</CardTitle>
              <CardDescription>اختر اللغة والنبرة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="text">النص</Label>
                <Textarea
                  id="text"
                  placeholder="أدخل النص الذي تريد تحويله إلى صوت..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-h-32 resize-none"
                />
                <p className="text-xs text-slate-500">{text.length} / 5000 حرف</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">اللغة</Label>
                <Select value={language} onValueChange={(value) => setLanguage(value as "ar" | "en")}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tone">النبرة العاطفية</Label>
                <Select value={emotionalTone} onValueChange={(value) => setEmotionalTone(value as any)}>
                  <SelectTrigger id="tone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {emotionalTones.map((tone) => (
                      <SelectItem key={tone.value} value={tone.value}>
                        {tone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!text.trim() || isGenerating}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    جاري التوليد...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 mr-2" />
                    توليد الصوت
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle>معاينة الصوت</CardTitle>
              <CardDescription>استمع للصوت المولد</CardDescription>
            </CardHeader>
            <CardContent>
              {audioUrl ? (
                <div className="space-y-4">
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-6">
                    <audio
                      src={audioUrl}
                      controls
                      className="w-full"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setAudioUrl(null);
                        setText("");
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      إنشاء جديد
                    </Button>
                    <Button
                      onClick={handleDownload}
                      className="flex-1 bg-gradient-to-r from-orange-500 to-red-500"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      تحميل الصوت
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-96 bg-slate-50 dark:bg-slate-900 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700">
                  <div className="text-center">
                    <div className="text-5xl mb-4">🎵</div>
                    <p className="text-slate-600 dark:text-slate-400">
                      أدخل النص واختر النبرة ثم انقر على "توليد الصوت"
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
