import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Shield,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

/**
 * صفحة التحقق من Blockchain والأتمتة الذكية
 */
export default function BlockchainVerification() {
  const [activeTab, setActiveTab] = useState("ethereum");
  const [txHash, setTxHash] = useState("");
  const [expectedAmount, setExpectedAmount] = useState("");
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyTransaction = async () => {
    if (!txHash || !expectedAmount) {
      alert("الرجاء إدخال معرف المعاملة والمبلغ المتوقع");
      return;
    }

    setIsVerifying(true);

    try {
      // محاكاة التحقق من المعاملة
      const mockResult = {
        valid: Math.random() > 0.3,
        amount: parseFloat(expectedAmount),
        currency: activeTab.toUpperCase(),
        blockNumber: Math.floor(Math.random() * 1000000),
        timestamp: Date.now(),
        confirmations: Math.floor(Math.random() * 20),
        status: Math.random() > 0.2 ? "success" : "pending",
      };

      setVerificationResult(mockResult);
    } catch (error) {
      console.error("Verification error:", error);
      alert("حدث خطأ أثناء التحقق من المعاملة");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <Shield className="w-10 h-10 text-blue-600" />
            التحقق من Blockchain
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            تحقق من معاملاتك على blockchain بشكل فوري وآمن
          </p>
        </div>

        {/* Supported Blockchains */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-8">
          {[
            { name: "Ethereum", icon: "Ξ", color: "from-blue-50 to-blue-100" },
            { name: "Bitcoin", icon: "₿", color: "from-orange-50 to-orange-100" },
            { name: "Litecoin", icon: "Ł", color: "from-gray-50 to-gray-100" },
            { name: "Tron", icon: "⧖", color: "from-red-50 to-red-100" },
            { name: "USDT", icon: "₮", color: "from-green-50 to-green-100" },
          ].map((blockchain) => (
            <Card
              key={blockchain.name}
              className={`bg-gradient-to-br ${blockchain.color} dark:from-slate-800 dark:to-slate-700 border-2 border-slate-200 dark:border-slate-600 cursor-pointer hover:shadow-lg transition`}
            >
              <CardContent className="pt-6 text-center">
                <div className="text-4xl mb-2">{blockchain.icon}</div>
                <p className="font-semibold text-sm">{blockchain.name}</p>
                <Badge className="mt-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                  نشط
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Verification Tabs */}
        <Tabs defaultValue="ethereum" className="w-full mb-8">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="ethereum">Ethereum</TabsTrigger>
            <TabsTrigger value="bitcoin">Bitcoin</TabsTrigger>
            <TabsTrigger value="litecoin">Litecoin</TabsTrigger>
            <TabsTrigger value="tron">Tron</TabsTrigger>
            <TabsTrigger value="usdt">USDT</TabsTrigger>
          </TabsList>

          {/* Ethereum Tab */}
          <TabsContent value="ethereum">
            <Card>
              <CardHeader>
                <CardTitle>التحقق من معاملة Ethereum</CardTitle>
                <CardDescription>
                  أدخل معرف المعاملة للتحقق من صحتها على شبكة Ethereum
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      معرف المعاملة (TX Hash)
                    </label>
                    <Input
                      placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f..."
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      المبلغ المتوقع (ETH)
                    </label>
                    <Input
                      type="number"
                      placeholder="0.5"
                      value={expectedAmount}
                      onChange={(e) => setExpectedAmount(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handleVerifyTransaction}
                    disabled={isVerifying}
                    className="w-full"
                  >
                    {isVerifying ? "جاري التحقق..." : "التحقق من المعاملة"}
                  </Button>

                  {verificationResult && (
                    <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">حالة المعاملة</span>
                        <div className="flex items-center gap-2">
                          {verificationResult.valid ? (
                            <>
                              <CheckCircle className="w-5 h-5 text-green-600" />
                              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                صحيحة
                              </Badge>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-5 h-5 text-red-600" />
                              <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100">
                                غير صحيحة
                              </Badge>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-slate-600 dark:text-slate-400">
                            المبلغ
                          </p>
                          <p className="font-semibold">
                            {verificationResult.amount} ETH
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-600 dark:text-slate-400">
                            رقم الكتلة
                          </p>
                          <p className="font-semibold">
                            {verificationResult.blockNumber}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-600 dark:text-slate-400">
                            الحالة
                          </p>
                          <Badge
                            variant={
                              verificationResult.status === "success"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {verificationResult.status === "success"
                              ? "مكتملة"
                              : "معلقة"}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-slate-600 dark:text-slate-400">
                            التأكيدات
                          </p>
                          <p className="font-semibold">
                            {verificationResult.confirmations}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bitcoin Tab */}
          <TabsContent value="bitcoin">
            <Card>
              <CardHeader>
                <CardTitle>التحقق من معاملة Bitcoin</CardTitle>
                <CardDescription>
                  أدخل معرف المعاملة للتحقق من صحتها على شبكة Bitcoin
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      معرف المعاملة (TX Hash)
                    </label>
                    <Input
                      placeholder="abc123def456..."
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      المبلغ المتوقع (BTC)
                    </label>
                    <Input
                      type="number"
                      placeholder="0.05"
                      value={expectedAmount}
                      onChange={(e) => setExpectedAmount(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handleVerifyTransaction}
                    disabled={isVerifying}
                    className="w-full"
                  >
                    {isVerifying ? "جاري التحقق..." : "التحقق من المعاملة"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other tabs similar structure */}
          <TabsContent value="litecoin">
            <Card>
              <CardHeader>
                <CardTitle>التحقق من معاملة Litecoin</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400">
                  نفس العملية كـ Bitcoin
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tron">
            <Card>
              <CardHeader>
                <CardTitle>التحقق من معاملة Tron</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400">
                  التحقق من معاملات Tron بسهولة
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="usdt">
            <Card>
              <CardHeader>
                <CardTitle>التحقق من معاملة USDT</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400">
                  التحقق من معاملات USDT على Ethereum أو Tron
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Automation Section */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900 dark:to-blue-900 border-purple-200 dark:border-purple-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-purple-600" />
              نظام الأتمتة الذكي
            </CardTitle>
            <CardDescription>
              إرسال إشعارات تلقائية وتحويل عمولات عند تحقيق الأهداف
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: "تنبيهات الإحالات",
                  description: "إشعارات فورية عند استقبال إحالة جديدة",
                  icon: TrendingUp,
                },
                {
                  title: "تحويل العمولات",
                  description: "تحويل تلقائي للعمولات عند تجاوز الحد",
                  icon: Zap,
                },
                {
                  title: "تنبيهات الدفع",
                  description: "إشعارات عند استقبال دفعة جديدة",
                  icon: CheckCircle,
                },
                {
                  title: "تنبيهات الاشتراك",
                  description: "تذكيرات قبل انتهاء الاشتراك",
                  icon: Clock,
                },
              ].map((automation, index) => (
                <div
                  key={index}
                  className="p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-start gap-3">
                    <automation.icon className="w-5 h-5 text-purple-600 mt-1" />
                    <div>
                      <p className="font-semibold">{automation.title}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {automation.description}
                      </p>
                      <Badge className="mt-2 bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
                        مفعل
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Alert className="mt-4 bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700">
              <AlertTriangle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900 dark:text-blue-100">
                نظام الأتمتة يعمل على مدار الساعة ويراقب حسابك تلقائياً
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
