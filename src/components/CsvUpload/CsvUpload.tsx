import { useState, useRef } from "react";
import Papa from "papaparse";
import { CsvRow } from "@/types";
import styles from "./CsvUpload.module.css";
import Button from "@/components/Button/Button";

interface CsvUploadProps {
  onProcess: (emails: string[]) => Promise<void>;
  isProcessing: boolean;
}

export default function CsvUpload({ onProcess, isProcessing }: CsvUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedCount, setParsedCount] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateAndParse = (file: File) => {
    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      setError("Por favor, envie apenas arquivos CSV.");
      return;
    }

    setError(null);
    setFile(file);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as CsvRow[];
        const hasEmail = rows.length > 0 && Object.keys(rows[0]).some(k => k.toLowerCase().includes("email"));
        
        if (!hasEmail) {
          setError("O arquivo CSV deve conter uma coluna 'email'.");
          setFile(null);
        } else {
          setParsedCount(rows.length);
        }
      },
      error: () => {
        setError("Erro ao ler o arquivo CSV.");
        setFile(null);
      }
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndParse(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndParse(e.target.files[0]);
    }
  };

  const handleProcessClick = () => {
    if (!file) return;
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as any[];
        const emailKey = Object.keys(rows[0] || {}).find(k => k.toLowerCase().includes("email")) || "email";
        
        const emails = rows
          .map(row => row[emailKey])
          .filter(email => email && typeof email === "string" && email.includes("@"));

        await onProcess(emails);
        setFile(null);
        setParsedCount(0);
      }
    });
  };

  return (
    <div className={styles.container}>
      <div 
        className={`${styles.dropzone} ${dragActive ? styles.dragActive : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input 
          ref={inputRef}
          type="file" 
          accept=".csv"
          onChange={handleChange}
          style={{ display: "none" }} 
        />
        
        <svg className={styles.icon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        
        <p className={styles.text}>
          {file ? "Arquivo selecionado" : "Arraste seu CSV aqui ou clique para selecionar"}
        </p>
        <p className={styles.subtext}>
          Lista de membros ativos do YouTube/Apoia.se
        </p>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {file && !error && (
        <div className={styles.fileInfo}>
          <span className={styles.fileName}>{file.name}</span>
          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem" }}>
            ({parsedCount} registros encontrados)
          </span>
          <button 
            className={styles.removeBtn}
            onClick={(e) => { e.stopPropagation(); setFile(null); setParsedCount(0); }}
          >
            Remover
          </button>
        </div>
      )}

      {file && parsedCount > 0 && (
        <div className={styles.actions}>
          <Button onClick={handleProcessClick} isLoading={isProcessing}>
            Sincronizar Base de Membros
          </Button>
        </div>
      )}
    </div>
  );
}