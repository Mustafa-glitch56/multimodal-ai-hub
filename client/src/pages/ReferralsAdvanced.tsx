import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Share2, TrendingUp, Users, Coins, Award } from "lucide-react";

/**
 * صفحة الإحالات المتقدمة مع نظام ذكي
 */
export default function ReferralsAdvanced() {
  const [referralCode, setReferralCode] = useState("REF-XXXX-XXXXX-XXXXX");
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({
    totalReferrals: 0,
    totalEarnings: 0,
    activeReferrals: 0,
    pendingCommissions: 0,
  });

  const [referredUsers, setReferredUsers] = useState<
    Array<{
      id: number;
      name: string;
      email: string;
      commission: number;
      date: string;
      status: "active" | "pending" | "completed";
    }>
  >([]);

  // محاكاة جلب البيانات
  useEffect(() => {
    setStats({
      totalReferrals: 12,
      totalEarnings: 120,
      activeReferrals: 8,
      pendingCommissions: 4,
    });

    setReferredUsers([
      {
        id: 1,
        name: "أحمد محمد",
        email: "ahmed@example.com",
        commission: 10,
        date: "2026-02-10",
        status: "completed",
      },
      {
        id: 2,
        name: "فاطمة علي",
        email: "fatima@example.com",
        commission: 10,
        date: "2026-02-09",
        status: "completed",
      },
      {
        id: 3,
        name: "محمود حسن",
        email: "mahmoud@example.com",
        commission: 10,
        date: "2026-02-08",
        status: "pending",
      },
    ]);
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareReferral = () => {
    const shareText = `انضم إلى منصتنا باستخدام رمز الإحالة: ${referralCode} واحصل على 50 عملة مجاناً!`;
    if (navigator.share) {
      navigator.share({
        title: "رمز الإحالة",
        text: shareText,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            برنامج الإحالات الذكي
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            ادعُ أصدقاءك واكسب عمولات فورية على كل إحالة ناجحة
          </p>
        </div>

        {/* Referral Code Card */}
        <Card className="mb-8 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900 dark:to-blue-900 border-purple-200 dark:border-purple-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              رمز الإحالة الخاص بك
            </CardTitle>
            <CardDescription>
              شارك هذا الرمز مع أصدقائك واحصل على عمولات فورية
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 mb-4">
              <div className="flex-1 bg-white dark:bg-slate-800 rounded-lg p-4 border-2 border-purple-300 dark:border-purple-600">
                <p className="text-center font-mono text-xl font-bold text-purple-600 dark:text-purple-400">
                  {referralCode}
                </p>
              </div>
              <Button
                onClick={copyToClipboard}
                variant="outline"
                className="px-6"
              >
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "تم النسخ" : "نسخ"}
              </Button>
              <Button onClick={shareReferral} className="px-6">
                <Share2 className="w-4 h-4 mr-2" />
                مشاركة
              </Button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              سيحصل كل صديق تحيله على 50 عملة مجاناً، وستحصل أنت على 10 عملات!
            </p>
          </CardContent>
        </Card>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                إجمالي الإحالات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {stats.totalReferrals}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                عدد الأشخاص الذين أحلتهم
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Coins className="w-4 h-4 text-yellow-600" />
                إجمالي الأرباح
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">
                {stats.totalEarnings}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                عملة مكتسبة من الإحالات
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                إحالات نشطة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {stats.activeReferrals}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                مستخدمون نشطون من إحالاتك
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600" />
                عمولات معلقة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {stats.pendingCommissions}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                عمولات قيد المعالجة
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="referrals" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="referrals">الإحالات الناجحة</TabsTrigger>
            <TabsTrigger value="earnings">الأرباح</TabsTrigger>
            <TabsTrigger value="guide">دليل الإحالات</TabsTrigger>
          </TabsList>

          {/* Referrals Tab */}
          <TabsContent value="referrals">
            <Card>
              <CardHeader>
                <CardTitle>الأشخاص الذين أحلتهم</CardTitle>
                <CardDescription>
                  قائمة بجميع الإحالات الناجحة والعمولات المكتسبة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {referredUsers.length > 0 ? (
                    referredUsers.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {user.name}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {user.email}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                            {new Date(user.date).toLocaleDateString("ar-SA")}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-bold text-lg text-yellow-600">
                              +{user.commission}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              عملة
                            </p>
                          </div>
                          <Badge
                            variant={
                              user.status === "completed"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {user.status === "completed"
                              ? "مكتملة"
                              : "معلقة"}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-slate-600 dark:text-slate-400">
                        لم تقم بأي إحالات حتى الآن
                      </p>
                      <Button className="mt-4">ابدأ الإحالة الآن</Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Earnings Tab */}
          <TabsContent value="earnings">
            <Card>
              <CardHeader>
                <CardTitle>تفاصيل الأرباح</CardTitle>
                <CardDescription>
                  تتبع أرباحك من برنامج الإحالات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 rounded-lg">
                      <p className="text-sm text-green-700 dark:text-green-300">
                        أرباح مكتملة
                      </p>
                      <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">
                        {stats.totalEarnings - stats.pendingCommissions * 10}
                      </p>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900 dark:to-yellow-800 rounded-lg">
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        أرباح معلقة
                      </p>
                      <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mt-2">
                        {stats.pendingCommissions * 10}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <h4 className="font-semibold mb-3">هيكل العمولات</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">
                          إحالة مباشرة
                        </span>
                        <span className="font-semibold">10 عملات</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">
                          إحالة من المستوى الثاني
                        </span>
                        <span className="font-semibold">5 عملات</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">
                          إحالة من المستوى الثالث
                        </span>
                        <span className="font-semibold">2 عملة</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Guide Tab */}
          <TabsContent value="guide">
            <Card>
              <CardHeader>
                <CardTitle>دليل برنامج الإحالات</CardTitle>
                <CardDescription>
                  كيفية الاستفادة القصوى من برنامج الإحالات الذكي
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">
                        1
                      </span>
                      شارك رمز الإحالة
                    </h4>
                    <p className="text-slate-600 dark:text-slate-400 ml-8">
                      انسخ رمز الإحالة الخاص بك وشاركه مع أصدقائك عبر الوسائط المختلفة
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">
                        2
                      </span>
                      احصل على عمولات فورية
                    </h4>
                    <p className="text-slate-600 dark:text-slate-400 ml-8">
                      عندما يستخدم صديقك رمز الإحالة، ستحصل على 10 عملات فوراً
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full text-sm">
                        3
                      </span>
                      تتبع أرباحك
                    </h4>
                    <p className="text-slate-600 dark:text-slate-400 ml-8">
                      شاهد جميع إحالاتك وأرباحك في لوحة التحكم الخاصة بك
                    </p>
                  </div>

                  <div className="p-4 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
                    <p className="text-sm text-blue-900 dark:text-blue-100">
                      💡 نصيحة: شارك رمز الإحالة مع أشخاص مهتمين بالمحتوى الذي تنشئه
                      للحصول على أفضل النتائج!
                    </p>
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
