import React, { useEffect, useRef } from 'react';

const Modal = ({ open, onClose, title, children, footer, size = 'md' }) => {
    const overlayRef = useRef();

    useEffect(() => {
        if (open) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    if (!open) return null;

    const sizeMap = { sm: '420px', md: '560px', lg: '720px', xl: '900px' };

    return (
        <div className="modal-overlay" ref={overlayRef} onClick={(e) => e.target === overlayRef.current && onClose()}>
            <div className="modal" style={{ maxWidth: sizeMap[size] }}>
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ padding: '0.35rem' }}>✕</button>
                </div>
                <div className="modal-body">{children}</div>
                {footer && <div className="modal-footer">{footer}</div>}
            </div>
        </div>
    );
};

export default Modal;
