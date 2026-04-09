import React from 'react';
import './Modal.css';

const Modal = ({ title, message, onConfirm, onCancel }) => {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title || 'Подтверждение'}</h3>
        <p>{message || 'Вы уверены?'}</p>
        <div className="modal-buttons">
          <button onClick={onConfirm} className="confirm-btn">
            Да, удалить
          </button>
          <button onClick={onCancel} className="cancel-btn">
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;