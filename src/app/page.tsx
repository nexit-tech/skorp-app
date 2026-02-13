"use client";

import Image from "next/image";
import Button from "@/components/Button/Button";
import { useWebhook } from "@/hooks";
import styles from "./page.module.css";

const LOCAL_API_URL = "/api/proxy";

export default function Home() {
  const { triggerWebhook, isLoading, error, cooldownRemaining } = useWebhook(LOCAL_API_URL);

  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <div className={styles.logoWrapper}>
          <Image
            src="/skorp.png"
            alt="Skorpion Gamer"
            width={0}
            height={0}
            sizes="100vw"
            style={{ width: 'auto', height: '120px' }}
            priority
            className={styles.logo}
          />
        </div>

        <h1 className={styles.title}>Acesso Restrito</h1>
        <p className={styles.description}>
          Clique abaixo para validar seu acesso e ser redirecionado automaticamente.
        </p>
        
        <div className={styles.actionArea}>
          <Button 
            onClick={triggerWebhook} 
            isLoading={isLoading}
            disabled={cooldownRemaining > 0 || isLoading}
          >
            {cooldownRemaining > 0 
              ? `Aguarde ${cooldownRemaining}s...` 
              : "Acessar Sistema"
            }
          </Button>
        </div>

        {error && <p className={styles.error}>{error}</p>}
      </div>
    </main>
  );
}