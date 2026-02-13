import { useState, useEffect } from "react";
import { WebhookResponse } from "@/types";

const COOLDOWN_SECONDS = 30;
const STORAGE_KEY = "skorp_webhook_last_click";

interface UseWebhookReturn {
  triggerWebhook: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
  cooldownRemaining: number;
}

export const useWebhook = (webhookUrl: string): UseWebhookReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  useEffect(() => {
    const lastClick = localStorage.getItem(STORAGE_KEY);
    if (lastClick) {
      const secondsPassed = Math.floor((Date.now() - parseInt(lastClick)) / 1000);
      const remaining = COOLDOWN_SECONDS - secondsPassed;
      
      if (remaining > 0) {
        setCooldownRemaining(remaining);
      }
    }
  }, []);

  useEffect(() => {
    if (cooldownRemaining <= 0) return;

    const interval = setInterval(() => {
      setCooldownRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownRemaining]);

  const triggerWebhook = async () => {
    if (cooldownRemaining > 0 || isLoading) return;

    setIsLoading(true);
    setError(null);
    
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setCooldownRemaining(COOLDOWN_SECONDS);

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

  return { triggerWebhook, isLoading, error, cooldownRemaining };
};