import { MathOperations, X } from "@phosphor-icons/react";
import { ButtonIcon } from "@/app/_components/button";
import styles from "./PanelHistory.module.css";

interface PanelHistoryProps {
  onClose: () => void;
}

export function PanelHistory({ onClose }: PanelHistoryProps) {
  return (
    <div className={styles.panelHistory}>
      <div className={styles.header}>
        <span className={styles.title}>History</span>
        <ButtonIcon
          icon={<X weight="regular" />}
          label="Close history"
          size="small"
          inverse
          onClick={onClose}
        />
      </div>
      <div className={styles.emptyState}>
        <MathOperations className={styles.emptyIcon} weight="regular" aria-hidden="true" />
        <div className={styles.emptyInfo}>
          <p className={styles.emptyTitle}>No calculations yet</p>
          <p className={styles.emptyCaption}>Go make your first calculation.</p>
        </div>
      </div>
    </div>
  );
}
