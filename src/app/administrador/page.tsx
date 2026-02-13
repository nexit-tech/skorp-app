"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Member } from "@/types";
import styles from "./login.module.css";
import Button from "@/components/Button/Button";
import MembersTable from "@/components/MembersTable/MembersTable";
import CsvUpload from "@/components/CsvUpload/CsvUpload";

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [processingCsv, setProcessingCsv] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingSession(false);
      if (session) fetchMembers();
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchMembers();
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err: any) {
      setAuthError("Acesso negado.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMembers([]);
  };

  const fetchMembers = async () => {
    setLoadingMembers(true);
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (!error && data) {
      setMembers(data as Member[]);
    }
    setLoadingMembers(false);
  };

  const handleSyncMembers = async (activeEmails: string[]) => {
    setProcessingCsv(true);
    setFeedbackMessage(null);

    try {

      const whitelist = new Set(activeEmails.map(e => e.toLowerCase().trim()));
      const membersToDelete = members.filter(
        m => m.email && !whitelist.has(m.email.toLowerCase().trim())
      );

      if (membersToDelete.length === 0) {
        setFeedbackMessage("Base sincronizada! Nenhum membro inativo encontrado.");
        setProcessingCsv(false);
        return;
      }

      const idsToDelete = membersToDelete.map(m => m.id);

      const { error } = await supabase
        .from("members")
        .delete()
        .in("id", idsToDelete);

      if (error) throw error;

      await fetchMembers(); 
      setFeedbackMessage(`Sucesso! ${membersToDelete.length} membros inativos foram removidos.`);
      
    } catch (err) {
      console.error(err);
      setFeedbackMessage("Erro ao sincronizar base de dados.");
    } finally {
      setProcessingCsv(false);
      setTimeout(() => setFeedbackMessage(null), 5000);
    }
  };

  if (loadingSession) return null;

  if (!session) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h1 className={styles.title}>Admin Access</h1>
          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Email</label>
              <input 
                type="email" 
                className={styles.input} 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Senha</label>
              <input 
                type="password" 
                className={styles.input} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
            {authError && <div className={styles.error}>{authError}</div>}
            <div style={{ marginTop: "16px" }}>
              <Button type="submit" isLoading={isAuthenticating}>Entrar</Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container} style={{ justifyContent: "flex-start", paddingTop: "40px" }}>
      <div className={styles.card} style={{ maxWidth: "1000px" }}>
        <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "16px" }}>
          <div>
            <h1 className={styles.title} style={{ marginBottom: 4, fontSize: "1.25rem" }}>Painel de Parceiros</h1>
            <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.5)" }}>Gerenciamento e Sincronização</p>
          </div>
          <button 
            onClick={handleLogout}
            style={{ 
              background: "rgba(255,255,255,0.05)", 
              border: "1px solid rgba(255,255,255,0.1)", 
              color: "#fff", 
              padding: "8px 16px", 
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "0.875rem"
            }}
          >
            Sair
          </button>
        </div>

        <div style={{ width: "100%", marginBottom: "24px" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "16px", color: "var(--color-accent)" }}>
            1. Sincronizar Base (CSV)
          </h2>
          <CsvUpload onProcess={handleSyncMembers} isProcessing={processingCsv} />
          {feedbackMessage && (
            <div style={{ 
              marginTop: "16px", 
              padding: "12px", 
              borderRadius: "8px", 
              background: feedbackMessage.includes("Erro") ? "rgba(255, 77, 77, 0.1)" : "rgba(46, 213, 115, 0.1)",
              border: `1px solid ${feedbackMessage.includes("Erro") ? "rgba(255, 77, 77, 0.3)" : "rgba(46, 213, 115, 0.3)"}`,
              color: feedbackMessage.includes("Erro") ? "#ff4d4d" : "#2ed573",
              fontSize: "0.9rem",
              textAlign: "center"
            }}>
              {feedbackMessage}
            </div>
          )}
        </div>

        <div style={{ width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--color-accent)" }}>
              2. Membros Registrados ({members.length})
            </h2>
            <button 
              onClick={fetchMembers}
              disabled={loadingMembers}
              style={{ background: "none", border: "none", color: "var(--color-primary)", cursor: "pointer", fontSize: "0.875rem" }}
            >
              {loadingMembers ? "Atualizando..." : "Recarregar Tabela"}
            </button>
          </div>
          
          <MembersTable members={members} />
        </div>
      </div>
    </div>
  );
}