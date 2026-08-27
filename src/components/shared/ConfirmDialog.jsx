import React from 'react';
import PropTypes from 'prop-types';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone. This will permanently delete the record.',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  confirmVariant = 'destructive',
  isSubmitting = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col gap-4">
        <p className="text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
        <div className="flex items-center justify-end gap-3 border-t border-slate-50 pt-4">
          {cancelText && (
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
              {cancelText}
            </Button>
          )}
          <Button
            variant={confirmVariant}
            onClick={onConfirm}
            isLoading={isSubmitting}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  confirmVariant: PropTypes.string,
  isSubmitting: PropTypes.bool,
};

export default ConfirmDialog;
