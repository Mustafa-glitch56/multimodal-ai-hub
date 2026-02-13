import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Copy, Check, Bitcoin, Zap } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const CryptoPayment = () => {
  const [selectedCrypto, setSelectedCrypto] = useState<"bitcoin" | "ethereum" | "usdt" | "litecoin" | "tron">("bitcoin");
  const [amountUSD, setAmountUSD] = useState<number>(15);
  const [coinsAmount, setCoinsAmount] = useState<number>(100);
  const [copied, setCopied] = useState(false);
  const [paymentCreated, setPaymentCreated] = useState(false);

  const cryptoOptions = {
    bitcoin: {
      name: "Bitcoin",
      symbol: "BTC",
      network: "Bitcoin",
      icon: "₿",
      color: "from-orange-500 to-orange-600",
    },
    ethereum: {
      name: "Ethereum",
      symbol: "ETH",
      network: "ERC20",
      icon: "Ξ",
      color: "from-blue-500 to-purple-600",
    },
    usdt: {
      name: "USDT",
      symbol: "USDT",
      network: "ERC20",
      icon: "₮",
      color: "from-green-500 to-emerald-600",
    },
    litecoin: {
      name: "Litecoin",
      symbol: "LTC",
      network: "Litecoin",
      icon: "Ł",
      color: "from-slate-400 to-slate-600",
    },
    tron: {
      name: "Tron",
      symbol: "TRX",
      network: "TRC20",
      icon: "⬡",
      color: "from-red-500 to-red-600",
    },
  };

  const walletAddress = "0x6856314b04f94a8167dc2856dbc944b6dd7148e6";
  const crypto = cryptoOptions[selectedCrypto];

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreatePayment = () => {
    setPaymentCreated(true);
    setTimeout(() => setPaymentCreated(false), 3000);
  };

  const conversionRates: Record<string, number> = {
    bitcoin: 45000,
    ethereum: 2500,
    usdt: 1,
    litecoin: 100,
    tron: 0.15,
  };

  const cryptoAmount = (amountUSD / conversionRates[selectedCrypto]).toFixed(8);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">العملات الرقمية 💰</h1>
          <p className="text-slate-400">ادفع باستخدام البيتكوين أو العملات الرقمية الأخرى</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800 border-slate-700 shadow-2xl">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white">اختر طريقة الدفع</CardTitle>
                <CardDescription>حدد العملة الرقمية المفضلة لديك</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {/* Crypto Selection */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-slate-300 mb-4">العملة الرقمية</label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {Object.entries(cryptoOptions).map(([key, option]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedCrypto(key as any)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedCrypto === key
                            ? `border-blue-500 bg-gradient-to-br ${option.color} text-white`
                            : "border-slate-600 bg-slate-700 hover:border-slate-500 text-slate-300"
                        }`}
                      >
                        <div className="text-2xl mb-1">{option.icon}</div>
                        <div className="text-xs font-semibold">{option.symbol}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount Input */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">المبلغ بالدولار الأمريكي</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                      <Input
                        type="number"
                        value={amountUSD}
                        onChange={(e) => setAmountUSD(Number(e.target.value))}
                        className="bg-slate-700 border-slate-600 text-white pl-8 text-lg"
                        min="1"
                        step="0.01"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">عدد العملات</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🪙</span>
                      <Input
                        type="number"
                        value={coinsAmount}
                        onChange={(e) => setCoinsAmount(Number(e.target.value))}
                        className="bg-slate-700 border-slate-600 text-white pl-8 text-lg"
                        min="1"
                        step="1"
                      />
                    </div>
                  </div>

                  {/* Conversion Info */}
                  <Card className="bg-slate-700 border-slate-600">
                    <CardContent className="p-4">
                      <div className="text-sm text-slate-300 mb-2">المبلغ المطلوب:</div>
                      <div className="text-2xl font-bold text-white mb-2">
                        {cryptoAmount} {crypto.symbol}
                      </div>
                      <div className="text-xs text-slate-400">
                        سعر الصرف: 1 {crypto.symbol} = ${conversionRates[selectedCrypto].toFixed(2)}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Alert */}
                  <Alert className="bg-blue-500/10 border-blue-500/50">
                    <AlertCircle className="h-4 w-4 text-blue-400" />
                    <AlertDescription className="text-blue-300 text-sm">
                      سينتهي الدفع تلقائياً بعد 30 دقيقة إذا لم يتم إرسال المبلغ
                    </AlertDescription>
                  </Alert>

                  {/* Create Payment Button */}
                  <Button
                    onClick={handleCreatePayment}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    إنشاء طلب دفع
                  </Button>

                  {paymentCreated && (
                    <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-4">
                      <div className="text-green-400 text-sm font-semibold">✓ تم إنشاء طلب الدفع بنجاح</div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Wallet Info */}
          <div>
            <Card className="bg-slate-800 border-slate-700 shadow-2xl sticky top-8">
              <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
                <CardTitle className="text-white text-lg">عنوان المحفظة</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div>
                  <div className="text-xs text-slate-400 mb-2">الشبكة</div>
                  <div className="text-sm font-semibold text-white bg-slate-700 p-2 rounded">
                    {crypto.network}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-400 mb-2">عنوان المحفظة</div>
                  <div
                    className="text-xs font-mono text-slate-300 bg-slate-700 p-3 rounded break-all cursor-pointer hover:bg-slate-600 transition-colors"
                    onClick={handleCopyAddress}
                  >
                    {walletAddress}
                  </div>
                  <Button
                    onClick={handleCopyAddress}
                    variant="outline"
                    size="sm"
                    className="w-full mt-2 border-slate-600 hover:bg-slate-700"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-2 text-green-400" />
                        تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        نسخ العنوان
                      </>
                    )}
                  </Button>
                </div>

                {/* QR Code Placeholder */}
                <div className="bg-slate-700 rounded-lg p-4 aspect-square flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl mb-2">📱</div>
                    <div className="text-xs text-slate-400">رمز QR</div>
                  </div>
                </div>

                {/* Instructions */}
                <div className="bg-slate-700 rounded-lg p-4">
                  <div className="text-xs font-semibold text-slate-300 mb-2">خطوات الدفع:</div>
                  <ol className="text-xs text-slate-400 space-y-1">
                    <li>1. انسخ عنوان المحفظة</li>
                    <li>2. أرسل المبلغ المطلوب</li>
                    <li>3. انتظر التأكيد (3 تأكيدات)</li>
                    <li>4. سيتم إضافة العملات تلقائياً</li>
                  </ol>
                </div>

                {/* Status */}
                <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-3">
                  <div className="text-xs text-yellow-400">
                    ⏱️ الدفع متاح لمدة 30 دقيقة
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <Card className="mt-8 bg-slate-800 border-slate-700">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-700">
            <CardTitle className="text-white">الأسئلة الشائعة</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="q1" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-700">
                <TabsTrigger value="q1" className="text-slate-300">كيفية الدفع</TabsTrigger>
                <TabsTrigger value="q2" className="text-slate-300">الأمان</TabsTrigger>
              </TabsList>
              <TabsContent value="q1" className="text-slate-300 mt-4 space-y-4">
                <div>
                  <h4 className="font-semibold text-white mb-2">كيف أرسل الدفع؟</h4>
                  <p className="text-sm">استخدم محفظتك الخاصة وأرسل المبلغ المطلوب إلى عنوان المحفظة المعروض أعلاه.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-2">كم من الوقت يستغرق التأكيد؟</h4>
                  <p className="text-sm">عادة ما يستغرق 10-30 دقيقة حسب الشبكة والازدحام.</p>
                </div>
              </TabsContent>
              <TabsContent value="q2" className="text-slate-300 mt-4 space-y-4">
                <div>
                  <h4 className="font-semibold text-white mb-2">هل المحفظة آمنة؟</h4>
                  <p className="text-sm">نعم، نستخدم محافظ آمنة معتمدة مع أفضل معايير الأمان.</p>
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-2">هل يمكن استرجاع الدفع؟</h4>
                  <p className="text-sm">لا، المعاملات بالعملات الرقمية لا يمكن استرجاعها. تأكد من العنوان قبل الإرسال.</p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CryptoPayment;
