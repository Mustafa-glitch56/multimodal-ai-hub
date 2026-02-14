import { useCallback } from "react";

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
}

// Simple in-memory toast store
const toasts: Map<string, Toast> = new Map();
const listeners: Set<(toasts: Toast[]) => void> = new Set();

function notifyListeners() {
  const toastArray = Array.from(toasts.values());
  listeners.forEach((listener) => listener(toastArray));
}

export function useToast() {
  const toast = useCallback(
    (props: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: Toast = { ...props, id };
      toasts.set(id, newToast);
      notifyListeners();

      // Auto-remove after 3 seconds
      setTimeout(() => {
        toasts.delete(id);
        notifyListeners();
      }, 3000);

      return id;
    },
    []
  );

  const dismiss = useCallback((toastId?: string) => {
    if (toastId) {
      toasts.delete(toastId);
    } else {
      toasts.clear();
    }
    notifyListeners();
  }, []);

  return { toast, dismiss };
}

export function useToastListener(
  callback: (toasts: Toast[]) => void
): () => void {
  callback(Array.from(toasts.values()));
  listeners.add(callback);
  return () => listeners.delete(callback);
}
