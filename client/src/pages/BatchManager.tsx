import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Loader2, Plus, Trash2, Pause, Play, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function BatchManager() {
  const [batchName, setBatchName] = useState("");
  const [batchDescription, setBatchDescription] = useState("");
  const [batchType, setBatchType] = useState<"image_batch" | "video_batch" | "audio_batch">("image_batch");
  const [tasks, setTasks] = useState<Array<{ prompt: string; priority: number }>>([
    { prompt: "", priority: 5 },
  ]);
  const [isCreating, setIsCreating] = useState(false);

  const createBatchMutation = trpc.batch.createBatch.useMutation({
    onSuccess: (data) => {
      setIsCreating(false);
      toast.success(`تم إنشاء الدفعة بـ ${data.totalTasks} مهام!`);
      setBatchName("");
      setBatchDescription("");
      setTasks([{ prompt: "", priority: 5 }]);
      refetchBatches();
    },
    onError: (error) => {
      setIsCreating(false);
      toast.error(`خطأ: ${error.message}`);
    },
  });

  const { data: batches, refetch: refetchBatches } = trpc.batch.getUserBatches.useQuery({ limit: 50 });
  const { data: queueStats } = trpc.batch.getQueueStats.useQuery();

  const handleAddTask = () => {
    setTasks([...tasks, { prompt: "", priority: 5 }]);
  };

  const handleRemoveTask = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const handleTaskChange = (index: number, field: string, value: any) => {
    const newTasks = [...tasks];
    newTasks[index] = { ...newTasks[index], [field]: value };
    setTasks(newTasks);
  };

  const handleCreateBatch = async () => {
    if (!batchName.trim()) {
      toast.error("الرجاء إدخال اسم الدفعة");
      return;
    }

    const validTasks = tasks.filter((t) => t.prompt.trim());
    if (validTasks.length === 0) {
      toast.error("الرجاء إضافة مهمة واحدة على الأقل");
      return;
    }

    setIsCreating(true);
    await createBatchMutation.mutateAsync({
      name: batchName,
      description: batchDescription,
      type: batchType,
      tasks: validTasks,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "processing":
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case "queued":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      queued: "في الانتظار",
      processing: "جاري المعالجة",
      completed: "مكتملة",
      failed: "فشلت",
      paused: "موقوفة",
      cancelled: "ملغاة",
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          📦 مدير الدفعات المتقدم
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          إنشاء ومراقبة دفعات من المهام مع نظام قائمة انتظار متطور
        </p>
      </div>

      {/* Queue Statistics */}
      {queueStats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{queueStats.total}</div>
                <p className="text-sm text-slate-600 dark:text-slate-400">إجمالي الدفعات</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-500">{queueStats.processing}</div>
                <p className="text-sm text-slate-600 dark:text-slate-400">قيد المعالجة</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-500">{queueStats.queued}</div>
                <p className="text-sm text-slate-600 dark:text-slate-400">في الانتظار</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-500">{queueStats.completed}</div>
                <p className="text-sm text-slate-600 dark:text-slate-400">مكتملة</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">{queueStats.failed}</div>
                <p className="text-sm text-slate-600 dark:text-slate-400">فشلت</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Batch Panel */}
        <div className="lg:col-span-1">
          <Card className="border-slate-200 dark:border-slate-800 sticky top-6">
            <CardHeader>
              <CardTitle>إنشاء دفعة جديدة</CardTitle>
              <CardDescription>أضف مهام متعددة دفعة واحدة</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="batch-name">اسم الدفعة</Label>
                <Input
                  id="batch-name"
                  placeholder="مثال: دفعة الصور الترويجية"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch-description">الوصف</Label>
                <Textarea
                  id="batch-description"
                  placeholder="وصف اختياري للدفعة"
                  value={batchDescription}
                  onChange={(e) => setBatchDescription(e.target.value)}
                  className="min-h-20 resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch-type">نوع الدفعة</Label>
                <Select value={batchType} onValueChange={(value) => setBatchType(value as any)}>
                  <SelectTrigger id="batch-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image_batch">دفعة صور</SelectItem>
                    <SelectItem value="video_batch">دفعة فيديو</SelectItem>
                    <SelectItem value="audio_batch">دفعة صوت</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleCreateBatch}
                disabled={isCreating || tasks.filter((t) => t.prompt.trim()).length === 0}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500"
                size="lg"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    جاري الإنشاء...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    إنشاء الدفعة
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Tasks Panel */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader>
              <CardTitle>المهام ({tasks.filter((t) => t.prompt.trim()).length})</CardTitle>
              <CardDescription>أضف المهام التي تريد معالجتها</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {tasks.map((task, index) => (
                <div key={index} className="space-y-2 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <Label>المهمة {index + 1}</Label>
                    {tasks.length > 1 && (
                      <Button
                        onClick={() => handleRemoveTask(index)}
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  <Textarea
                    placeholder="أدخل وصف المهمة..."
                    value={task.prompt}
                    onChange={(e) => handleTaskChange(index, "prompt", e.target.value)}
                    className="min-h-16 resize-none"
                  />
                  <div className="flex gap-2">
                    <Label className="flex-1">الأولوية:</Label>
                    <Select
                      value={task.priority.toString()}
                      onValueChange={(value) => handleTaskChange(index, "priority", parseInt(value))}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">عالية جداً</SelectItem>
                        <SelectItem value="3">عالية</SelectItem>
                        <SelectItem value="5">عادية</SelectItem>
                        <SelectItem value="7">منخفضة</SelectItem>
                        <SelectItem value="10">منخفضة جداً</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}

              <Button
                onClick={handleAddTask}
                variant="outline"
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                إضافة مهمة
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Batches List */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle>الدفعات الحالية</CardTitle>
          <CardDescription>مراقبة حالة جميع الدفعات</CardDescription>
        </CardHeader>
        <CardContent>
          {batches && batches.length > 0 ? (
            <div className="space-y-3">
              {batches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center gap-4 flex-1">
                    {getStatusIcon(batch.status)}
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{batch.name}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {batch.completedTasks}/{batch.totalTasks} مهام • {getStatusLabel(batch.status)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {batch.overallProgress}%
                      </div>
                      <div className="w-24 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                          style={{ width: `${batch.overallProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-600 dark:text-slate-400">
              لا توجد دفعات حالياً
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
