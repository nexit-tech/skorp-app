"use client";

import Button from "@/components/Button/Button";
import { useWebhook } from "@/hooks";
import styles from "./page.module.css";

const LOCAL_API_URL = "/api/proxy";

export default function Home() {
  const { triggerWebhook, isLoading, error } = useWebhook(LOCAL_API_URL);

  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Acesso Restrito</h1>
        <p className={styles.description}>
          Clique abaixo para validar seu acesso e ser redirecionado automaticamente.
        </p>
        
        <div className={styles.actionArea}>
          <Button onClick={triggerWebhook} isLoading={isLoading}>
            Acessar Sistema
          </Button>
        </div>

        {error && <p className={styles.error}>{error}</p>}
      </div>
    </main>
  );
}