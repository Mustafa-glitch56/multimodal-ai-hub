import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Wallet,
  Send,
  Copy,
  Check,
  AlertTriangle,
  TrendingUp,
  Lock,
  Zap,
} from "lucide-react";

/**
 * صفحة تكامل المحافظ الرقمية
 * MetaMask و Trust Wallet و WalletConnect
 */
export default function WalletIntegration() {
  const [activeTab, setActiveTab] = useState("connect");
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletBalance, setWalletBalance] = useState("0");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Payment states
  const [recipientAddress, setRecipientAddress] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [selectedToken, setSelectedToken] = useState("ETH");
  const [txHash, setTxHash] = useState("");

  const handleConnectMetaMask = async () => {
    setIsLoading(true);
    try {
      // محاكاة الاتصال
      const mockAddress = "0x742d35Cc6634C0532925a3b844Bc9e7595f...";
      setWalletAddress(mockAddress);
      setWalletConnected(true);
      setWalletBalance("2.5");
    } catch (error) {
      console.error("Connection error:", error);
      alert("فشل الاتصال بـ MetaMask");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectTrustWallet = async () => {
    setIsLoading(true);
    try {
      const mockAddress = "0x8ba1f109551bD432803012645Ac136ddd64DBA72";
      setWalletAddress(mockAddress);
      setWalletConnected(true);
      setWalletBalance("1.8");
    } catch (error) {
      console.error("Connection error:", error);
      alert("فشل الاتصال بـ Trust Wallet");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendTransaction = async () => {
    if (!recipientAddress || !sendAmount) {
      alert("الرجاء إدخال العنوان والمبلغ");
      return;
    }

    setIsLoading(true);
    try {
      // محاكاة إرسال المعاملة
      const mockTxHash = "0x" + Math.random().toString(16).substring(2, 66);
      setTxHash(mockTxHash);
      alert("تم إرسال المعاملة بنجاح!");
    } catch (error) {
      console.error("Transaction error:", error);
      alert("فشلت المعاملة");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <Wallet className="w-10 h-10 text-blue-600" />
            تكامل المحافظ الرقمية
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            اتصل بمحفظتك وادفع مباشرة من MetaMask أو Trust Wallet
          </p>
        </div>

        {/* Supported Wallets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[
            {
              name: "MetaMask",
              icon: "🦊",
              description: "محفظة Ethereum الأشهر",
              status: "متاح",
            },
            {
              name: "Trust Wallet",
              icon: "🔐",
              description: "محفظة آمنة متعددة السلاسل",
              status: "متاح",
            },
            {
              name: "WalletConnect",
              icon: "🔗",
              description: "اتصال آمن بأي محفظة",
              status: "قريباً",
            },
          ].map((wallet) => (
            <Card
              key={wallet.name}
              className="hover:shadow-lg transition border-2 border-slate-200 dark:border-slate-700"
            >
              <CardContent className="pt-6">
                <div className="text-5xl mb-3">{wallet.icon}</div>
                <h3 className="font-bold text-lg mb-1">{wallet.name}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  {wallet.description}
                </p>
                <Badge
                  variant={
                    wallet.status === "متاح" ? "default" : "secondary"
                  }
                >
                  {wallet.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="connect" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="connect">الاتصال</TabsTrigger>
            <TabsTrigger value="balance">الرصيد</TabsTrigger>
            <TabsTrigger value="send">إرسال</TabsTrigger>
            <TabsTrigger value="security">الأمان</TabsTrigger>
          </TabsList>

          {/* Connection Tab */}
          <TabsContent value="connect">
            <Card>
              <CardHeader>
                <CardTitle>اتصل بمحفظتك</CardTitle>
                <CardDescription>
                  اختر محفظتك لبدء الدفع المباشر
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {walletConnected ? (
                    <div className="p-4 bg-green-50 dark:bg-green-900 rounded-lg border-2 border-green-200 dark:border-green-700">
                      <div className="flex items-center gap-2 mb-3">
                        <Check className="w-5 h-5 text-green-600" />
                        <p className="font-semibold text-green-900 dark:text-green-100">
                          تم الاتصال بنجاح
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded">
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            العنوان
                          </span>
                          <div className="flex items-center gap-2">
                            <code className="text-xs font-mono">
                              {walletAddress.substring(0, 10)}...
                              {walletAddress.substring(
                                walletAddress.length - 8
                              )}
                            </code>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(walletAddress)}
                            >
                              {copied ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded">
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            الرصيد
                          </span>
                          <span className="font-semibold">
                            {walletBalance} ETH
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Button
                        onClick={handleConnectMetaMask}
                        disabled={isLoading}
                        className="w-full h-14 text-lg"
                      >
                        <span className="text-2xl mr-2">🦊</span>
                        الاتصال بـ MetaMask
                      </Button>
                      <Button
                        onClick={handleConnectTrustWallet}
                        disabled={isLoading}
                        variant="outline"
                        className="w-full h-14 text-lg"
                      >
                        <span className="text-2xl mr-2">🔐</span>
                        الاتصال بـ Trust Wallet
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Balance Tab */}
          <TabsContent value="balance">
            <Card>
              <CardHeader>
                <CardTitle>رصيد المحفظة</CardTitle>
                <CardDescription>
                  عرض أرصدة العملات والتوكنات
                </CardDescription>
              </CardHeader>
              <CardContent>
                {walletConnected ? (
                  <div className="space-y-3">
                    {[
                      { name: "Ethereum", symbol: "ETH", balance: "2.5" },
                      { name: "USDT", symbol: "USDT", balance: "5000" },
                      { name: "Bitcoin", symbol: "BTC", balance: "0.15" },
                      { name: "Litecoin", symbol: "LTC", balance: "10.5" },
                    ].map((token) => (
                      <div
                        key={token.symbol}
                        className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                      >
                        <div>
                          <p className="font-semibold">{token.name}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {token.symbol}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{token.balance}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            ≈ ${(parseFloat(token.balance) * 1000).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      الرجاء الاتصال بمحفظتك أولاً
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Send Tab */}
          <TabsContent value="send">
            <Card>
              <CardHeader>
                <CardTitle>إرسال الأموال</CardTitle>
                <CardDescription>
                  أرسل العملات والتوكنات مباشرة من محفظتك
                </CardDescription>
              </CardHeader>
              <CardContent>
                {walletConnected ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        نوع العملة
                      </label>
                      <select
                        value={selectedToken}
                        onChange={(e) => setSelectedToken(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800"
                      >
                        <option>ETH</option>
                        <option>USDT</option>
                        <option>BTC</option>
                        <option>LTC</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        عنوان المستقبل
                      </label>
                      <Input
                        placeholder="0x742d35Cc6634C0532925a3b844Bc9e7595f..."
                        value={recipientAddress}
                        onChange={(e) => setRecipientAddress(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        المبلغ ({selectedToken})
                      </label>
                      <Input
                        type="number"
                        placeholder="0.5"
                        value={sendAmount}
                        onChange={(e) => setSendAmount(e.target.value)}
                      />
                    </div>

                    <Button
                      onClick={handleSendTransaction}
                      disabled={isLoading}
                      className="w-full h-12 text-lg"
                    >
                      <Send className="w-5 h-5 mr-2" />
                      {isLoading ? "جاري الإرسال..." : "إرسال"}
                    </Button>

                    {txHash && (
                      <div className="p-4 bg-blue-50 dark:bg-blue-900 rounded-lg border border-blue-200 dark:border-blue-700">
                        <p className="text-sm text-blue-900 dark:text-blue-100 mb-2">
                          معرف المعاملة:
                        </p>
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono flex-1 truncate">
                            {txHash}
                          </code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => copyToClipboard(txHash)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      الرجاء الاتصال بمحفظتك أولاً
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>الأمان والحماية</CardTitle>
                <CardDescription>
                  نصائح لحماية محفظتك والمعاملات
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      title: "التحقق من العنوان",
                      description:
                        "تحقق دائماً من عنوان المستقبل قبل الإرسال",
                      icon: Lock,
                    },
                    {
                      title: "رسوم الغاز",
                      description: "افهم رسوم الشبكة قبل تأكيد المعاملة",
                      icon: Zap,
                    },
                    {
                      title: "التوقيع الرقمي",
                      description:
                        "لا تقبل أبداً طلبات توقيع غير معروفة",
                      icon: Lock,
                    },
                    {
                      title: "النسخ الاحتياطي",
                      description:
                        "احفظ المفتاح الخاص في مكان آمن",
                      icon: TrendingUp,
                    },
                  ].map((security, index) => (
                    <div
                      key={index}
                      className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex items-start gap-3">
                        <security.icon className="w-5 h-5 text-blue-600 mt-1" />
                        <div>
                          <p className="font-semibold">{security.title}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            {security.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
