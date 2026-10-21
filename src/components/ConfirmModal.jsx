import { useState, useEffect } from 'react'

export default function ConfirmModal({ 
  isOpen, title, message, onConfirm, onCancel, danger, hideCancel,
  showInput, inputPlaceholder 
}) {
  const [inputValue, setInputValue] = useState('')

  // Clear the input every time the modal opens
  useEffect(() => {
    if (isOpen) setInputValue('')
  }, [isOpen])

  if (!isOpen) return null;

  return (
    <div className="overlay" onClick={onCancel || onConfirm}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>
        <p className="muted" style={{ marginBottom: '1.5rem', lineHeight: 1.5 }}>
          {message}
        </p>
        
        {showInput && (
          <input
            type="text"
            placeholder={inputPlaceholder || "Enter reason..."}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', marginBottom: '1.5rem' }}
          />
        )}

        <div className="row" style={{ justifyContent: 'flex-end', gap: '0.8rem' }}>
          {!hideCancel && (
            <button className="ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button 
            className={danger ? "danger-solid" : ""} 
            onClick={() => { onConfirm(showInput ? inputValue : null); onCancel(); }}
          >
            {hideCancel ? 'Okay' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}