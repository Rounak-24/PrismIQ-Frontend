import React, { useState } from 'react';
import useFileUpload from '../../hooks/useFileUpload';
import useWorkspaceStore from '../../store/workspaceStore';
import useAuthStore from '../../store/authStore';
import PageHeader from '../../components/shared/PageHeader';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import uploadApi from '../../api/upload.api';
import FileUploadZone from '../../components/upload/FileUploadZone';
import UploadedFilesList from '../../components/upload/UploadedFilesList';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import FileChatDrawer from '../../components/upload/FileChatDrawer';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export const DataUploadPage = () => {
  const { uploadFile, isUploading, uploadProgress, fetchUploadedFiles, deleteFile, isDeleting } = useFileUpload();
  const { activeWorkspace } = useWorkspaceStore();
  const { data: files = [], isLoading, refetch, isRefetching } = fetchUploadedFiles();
  const user = useAuthStore((state) => state.user);
  const role = user?.role || 'Viewer';
  const isWritable = role === 'Admin';

  const queryClient = useQueryClient();

  const startFileChatMutation = useMutation({
    mutationFn: ({ fileId, workspaceId, title }) => uploadApi.startFileChat(fileId, workspaceId, title),
    onSuccess: (response, variables) => {
      console.log('[startFileChat] Response:', response);
      let newConvId = null;
      if (typeof response === 'string') {
        newConvId = response;
      } else if (response) {
        newConvId = response.conversationId ||
                    response.id ||
                    response.data?.conversationId ||
                    response.data?.id ||
                    response.session?.id ||
                    response.session?.conversationId ||
                    response.data?.data?.id ||
                    response.data?.data?.conversationId;
      }

      console.log('[startFileChat] Extracted conversation ID:', newConvId);

      // Invalidate files list query to fetch updated list containing conversationId
      queryClient.invalidateQueries({ queryKey: ['uploaded-files'] });
      toast.success('Conversation started successfully!');

      if (newConvId && convTargetFile) {
        const updatedFile = { ...convTargetFile, conversationId: newConvId };
        setSelectedFileForChat(updatedFile);
        setIsFileChatOpen(true);
      } else {
        toast.error('Could not retrieve conversation ID from server.');
      }
      setIsCreateConvConfirmOpen(false);
      setConvTargetFile(null);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to start file conversation.');
    }
  });

  const [selectedFileForChat, setSelectedFileForChat] = useState(null);
  const [isFileChatOpen, setIsFileChatOpen] = useState(false);
  
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteTargetFile, setDeleteTargetFile] = useState(null);

  const [isCreateConvConfirmOpen, setIsCreateConvConfirmOpen] = useState(false);
  const [convTargetFile, setConvTargetFile] = useState(null);

  const workspaceId = activeWorkspace?.id || 'w1';

  const handleUpload = (file) => {
    uploadFile({ file, workspaceId });
  };

  const handleStartQueryingFile = (file) => {
    if (file.conversationId) {
      setSelectedFileForChat(file);
      setIsFileChatOpen(true);
    } else {
      setConvTargetFile(file);
      setIsCreateConvConfirmOpen(true);
    }
  };

  const handleCreateConvConfirm = () => {
    if (!convTargetFile) return;
    const title = `${convTargetFile.filename || convTargetFile.name}-conversation`;
    startFileChatMutation.mutate({
      fileId: convTargetFile.id,
      workspaceId,
      title
    });
  };

  const handleDeleteClick = (fileId) => {
    const fileObj = files.find((f) => f.id === fileId);
    if (fileObj) {
      setDeleteTargetFile(fileObj);
      setIsDeleteConfirmOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteTargetFile) {
      deleteFile(deleteTargetFile.id);
      setIsDeleteConfirmOpen(false);
      setDeleteTargetFile(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full relative">
      {/* Top Header */}
      <PageHeader
        title="Upload Datasets"
        subtitle="Load CSV or Excel spreadsheet records for interactive AI querying"
        action={
          <Button
            variant="outline"
            size="sm"
            className="text-xs gap-1.5"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${(isLoading || isRefetching) ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        }
      />

      {/* Read-only warning for Analysts */}
      {!isWritable && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 select-none animate-in fade-in slide-in-from-top-1 duration-200">
          <ShieldAlert className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
          <div className="flex flex-col gap-0.5 text-left">
            <span className="text-xs font-black text-amber-800 uppercase tracking-wider">
              Read-Only Access
            </span>
            <p className="text-[11px] font-semibold text-amber-700 leading-relaxed mt-0.5">
              Analysts have view and query access to datasets. Contact your administrator if you need to upload new spreadsheet datasets.
            </p>
          </div>
        </div>
      )}

      {/* Upload zone */}
      {isWritable && (
        <FileUploadZone
          onUpload={handleUpload}
          isUploading={isUploading}
          progress={uploadProgress}
        />
      )}

      {/* Uploaded Files grid */}
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <UploadedFilesList
          files={files}
          onDeleteFile={isWritable ? handleDeleteClick : undefined}
          onStartQuerying={handleStartQueryingFile}
        />
      )}

      {/* Slide-over chat panel drawer overlay */}
      {selectedFileForChat && (
        <FileChatDrawer
          file={selectedFileForChat}
          isOpen={isFileChatOpen}
          onClose={() => {
            setIsFileChatOpen(false);
            setSelectedFileForChat(null);
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setDeleteTargetFile(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Dataset?"
        description={`Are you sure you want to permanently delete "${deleteTargetFile?.filename || deleteTargetFile?.name || 'this dataset'}"? This action cannot be undone and will remove all associated reports and data insights.`}
        confirmText="Delete"
        confirmVariant="destructive"
        isSubmitting={isDeleting}
      />

      {/* Create Conversation Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isCreateConvConfirmOpen}
        onClose={() => {
          setIsCreateConvConfirmOpen(false);
          setConvTargetFile(null);
        }}
        onConfirm={handleCreateConvConfirm}
        title="Start Querying Dataset?"
        description={`Would you like to initialize a new AI querying session for "${convTargetFile?.filename || convTargetFile?.name || 'this dataset'}"? This will allow you to ask questions, analyze columns, and extract insights.`}
        confirmText="Start Chat"
        confirmVariant="primary"
        isSubmitting={startFileChatMutation.isPending}
      />
    </div>
  );
};

export default DataUploadPage;
