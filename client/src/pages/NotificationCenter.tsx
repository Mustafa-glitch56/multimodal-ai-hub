import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Trash2, Check, AlertCircle, CheckCircle, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "coin_depletion",
      title: "تنبيه انخفاض العملات",
      message: "لديك 5 عملات متبقية فقط. يرجى شحن حسابك قريباً.",
      isRead: false,
      createdAt: "2024-02-13T10:30:00Z",
      icon: AlertCircle,
      color: "text-red-400",
    },
    {
      id: 2,
      type: "subscription_expiry",
      title: "تنبيه انتهاء الاشتراك",
      message: "اشتراكك سينتهي في 3 أيام. جدد الآن للاستمرار.",
      isRead: false,
      createdAt: "2024-02-13T09:15:00Z",
      icon: AlertCircle,
      color: "text-yellow-400",
    },
    {
      id: 3,
      type: "referral_success",
      title: "إحالة ناجحة",
      message: "تهانينا! لقد أحال أحمد محمد وقام بعملية شراء. حصلت على 10 عملات!",
      isRead: false,
      createdAt: "2024-02-13T08:00:00Z",
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      id: 4,
      type: "payment_confirmation",
      title: "تأكيد الدفع",
      message: "تم تأكيد دفعتك بنجاح! المبلغ: 50 USDT. رقم المعاملة: TXN123456",
      isRead: true,
      createdAt: "2024-02-12T15:45:00Z",
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      id: 5,
      type: "welcome",
      title: "أهلاً بك",
      message: "أهلاً وسهلاً! شكراً لانضمامك إلينا. ابدأ الآن وأنشئ محتوى مذهل!",
      isRead: true,
      createdAt: "2024-02-10T12:00:00Z",
      icon: Info,
      color: "text-blue-400",
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  const handleDelete = (id: number) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const handleDeleteAll = () => {
    setNotifications([]);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "الآن";
    if (diffMins < 60) return `قبل ${diffMins} دقيقة`;
    if (diffHours < 24) return `قبل ${diffHours} ساعة`;
    if (diffDays < 7) return `قبل ${diffDays} يوم`;
    return date.toLocaleDateString("ar-SA");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-2">
            <Bell className="w-8 h-8" />
            مركز الإشعارات
          </h1>
          <p className="text-slate-400">إدارة جميع إشعاراتك والتنبيهات المهمة</p>
        </div>

        {/* Unread Count Alert */}
        {unreadCount > 0 && (
          <Alert className="mb-6 bg-blue-500/10 border-blue-500/50">
            <Bell className="h-4 w-4 text-blue-400" />
            <AlertDescription className="text-blue-300">
              لديك {unreadCount} إشعارات غير مقروءة
            </AlertDescription>
          </Alert>
        )}

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-slate-800 border-slate-700">
              <TabsTrigger value="all" className="text-white">
                الكل ({notifications.length})
              </TabsTrigger>
              <TabsTrigger value="unread" className="text-white">
                غير مقروء ({unreadCount})
              </TabsTrigger>
              <TabsTrigger value="alerts" className="text-white">
                تنبيهات
              </TabsTrigger>
              <TabsTrigger value="success" className="text-white">
                نجاح
              </TabsTrigger>
            </TabsList>

            {notifications.length > 0 && (
              <div className="flex gap-2">
                {unreadCount > 0 && (
                  <Button
                    onClick={handleMarkAllAsRead}
                    variant="outline"
                    size="sm"
                    className="border-slate-600 hover:bg-slate-700 text-white"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    تحديد الكل كمقروء
                  </Button>
                )}
                <Button
                  onClick={handleDeleteAll}
                  variant="outline"
                  size="sm"
                  className="border-red-600 hover:bg-red-700/20 text-red-400"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  حذف الكل
                </Button>
              </div>
            )}
          </div>

          {/* All Notifications */}
          <TabsContent value="all" className="space-y-4">
            {notifications.length === 0 ? (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-12 text-center">
                  <Bell className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">لا توجد إشعارات</p>
                </CardContent>
              </Card>
            ) : (
              notifications.map((notif) => {
                const Icon = notif.icon;
                return (
                  <Card
                    key={notif.id}
                    className={`bg-slate-800 border-slate-700 ${
                      !notif.isRead ? "border-l-4 border-l-blue-500" : ""
                    }`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 mt-1 ${notif.color}`}>
                          <Icon className="w-6 h-6" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="font-semibold text-white mb-1">
                                {notif.title}
                              </h3>
                              <p className="text-slate-400 text-sm">{notif.message}</p>
                              <p className="text-xs text-slate-500 mt-2">
                                {formatDate(notif.createdAt)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              {!notif.isRead && (
                                <Button
                                  onClick={() => handleMarkAsRead(notif.id)}
                                  variant="outline"
                                  size="sm"
                                  className="border-slate-600 hover:bg-slate-700 text-white"
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                onClick={() => handleDelete(notif.id)}
                                variant="outline"
                                size="sm"
                                className="border-red-600 hover:bg-red-700/20 text-red-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>

          {/* Unread Notifications */}
          <TabsContent value="unread" className="space-y-4">
            {notifications.filter((n) => !n.isRead).length === 0 ? (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-12 text-center">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <p className="text-slate-400">لا توجد إشعارات غير مقروءة</p>
                </CardContent>
              </Card>
            ) : (
              notifications
                .filter((n) => !n.isRead)
                .map((notif) => {
                  const Icon = notif.icon;
                  return (
                    <Card key={notif.id} className="bg-slate-800 border-slate-700 border-l-4 border-l-blue-500">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className={`flex-shrink-0 mt-1 ${notif.color}`}>
                            <Icon className="w-6 h-6" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-white mb-1">
                              {notif.title}
                            </h3>
                            <p className="text-slate-400 text-sm">{notif.message}</p>
                            <p className="text-xs text-slate-500 mt-2">
                              {formatDate(notif.createdAt)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Button
                              onClick={() => handleMarkAsRead(notif.id)}
                              variant="outline"
                              size="sm"
                              className="border-slate-600 hover:bg-slate-700 text-white"
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              onClick={() => handleDelete(notif.id)}
                              variant="outline"
                              size="sm"
                              className="border-red-600 hover:bg-red-700/20 text-red-400"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
            )}
          </TabsContent>

          {/* Alerts */}
          <TabsContent value="alerts" className="space-y-4">
            {notifications
              .filter((n) => n.type === "coin_depletion" || n.type === "subscription_expiry")
              .map((notif) => {
                const Icon = notif.icon;
                return (
                  <Card key={notif.id} className="bg-slate-800 border-slate-700">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 mt-1 ${notif.color}`}>
                          <Icon className="w-6 h-6" />
                        </div>

                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">
                            {notif.title}
                          </h3>
                          <p className="text-slate-400 text-sm">{notif.message}</p>
                        </div>

                        <Button className="bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0">
                          اتخذ إجراء
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </TabsContent>

          {/* Success */}
          <TabsContent value="success" className="space-y-4">
            {notifications
              .filter((n) => n.type === "referral_success" || n.type === "payment_confirmation")
              .map((notif) => {
                const Icon = notif.icon;
                return (
                  <Card key={notif.id} className="bg-slate-800 border-slate-700">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`flex-shrink-0 mt-1 ${notif.color}`}>
                          <Icon className="w-6 h-6" />
                        </div>

                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">
                            {notif.title}
                          </h3>
                          <p className="text-slate-400 text-sm">{notif.message}</p>
                          <p className="text-xs text-slate-500 mt-2">
                            {formatDate(notif.createdAt)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default NotificationCenter;
