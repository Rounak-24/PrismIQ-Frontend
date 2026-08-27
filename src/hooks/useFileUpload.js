import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import uploadApi from '../api/upload.api';
import useWorkspaceStore from '../store/workspaceStore';

export const useFileUpload = () => {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);

  const useUploadedFilesQuery = () => {
    const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);
    const workspaceId = activeWorkspace?.id || '';
    const query = useQuery({
      queryKey: ['uploaded-files', workspaceId],
      queryFn: () => uploadApi.getUploadedFiles(workspaceId),
      enabled: !!workspaceId,
    });

    const data = query.data;
    let filesList = [];
    if (Array.isArray(data)) {
      filesList = data;
    } else if (data) {
      if (Array.isArray(data.files)) {
        filesList = data.files;
      } else if (Array.isArray(data.data)) {
        filesList = data.data;
      } else if (data.data && Array.isArray(data.data.files)) {
        filesList = data.data.files;
      }
    }

    return {
      ...query,
      data: filesList,
    };
  };

  const uploadFileMutation = useMutation({
    mutationFn: ({ file, workspaceId }) => {
      setProgress(0);
      return uploadApi.uploadFile(file, workspaceId, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setProgress(percentCompleted);
      });
    },
    onSuccess: (newFile) => {
      queryClient.invalidateQueries({ queryKey: ['uploaded-files'] });
      toast.success(`File has been uploaded successfully!`);
      setProgress(0);
    },
    onError: (err) => {
      setProgress(0);
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: (fileId) => uploadApi.deleteFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['uploaded-files'] });
      toast.success('File deleted successfully.');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete file.');
    },
  });

  return {
    uploadFile: uploadFileMutation.mutate,
    isUploading: uploadFileMutation.isPending,
    uploadProgress: progress,
    fetchUploadedFiles: useUploadedFilesQuery,
    deleteFile: deleteFileMutation.mutate,
    isDeleting: deleteFileMutation.isPending,
  };
};

export default useFileUpload;
