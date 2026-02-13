import { Card, CardContent } from "@/components/ui/card";
import { ImageIcon } from "lucide-react";

export default function Gallery() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Gallery
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Showcase your best creative works
        </p>
      </div>

      <Card className="border-slate-200 dark:border-slate-800">
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <ImageIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">
              Your gallery items will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
