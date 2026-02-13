import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderPlus } from "lucide-react";

export default function Projects() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Projects
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Manage and organize your creative projects
          </p>
        </div>
        <Button className="bg-gradient-to-r from-purple-500 to-indigo-600">
          <FolderPlus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      <Card className="border-slate-200 dark:border-slate-800">
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <FolderPlus className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">
              No projects yet. Create one to get started!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
