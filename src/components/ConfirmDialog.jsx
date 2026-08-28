import { useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import useModalKeyboard from '../hooks/useModalKeyboard';

export default function ConfirmDialog({ dialog, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useModalKeyboard(dialogRef, Boolean(dialog), onCancel);

  if (!dialog) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <div className="modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message" ref={dialogRef} tabIndex={-1}>
        <div className="confirm-icon" aria-hidden="true"><AlertTriangle size={22} /></div>
        <button className="icon-button confirm-close" onClick={onCancel} aria-label="Close confirmation"><X size={19} /></button>
        <h2 id="confirm-title">{dialog.title}</h2>
        <p id="confirm-message">{dialog.message}</p>
        <div className="action-row confirm-actions">
          <button className="button secondary" onClick={onCancel}>Cancel</button>
          <button className={`button ${dialog.tone === 'danger' ? 'danger-button' : 'primary'}`} onClick={onConfirm}>{dialog.confirmLabel || 'Confirm'}</button>
        </div>
      </div>
    </div>
  );
}
