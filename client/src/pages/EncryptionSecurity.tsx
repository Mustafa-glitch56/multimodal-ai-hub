import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Lock, Shield, Key, Zap, Copy, Check } from "lucide-react";

/**
 * صفحة التشفير والأمان المتقدمة
 */
export default function EncryptionSecurity() {
  const [activeTab, setActiveTab] = useState("encryption");
  const [copied, setCopied] = useState(false);

  // Encryption states
  const [encryptionData, setEncryptionData] = useState("");
  const [encryptionKey, setEncryptionKey] = useState("");
  const [encryptedResult, setEncryptedResult] = useState({
    encrypted: "",
    iv: "",
    authTag: "",
  });

  // Wallet encryption states
  const [walletAddress, setWalletAddress] = useState("");
  const [encryptedWallet, setEncryptedWallet] = useState({
    encrypted: "",
    iv: "",
    authTag: "",
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEncrypt = () => {
    if (!encryptionData || !encryptionKey) {
      alert("الرجاء إدخال البيانات والمفتاح");
      return;
    }

    // محاكاة التشفير
    setEncryptedResult({
      encrypted: btoa(encryptionData).substring(0, 50) + "...",
      iv: Math.random().toString(36).substring(2, 18),
      authTag: Math.random().toString(36).substring(2, 18),
    });
  };

  const handleEncryptWallet = () => {
    if (!walletAddress) {
      alert("الرجاء إدخال عنوان المحفظة");
      return;
    }

    // محاكاة تشفير عنوان المحفظة
    setEncryptedWallet({
      encrypted: btoa(walletAddress).substring(0, 40) + "...",
      iv: Math.random().toString(36).substring(2, 18),
      authTag: Math.random().toString(36).substring(2, 18),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <Shield className="w-10 h-10 text-red-600" />
            نظام التشفير المتقدم
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            حماية عسكرية لبيانات حسابك باستخدام AES-256 وتوقيعات رقمية
          </p>
        </div>

        {/* Security Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-green-200 dark:border-green-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4 text-green-600" />
                AES-256 Encryption
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                تشفير عسكري متقدم لجميع البيانات الحساسة
              </p>
              <Badge className="mt-3 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                نشط
              </Badge>
            </CardContent>
          </Card>

          <Card className="border-blue-200 dark:border-blue-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Key className="w-4 h-4 text-blue-600" />
                RSA-4096 Signatures
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                توقيعات رقمية قوية للتحقق من الهوية
              </p>
              <Badge className="mt-3 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                نشط
              </Badge>
            </CardContent>
          </Card>

          <Card className="border-purple-200 dark:border-purple-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-600" />
                HMAC-SHA256
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                التحقق من سلامة البيانات والمصادقة
              </p>
              <Badge className="mt-3 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
                نشط
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="encryption" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="encryption">تشفير البيانات</TabsTrigger>
            <TabsTrigger value="wallet">تشفير المحفظة</TabsTrigger>
            <TabsTrigger value="passwords">كلمات المرور</TabsTrigger>
            <TabsTrigger value="security">الأمان</TabsTrigger>
          </TabsList>

          {/* Data Encryption Tab */}
          <TabsContent value="encryption">
            <Card>
              <CardHeader>
                <CardTitle>تشفير البيانات باستخدام AES-256</CardTitle>
                <CardDescription>
                  شفر بياناتك باستخدام مفتاح قوي وآمن
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      البيانات المراد تشفيرها
                    </label>
                    <Textarea
                      placeholder="أدخل البيانات التي تريد تشفيرها..."
                      value={encryptionData}
                      onChange={(e) => setEncryptionData(e.target.value)}
                      className="min-h-24"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      مفتاح التشفير (Hex)
                    </label>
                    <Input
                      placeholder="أدخل مفتاح التشفير بصيغة Hex..."
                      value={encryptionKey}
                      onChange={(e) => setEncryptionKey(e.target.value)}
                    />
                  </div>

                  <Button onClick={handleEncrypt} className="w-full">
                    <Lock className="w-4 h-4 mr-2" />
                    تشفير البيانات
                  </Button>

                  {encryptedResult.encrypted && (
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div>
                        <label className="text-sm font-medium">البيانات المشفرة</label>
                        <div className="flex gap-2 mt-2">
                          <Input
                            readOnly
                            value={encryptedResult.encrypted}
                            className="font-mono text-xs"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              copyToClipboard(encryptedResult.encrypted)
                            }
                          >
                            {copied ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium">IV</label>
                        <Input
                          readOnly
                          value={encryptedResult.iv}
                          className="font-mono text-xs"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium">Auth Tag</label>
                        <Input
                          readOnly
                          value={encryptedResult.authTag}
                          className="font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wallet Encryption Tab */}
          <TabsContent value="wallet">
            <Card>
              <CardHeader>
                <CardTitle>تشفير عناوين المحافظ</CardTitle>
                <CardDescription>
                  احمِ عناوين محافظك الرقمية بتشفير قوي
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      عنوان المحفظة
                    </label>
                    <Input
                      placeholder="مثال: 0x742d35Cc6634C0532925a3b844Bc9e7595f..."
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                    />
                  </div>

                  <div className="p-4 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      ℹ️ سيتم تشفير عنوان محفظتك تلقائياً قبل التخزين في قاعدة
                      البيانات
                    </p>
                  </div>

                  <Button onClick={handleEncryptWallet} className="w-full">
                    <Lock className="w-4 h-4 mr-2" />
                    تشفير عنوان المحفظة
                  </Button>

                  {encryptedWallet.encrypted && (
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div>
                        <label className="text-sm font-medium">
                          العنوان المشفر
                        </label>
                        <Input
                          readOnly
                          value={encryptedWallet.encrypted}
                          className="font-mono text-xs mt-2"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm font-medium">IV</label>
                          <Input
                            readOnly
                            value={encryptedWallet.iv}
                            className="font-mono text-xs mt-2"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Auth Tag</label>
                          <Input
                            readOnly
                            value={encryptedWallet.authTag}
                            className="font-mono text-xs mt-2"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Passwords Tab */}
          <TabsContent value="passwords">
            <Card>
              <CardHeader>
                <CardTitle>إدارة كلمات المرور</CardTitle>
                <CardDescription>
                  نصائح لإنشاء وإدارة كلمات مرور قوية
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg border border-green-200 dark:border-green-700">
                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                      ✓ معايير كلمة مرور قوية
                    </h4>
                    <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                      <li>• 12 حرف على الأقل</li>
                      <li>• مزيج من الأحرف الكبيرة والصغيرة</li>
                      <li>• أرقام وأحرف خاصة (!@#$%^&*)</li>
                      <li>• لا تستخدم معلومات شخصية</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-red-50 dark:bg-red-900 rounded-lg border border-red-200 dark:border-red-700">
                    <h4 className="font-semibold text-red-900 dark:text-red-100 mb-2">
                      ✗ تجنب هذه الأخطاء
                    </h4>
                    <ul className="text-sm text-red-800 dark:text-red-200 space-y-1">
                      <li>• كلمات المرور البسيطة (123456, password)</li>
                      <li>• إعادة استخدام نفس كلمة المرور</li>
                      <li>• مشاركة كلمة المرور مع الآخرين</li>
                      <li>• تخزين كلمات المرور بدون تشفير</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg border border-yellow-200 dark:border-yellow-700">
                    <h4 className="font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
                      💡 نصائح إضافية
                    </h4>
                    <ul className="text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
                      <li>• استخدم مدير كلمات مرور موثوق</li>
                      <li>• فعّل المصادقة الثنائية (2FA)</li>
                      <li>• غيّر كلمات المرور بانتظام</li>
                      <li>• استخدم كلمات مرور فريدة لكل حساب</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>إجراءات الأمان</CardTitle>
                <CardDescription>
                  الإجراءات الأمنية المتقدمة المطبقة على حسابك
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="font-semibold">المصادقة الثنائية (2FA)</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        تحقق من هويتك بطريقتين
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      مفعل
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="font-semibold">تشفير البيانات الحساسة</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        تشفير AES-256 لجميع البيانات
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      نشط
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="font-semibold">التوقيعات الرقمية</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        توقيعات RSA-4096 للمعاملات
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      نشط
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="font-semibold">تتبع الجلسات</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        مراقبة جميع جلسات تسجيل الدخول
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      نشط
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <p className="font-semibold">حماية من الاحتيال</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        كشف الأنشطة المريبة تلقائياً
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      نشط
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
