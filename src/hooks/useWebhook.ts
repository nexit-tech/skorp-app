import { useState } from "react";
import { WebhookResponse } from "@/types";

interface UseWebhookReturn {
  triggerWebhook: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export const useWebhook = (webhookUrl: string): UseWebhookReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const triggerWebhook = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
      });

      const data: WebhookResponse = await response.json();

      if (!response.ok) {
        throw new Error("Erro na requisição");
      }

      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        throw new Error("Link de destino não encontrado");
      }
    } catch (err) {
      setError("Falha ao redirecionar. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return { triggerWebhook, isLoading, error };
};