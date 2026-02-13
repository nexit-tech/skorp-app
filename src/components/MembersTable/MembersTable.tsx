import { Member } from "@/types";
import styles from "./MembersTable.module.css";

interface MembersTableProps {
  members: Member[];
}

export default function MembersTable({ members }: MembersTableProps) {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return styles.statusActive;
      case "pending":
        return styles.statusPending;
      default:
        return styles.statusExpired;
    }
  };

  const translateStatus = (status: string) => {
    const map: Record<string, string> = {
      active: "Ativo",
      pending: "Pendente",
      expired: "Expirado",
      cancelled: "Cancelado",
    };
    return map[status.toLowerCase()] || status;
  };

  if (members.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          Nenhum membro encontrado.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.tr}>
            <th className={styles.th}>Nome</th>
            <th className={styles.th}>Email</th>
            <th className={styles.th}>Canal</th>
            <th className={styles.th}>Status</th>
            <th className={styles.th}>Próx. Cobrança</th>
            <th className={styles.th}>Expiração</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id} className={styles.tr}>
              <td className={styles.td}>{member.full_name || "-"}</td>
              <td className={styles.td}>{member.email}</td>
              <td className={styles.td}>{member.youtube_channel_name || "-"}</td>
              <td className={styles.td}>
                <span className={`${styles.statusBadge} ${getStatusClass(member.status)}`}>
                  {translateStatus(member.status)}
                </span>
              </td>
              <td className={styles.td}>{formatDate(member.next_billing_date)}</td>
              <td className={styles.td}>{formatDate(member.expiration_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}