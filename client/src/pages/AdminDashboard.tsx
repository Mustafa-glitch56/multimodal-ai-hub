import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, CreditCard, TrendingUp, Settings, BarChart3, Shield } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");

  // Mock data
  const stats = [
    { label: "إجمالي المستخدمين", value: "1,234", icon: Users, color: "from-blue-600 to-blue-700" },
    { label: "الاشتراكات النشطة", value: "456", icon: CreditCard, color: "from-green-600 to-green-700" },
    { label: "إجمالي الإيرادات", value: "$12,450", icon: TrendingUp, color: "from-purple-600 to-purple-700" },
    { label: "المعاملات الناجحة", value: "892", icon: BarChart3, color: "from-orange-600 to-orange-700" },
  ];

  const revenueData = [
    { date: "Feb 7", revenue: 450, transactions: 12 },
    { date: "Feb 8", revenue: 620, transactions: 18 },
    { date: "Feb 9", revenue: 550, transactions: 15 },
    { date: "Feb 10", revenue: 780, transactions: 22 },
    { date: "Feb 11", revenue: 720, transactions: 20 },
    { date: "Feb 12", revenue: 850, transactions: 25 },
    { date: "Feb 13", revenue: 920, transactions: 28 },
  ];

  const recentUsers = [
    { id: 1, name: "أحمد محمد", email: "ahmed@example.com", joinDate: "2024-02-13", status: "active" },
    { id: 2, name: "فاطمة علي", email: "fatima@example.com", joinDate: "2024-02-12", status: "active" },
    { id: 3, name: "محمد سالم", email: "salem@example.com", joinDate: "2024-02-11", status: "inactive" },
    { id: 4, name: "سارة حسن", email: "sarah@example.com", joinDate: "2024-02-10", status: "active" },
  ];

  const recentPayments = [
    { id: 1, user: "أحمد محمد", amount: "$50", currency: "USDT", status: "succeeded", date: "2024-02-13" },
    { id: 2, user: "فاطمة علي", amount: "$100", currency: "BTC", status: "succeeded", date: "2024-02-13" },
    { id: 3, user: "محمد سالم", amount: "$30", currency: "ETH", status: "pending", date: "2024-02-12" },
    { id: 4, user: "سارة حسن", amount: "$75", currency: "USDT", status: "failed", date: "2024-02-12" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <Shield className="w-8 h-8" />
            لوحة تحكم المسؤول
          </h1>
          <p className="text-slate-400">إدارة شاملة للمستخدمين والاشتراكات والمدفوعات</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className={`bg-gradient-to-br ${stat.color} border-0 text-white`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm opacity-90">{stat.label}</div>
                      <div className="text-3xl font-bold mt-2">{stat.value}</div>
                    </div>
                    <Icon className="w-12 h-12 opacity-20" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="overview" className="text-white">نظرة عامة</TabsTrigger>
            <TabsTrigger value="users" className="text-white">المستخدمون</TabsTrigger>
            <TabsTrigger value="payments" className="text-white">المدفوعات</TabsTrigger>
            <TabsTrigger value="subscriptions" className="text-white">الاشتراكات</TabsTrigger>
            <TabsTrigger value="vip" className="text-white">أعضاء VIP</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">اتجاه الإيرادات</CardTitle>
                <CardDescription>الإيرادات والمعاملات اليومية</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                    <XAxis dataKey="date" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="الإيرادات ($)" />
                    <Line type="monotone" dataKey="transactions" stroke="#3b82f6" strokeWidth={2} name="المعاملات" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <Card className="bg-slate-800 border-slate-700 shadow-2xl">
                <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                  <CardTitle className="text-white">أحدث المستخدمين</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-700">
                    {recentUsers.map((user) => (
                      <div key={user.id} className="p-4 hover:bg-slate-700/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-white">{user.name}</div>
                            <div className="text-xs text-slate-400">{user.email}</div>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            user.status === 'active'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {user.status === 'active' ? 'نشط' : 'غير نشط'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-2">{user.joinDate}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Payments */}
              <Card className="bg-slate-800 border-slate-700 shadow-2xl">
                <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                  <CardTitle className="text-white">أحدث المدفوعات</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-700">
                    {recentPayments.map((payment) => (
                      <div key={payment.id} className="p-4 hover:bg-slate-700/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <div className="font-semibold text-white text-sm">{payment.user}</div>
                            <div className="text-xs text-slate-400">{payment.currency}</div>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            payment.status === 'succeeded'
                              ? 'bg-green-500/20 text-green-400'
                              : payment.status === 'pending'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {payment.status === 'succeeded' ? 'نجح' : payment.status === 'pending' ? 'قيد الانتظار' : 'فشل'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">{payment.date}</span>
                          <span className="text-green-400 font-semibold">{payment.amount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">إدارة المستخدمين</CardTitle>
                <CardDescription>البحث والتصفية وإدارة حسابات المستخدمين</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <Input
                  placeholder="ابحث عن مستخدم..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">الاسم</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">البريد الإلكتروني</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">تاريخ الانضمام</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">الحالة</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.map((user) => (
                        <tr key={user.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                          <td className="py-3 px-4 text-white">{user.name}</td>
                          <td className="py-3 px-4 text-slate-400">{user.email}</td>
                          <td className="py-3 px-4 text-slate-400">{user.joinDate}</td>
                          <td className="py-3 px-4">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              user.status === 'active'
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {user.status === 'active' ? 'نشط' : 'غير نشط'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <Button variant="outline" size="sm" className="border-slate-600 hover:bg-slate-700 text-white">
                              تعديل
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">إدارة المدفوعات</CardTitle>
                <CardDescription>عرض وإدارة جميع المعاملات والمدفوعات</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">المستخدم</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">المبلغ</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">العملة</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">الحالة</th>
                        <th className="text-left py-3 px-4 text-slate-300 font-semibold">التاريخ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentPayments.map((payment) => (
                        <tr key={payment.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                          <td className="py-3 px-4 text-white">{payment.user}</td>
                          <td className="py-3 px-4 text-white font-semibold">{payment.amount}</td>
                          <td className="py-3 px-4 text-slate-400">{payment.currency}</td>
                          <td className="py-3 px-4">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              payment.status === 'succeeded'
                                ? 'bg-green-500/20 text-green-400'
                                : payment.status === 'pending'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {payment.status === 'succeeded' ? 'نجح' : payment.status === 'pending' ? 'قيد الانتظار' : 'فشل'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400">{payment.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">إدارة الاشتراكات</CardTitle>
                <CardDescription>إدارة خطط الاشتراك والتجديدات</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-center py-12 text-slate-400">
                  جاري تحميل بيانات الاشتراكات...
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* VIP Tab */}
          <TabsContent value="vip">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">إدارة أعضاء VIP</CardTitle>
                <CardDescription>إضافة وإدارة أعضاء VIP الاستثناء</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="بريد المستخدم..."
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                  <Input
                    placeholder="السبب (اختياري)..."
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  إضافة عضو VIP
                </Button>

                <div className="mt-6 pt-6 border-t border-slate-700">
                  <h4 className="text-white font-semibold mb-4">أعضاء VIP الحاليون</h4>
                  <div className="space-y-2 text-slate-400 text-sm">
                    <p>لا توجد أعضاء VIP حالياً</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
