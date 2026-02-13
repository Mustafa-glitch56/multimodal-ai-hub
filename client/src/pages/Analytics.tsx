import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Users, Zap, DollarSign } from "lucide-react";

const Analytics = () => {
  const [timeRange, setTimeRange] = useState("7d");

  // Mock data
  const generationTrend = [
    { date: "Feb 7", images: 12, videos: 5, audio: 8 },
    { date: "Feb 8", images: 19, videos: 8, audio: 12 },
    { date: "Feb 9", images: 15, videos: 6, audio: 10 },
    { date: "Feb 10", images: 25, videos: 12, audio: 15 },
    { date: "Feb 11", images: 22, videos: 10, audio: 14 },
    { date: "Feb 12", images: 28, videos: 14, audio: 18 },
    { date: "Feb 13", images: 32, videos: 16, audio: 20 },
  ];

  const coinsSpent = [
    { date: "Feb 7", spent: 45 },
    { date: "Feb 8", spent: 62 },
    { date: "Feb 9", spent: 55 },
    { date: "Feb 10", spent: 78 },
    { date: "Feb 11", spent: 72 },
    { date: "Feb 12", spent: 85 },
    { date: "Feb 13", spent: 92 },
  ];

  const generationBreakdown = [
    { name: "صور", value: 45, color: "#3b82f6" },
    { name: "فيديوهات", value: 30, color: "#8b5cf6" },
    { name: "صوت", value: 25, color: "#ec4899" },
  ];

  const stats = [
    { label: "إجمالي التوليدات", value: "234", icon: Zap, color: "from-blue-600 to-blue-700" },
    { label: "العملات المستخدمة", value: "589", icon: DollarSign, color: "from-green-600 to-green-700" },
    { label: "المستخدمون النشطون", value: "12", icon: Users, color: "from-purple-600 to-purple-700" },
    { label: "معدل التحويل", value: "45%", icon: TrendingUp, color: "from-orange-600 to-orange-700" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">التحليلات</h1>
          <p className="text-slate-400">تابع أداء منصتك والإحصائيات المهمة</p>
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

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Generation Trend */}
          <Card className="bg-slate-800 border-slate-700 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
              <CardTitle className="text-white">اتجاه التوليد</CardTitle>
              <CardDescription>عدد التوليدات حسب النوع</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={generationTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                  <Legend />
                  <Line type="monotone" dataKey="images" stroke="#3b82f6" strokeWidth={2} name="صور" />
                  <Line type="monotone" dataKey="videos" stroke="#8b5cf6" strokeWidth={2} name="فيديوهات" />
                  <Line type="monotone" dataKey="audio" stroke="#ec4899" strokeWidth={2} name="صوت" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Coins Spent Trend */}
          <Card className="bg-slate-800 border-slate-700 shadow-2xl">
            <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
              <CardTitle className="text-white">العملات المستخدمة</CardTitle>
              <CardDescription>إجمالي العملات المستخدمة يومياً</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={coinsSpent}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }} />
                  <Bar dataKey="spent" fill="#10b981" name="العملات المستخدمة" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Generation Breakdown */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white">توزيع التوليدات</CardTitle>
            <CardDescription>نسبة كل نوع من التوليدات</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={generationBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {generationBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-col justify-center space-y-4">
                {generationBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: item.color }}></div>
                    <div className="flex-1">
                      <div className="text-white font-semibold">{item.name}</div>
                      <div className="text-slate-400 text-sm">{item.value}% من الإجمالي</div>
                    </div>
                    <div className="text-white font-bold">{item.value}%</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
