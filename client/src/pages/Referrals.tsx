import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, Users, Gift, TrendingUp, Share2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const Referrals = () => {
  const [copied, setCopied] = useState(false);

  // Mock data
  const referralCode = "CREATIVE2024";
  const referralLink = `https://creativeai.studio/?ref=${referralCode}`;
  const stats = {
    totalReferrals: 12,
    coinsEarned: 120,
    pendingCoins: 20,
    conversionRate: 45,
  };

  const referrals = [
    { id: 1, name: "أحمد محمد", email: "ahmed@example.com", joinDate: "2024-02-10", status: "active", coinsEarned: 10 },
    { id: 2, name: "فاطمة علي", email: "fatima@example.com", joinDate: "2024-02-08", status: "active", coinsEarned: 10 },
    { id: 3, name: "محمد سالم", email: "salem@example.com", joinDate: "2024-02-05", status: "pending", coinsEarned: 0 },
    { id: 4, name: "سارة حسن", email: "sarah@example.com", joinDate: "2024-02-01", status: "active", coinsEarned: 10 },
  ];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">برنامج الإحالات 🤝</h1>
          <p className="text-slate-400">ادعُ أصدقاءك واكسب عملات مجانية</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm opacity-90">إجمالي الإحالات</div>
                  <div className="text-3xl font-bold mt-2">{stats.totalReferrals}</div>
                </div>
                <Users className="w-12 h-12 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm opacity-90">العملات المكتسبة</div>
                  <div className="text-3xl font-bold mt-2">{stats.coinsEarned}</div>
                </div>
                <Gift className="w-12 h-12 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-0 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm opacity-90">قيد الانتظار</div>
                  <div className="text-3xl font-bold mt-2">{stats.pendingCoins}</div>
                </div>
                <TrendingUp className="w-12 h-12 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-0 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm opacity-90">معدل التحويل</div>
                  <div className="text-3xl font-bold mt-2">{stats.conversionRate}%</div>
                </div>
                <Share2 className="w-12 h-12 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Referral Link Card */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">رابط الإحالة الخاص بك</CardTitle>
                <CardDescription>شارك هذا الرابط مع أصدقائك</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">رابط الإحالة</label>
                  <div className="flex gap-2">
                    <Input
                      value={referralLink}
                      readOnly
                      className="bg-slate-700 border-slate-600 text-slate-300 text-sm"
                    />
                    <Button
                      onClick={handleCopyLink}
                      variant="outline"
                      className="border-slate-600 hover:bg-slate-700"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">كود الإحالة</label>
                  <div className="flex gap-2">
                    <Input
                      value={referralCode}
                      readOnly
                      className="bg-slate-700 border-slate-600 text-slate-300 text-sm font-mono"
                    />
                    <Button
                      onClick={handleCopyCode}
                      variant="outline"
                      className="border-slate-600 hover:bg-slate-700"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Share2 className="w-4 h-4 mr-2" />
                    فيسبوك
                  </Button>
                  <Button className="bg-sky-500 hover:bg-sky-600 text-white">
                    <Share2 className="w-4 h-4 mr-2" />
                    تويتر
                  </Button>
                  <Button className="bg-green-600 hover:bg-green-700 text-white">
                    <Share2 className="w-4 h-4 mr-2" />
                    واتس
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* How It Works */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">كيف يعمل؟</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">1</div>
                    <div>
                      <h4 className="font-semibold text-white mb-1">شارك رابط الإحالة</h4>
                      <p className="text-sm text-slate-400">أرسل الرابط إلى أصدقائك عبر البريد أو وسائل التواصل</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white font-bold">2</div>
                    <div>
                      <h4 className="font-semibold text-white mb-1">يسجل صديقك</h4>
                      <p className="text-sm text-slate-400">عندما يسجل صديقك باستخدام رابطك، سيتم ربط الحساب</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">3</div>
                    <div>
                      <h4 className="font-semibold text-white mb-1">احصل على عملات</h4>
                      <p className="text-sm text-slate-400">تحصل على 10 عملات لكل صديق يقوم بأول عملية شراء</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Referrals List */}
          <div>
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white text-lg">الأشخاص المحالون</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-700">
                  {referrals.map((referral) => (
                    <div key={referral.id} className="p-4 hover:bg-slate-700/50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold text-white text-sm">{referral.name}</div>
                          <div className="text-xs text-slate-400">{referral.email}</div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          referral.status === 'active'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {referral.status === 'active' ? 'نشط' : 'قيد الانتظار'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">{referral.joinDate}</span>
                        <span className="text-green-400 font-semibold">+{referral.coinsEarned} 🪙</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Info Alert */}
        <Alert className="mt-8 bg-blue-500/10 border-blue-500/50">
          <AlertDescription className="text-blue-300 text-sm">
            💡 كل صديق تحيله ويقوم بأول عملية شراء يحصل على 10 عملات مجانية، وأنت أيضاً تحصل على 10 عملات!
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
};

export default Referrals;
