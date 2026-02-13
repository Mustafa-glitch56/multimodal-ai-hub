import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Moon, Sun, Globe, Bell, Lock, CreditCard, LogOut } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const AdvancedSettings = () => {
  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("ar");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [autoRenew, setAutoRenew] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">الإعدادات</h1>
          <p className="text-slate-400">إدارة حسابك والتفضيلات الخاصة بك</p>
        </div>

        {/* Theme Settings */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl mb-6">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white flex items-center gap-2">
              <Sun className="w-5 h-5" />
              المظهر
            </CardTitle>
            <CardDescription>اختر مظهر الواجهة المفضل لديك</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white mb-1">الوضع الليلي</h4>
                <p className="text-sm text-slate-400">استخدم الوضع الليلي لتقليل إجهاد العين</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setTheme("light")}
                  variant={theme === "light" ? "default" : "outline"}
                  className={theme === "light" ? "bg-blue-600 hover:bg-blue-700" : "border-slate-600"}
                >
                  <Sun className="w-4 h-4 mr-2" />
                  فاتح
                </Button>
                <Button
                  onClick={() => setTheme("dark")}
                  variant={theme === "dark" ? "default" : "outline"}
                  className={theme === "dark" ? "bg-blue-600 hover:bg-blue-700" : "border-slate-600"}
                >
                  <Moon className="w-4 h-4 mr-2" />
                  داكن
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl mb-6">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white flex items-center gap-2">
              <Globe className="w-5 h-5" />
              اللغة والمنطقة
            </CardTitle>
            <CardDescription>اختر لغة الواجهة والمنطقة الزمنية</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">لغة الواجهة</label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="ar" className="text-white">العربية</SelectItem>
                  <SelectItem value="en" className="text-white">English</SelectItem>
                  <SelectItem value="fr" className="text-white">Français</SelectItem>
                  <SelectItem value="es" className="text-white">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">المنطقة الزمنية</label>
              <Select defaultValue="utc+3">
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="utc+3" className="text-white">UTC+3 (الخليج)</SelectItem>
                  <SelectItem value="utc+2" className="text-white">UTC+2 (مصر)</SelectItem>
                  <SelectItem value="utc+1" className="text-white">UTC+1 (أوروبا)</SelectItem>
                  <SelectItem value="utc" className="text-white">UTC (لندن)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Notifications Settings */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl mb-6">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white flex items-center gap-2">
              <Bell className="w-5 h-5" />
              الإشعارات
            </CardTitle>
            <CardDescription>إدارة إشعارات البريد والدفع</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white mb-1">إشعارات البريد الإلكتروني</h4>
                <p className="text-sm text-slate-400">استقبل تحديثات عن حسابك والعروض الخاصة</p>
              </div>
              <Switch checked={emailNotifications} onCheckedChange={setEmailNotifications} />
            </div>

            <div className="border-t border-slate-700 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-white mb-1">إشعارات الدفع</h4>
                  <p className="text-sm text-slate-400">تنبيهات فورية عند انتهاء الاشتراك</p>
                </div>
                <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Settings */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl mb-6">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              الاشتراك
            </CardTitle>
            <CardDescription>إدارة خطة الاشتراك الخاصة بك</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="bg-slate-700 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">الخطة الحالية</span>
                <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm">Premium</span>
              </div>
              <p className="text-slate-400 text-sm">تاريخ التجديد: 15 مارس 2024</p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white mb-1">التجديد التلقائي</h4>
                <p className="text-sm text-slate-400">تجديد الاشتراك تلقائياً عند انتهاء الفترة</p>
              </div>
              <Switch checked={autoRenew} onCheckedChange={setAutoRenew} />
            </div>

            <div className="border-t border-slate-700 pt-4 space-y-2">
              <Button className="w-full bg-slate-700 hover:bg-slate-600 text-white">
                ترقية الخطة
              </Button>
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                إلغاء الاشتراك
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl mb-6">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white flex items-center gap-2">
              <Lock className="w-5 h-5" />
              الأمان
            </CardTitle>
            <CardDescription>إدارة أمان حسابك والخصوصية</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-white mb-1">المصادقة الثنائية</h4>
                <p className="text-sm text-slate-400">أضف طبقة أمان إضافية لحسابك</p>
              </div>
              <Switch checked={twoFactorEnabled} onCheckedChange={setTwoFactorEnabled} />
            </div>

            <div className="border-t border-slate-700 pt-4 space-y-2">
              <Button className="w-full bg-slate-700 hover:bg-slate-600 text-white">
                تغيير كلمة المرور
              </Button>
              <Button className="w-full bg-slate-700 hover:bg-slate-600 text-white">
                عرض جلسات النشاط
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="bg-red-900/20 border-red-700/50 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-red-900/30 to-red-800/30 border-b border-red-700/50">
            <CardTitle className="text-red-400 flex items-center gap-2">
              <LogOut className="w-5 h-5" />
              منطقة الخطر
            </CardTitle>
            <CardDescription className="text-red-300/70">إجراءات حساسة لا يمكن التراجع عنها</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <Alert className="bg-red-500/10 border-red-500/50">
              <AlertDescription className="text-red-300 text-sm">
                تحذير: هذه الإجراءات لا يمكن التراجع عنها. يرجى التأكد قبل المتابعة.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                حذف جميع البيانات
              </Button>
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white">
                حذف الحساب نهائياً
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="mt-8 flex gap-4">
          <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold">
            حفظ التغييرات
          </Button>
          <Button className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-semibold">
            إعادة تعيين
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdvancedSettings;
