import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle, AlertCircle, Copy } from "lucide-react";

type CryptoType = "bitcoin" | "litecoin" | "tron" | "ethereum" | "usdt";

interface PaymentStep {
  step: 1 | 2 | 3;
  title: string;
  description: string;
}

const CRYPTO_CONFIGS: Record<CryptoType, { name: string; network: string; icon: string; color: string }> = {
  bitcoin: { name: "Bitcoin", network: "BEP20", icon: "₿", color: "orange" },
  litecoin: { name: "Litecoin", network: "BEP20", icon: "Ł", color: "silver" },
  tron: { name: "Tron", network: "BEP20", icon: "⊤", color: "red" },
  ethereum: { name: "Ethereum", network: "ERC20", icon: "Ξ", color: "purple" },
  usdt: { name: "USDT", network: "ERC20", icon: "₮", color: "green" },
};

const WALLET_ADDRESSES: Record<CryptoType, string> = {
  bitcoin: "0x6856314b04f94a8167dc2856dbc944b6dd7148e6",
  litecoin: "0x6856314b04f94a8167dc2856dbc944b6dd7148e6",
  tron: "0x6856314b04f94a8167dc2856dbc944b6dd7148e6",
  ethereum: "0x6856314b04f94a8167dc2856dbc944b6dd7148e6",
  usdt: "0x6856314b04f94a8167dc2856dbc944b6dd7148e6",
};

export default function AdvancedPaymentSystem() {
  const { user } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoType>("ethereum");
  const [amount, setAmount] = useState("");
  const [coinsAmount, setCoinsAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const createPaymentMutation = trpc.advancedPayments.createPaymentRequest.useMutation();
  const confirmPaymentMutation = trpc.advancedPayments.confirmPayment.useMutation();
  const getStatusQuery = trpc.advancedPayments.getPaymentStatus.useQuery(
    { paymentId: paymentId || 0 },
    { enabled: !!paymentId && step === 3 }
  );

  const handleCreatePayment = async () => {
    if (!amount || !coinsAmount) {
      setError("يرجى ملء جميع الحقول");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await createPaymentMutation.mutateAsync({
        cryptoType: selectedCrypto,
        amount,
        coinsAmount: parseInt(coinsAmount),
        walletAddress: WALLET_ADDRESSES[selectedCrypto],
        network: CRYPTO_CONFIGS[selectedCrypto].network,
      });

      if (result.success) {
        setPaymentId(result.paymentId || null);
        setMessage(result.message || "");
        setStep(2);
      } else {
        setError("فشل إنشاء طلب الدفع");
      }
    } catch (err) {
      setError("حدث خطأ أثناء إنشاء طلب الدفع");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!txHash || !paymentId) {
      setError("يرجى إدخال hash المعاملة");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await confirmPaymentMutation.mutateAsync({
        paymentId,
        transactionHash: txHash,
      });

      if (result.success) {
        setMessage(result.message || "");
        setStep(3);
      } else {
        setError(result.error || "فشل تأكيد الدفع");
      }
    } catch (err) {
      setError("حدث خطأ أثناء تأكيد الدفع");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setMessage("تم النسخ إلى الحافظة!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">نظام الدفع المتقدم</h1>
          <p className="text-slate-400">دفع آمن وفوري مع تأكيد Blockchain الحقيقي</p>
        </div>

        {/* Steps Indicator */}
        <div className="mb-8 flex justify-between items-center">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  step >= s
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                    : "bg-slate-700 text-slate-400"
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`flex-1 h-1 mx-2 ${
                    step > s ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-slate-700"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Select Crypto */}
        {step === 1 && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">الخطوة 1: اختر العملة الرقمية</CardTitle>
              <CardDescription>اختر نوع العملة التي تريد الدفع بها</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {Object.entries(CRYPTO_CONFIGS).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedCrypto(key as CryptoType)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedCrypto === key
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-600 bg-slate-700/50 hover:border-slate-500"
                    }`}
                  >
                    <div className={`text-3xl mb-2`}>{config.icon}</div>
                    <div className="text-sm font-medium text-white">{config.name}</div>
                    <div className="text-xs text-slate-400">{config.network}</div>
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-white">المبلغ بالعملة الرقمية</Label>
                  <Input
                    type="text"
                    placeholder="0.5"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>

                <div>
                  <Label className="text-white">عدد العملات المراد شراؤها</Label>
                  <Input
                    type="number"
                    placeholder="100"
                    value={coinsAmount}
                    onChange={(e) => setCoinsAmount(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                  />
                </div>
              </div>

              {error && (
                <Alert className="bg-red-500/10 border-red-500">
                  <AlertCircle className="h-4 w-4 text-red-500" />
                  <AlertDescription className="text-red-500">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={handleCreatePayment}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : (
                  "متابعة إلى الدفع"
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Send Payment */}
        {step === 2 && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">الخطوة 2: أرسل الدفعة</CardTitle>
              <CardDescription>أرسل المبلغ المحدد إلى المحفظة أدناه</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="bg-blue-500/10 border-blue-500">
                <AlertCircle className="h-4 w-4 text-blue-500" />
                <AlertDescription className="text-blue-400">
                  أرسل بالضبط {amount} {selectedCrypto.toUpperCase()} إلى العنوان أدناه
                </AlertDescription>
              </Alert>

              <div className="bg-slate-700/50 p-6 rounded-lg border border-slate-600">
                <div className="mb-4">
                  <Label className="text-slate-300 text-sm">عنوان المحفظة</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <code className="flex-1 bg-slate-900 p-3 rounded text-sm text-green-400 break-all">
                      {WALLET_ADDRESSES[selectedCrypto]}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(WALLET_ADDRESSES[selectedCrypto])}
                      className="border-slate-600 text-slate-300"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-slate-300 text-sm">الشبكة</Label>
                  <div className="mt-2 text-white font-medium">{CRYPTO_CONFIGS[selectedCrypto].network}</div>
                </div>
              </div>

              <div>
                <Label className="text-white">أدخل hash المعاملة</Label>
                <Input
                  type="text"
                  placeholder="0x..."
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                />
              </div>

              {error && (
                <Alert className="bg-red-500/10 border-red-500">
                  <AlertCircle className="h-4 w-4 text-red-500" />
                  <AlertDescription className="text-red-500">{error}</AlertDescription>
                </Alert>
              )}

              {message && (
                <Alert className="bg-green-500/10 border-green-500">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <AlertDescription className="text-green-500">{message}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-4">
                <Button
                  onClick={() => setStep(1)}
                  variant="outline"
                  className="flex-1 border-slate-600 text-slate-300"
                >
                  رجوع
                </Button>
                <Button
                  onClick={handleConfirmPayment}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      جاري التحقق...
                    </>
                  ) : (
                    "تأكيد الدفع"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">الخطوة 3: تأكيد الدفع</CardTitle>
              <CardDescription>جاري التحقق من المعاملة على Blockchain</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {getStatusQuery.data && (
                <div className="bg-slate-700/50 p-6 rounded-lg border border-slate-600">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-300 text-sm">الحالة</Label>
                      <div className="mt-2 text-white font-medium capitalize">
                        {getStatusQuery.data.status === "confirmed" ? (
                          <span className="text-green-400">✓ مؤكدة</span>
                        ) : (
                          <span className="text-yellow-400">⏳ معلقة</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label className="text-slate-300 text-sm">التأكيدات</Label>
                      <div className="mt-2 text-white font-medium">
                        {getStatusQuery.data.confirmations}/{getStatusQuery.data.requiredConfirmations}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {message && (
                <Alert className="bg-green-500/10 border-green-500">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <AlertDescription className="text-green-500">{message}</AlertDescription>
                </Alert>
              )}

              <Button
                onClick={() => {
                  setStep(1);
                  setAmount("");
                  setCoinsAmount("");
                  setTxHash("");
                  setPaymentId(null);
                  setMessage("");
                  setError("");
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
              >
                عملية دفع جديدة
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
