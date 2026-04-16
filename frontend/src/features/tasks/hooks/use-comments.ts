import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { commentApis } from "../apis/comment.apis";
import { toast } from "sonner";

export const useComments = (taskId: string) => {
  const queryClient = useQueryClient();

  const commentsQuery = useQuery({
    queryKey: ["comments", taskId],
    queryFn: () => commentApis.getComments(taskId),
    enabled: !!taskId,
  });

  const createCommentMutation = useMutation({
    mutationFn: (content: string) => commentApis.createComment(taskId, content),
    onMutate: async (newContent) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["comments", taskId] });

      // Snapshot the previous value
      const previousComments = queryClient.getQueryData(["comments", taskId]);

      // Optimistically update to the new value
      // Note: We don't have the full comment object (ID, user info, etc.) 
      // but we can mock it for the UI if needed. 
      // For now, let's just wait for the response or do a simpler update.

      return { previousComments };
    },
    onError: (err, newContent, context) => {
      queryClient.setQueryData(["comments", taskId], context?.previousComments);
      toast.error("Không thể thêm bình luận");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
      // toast.success("Đã thêm bình luận");
    },
  });

  return {
    comments: commentsQuery.data || [],
    isLoading: commentsQuery.isLoading,
    isCreating: createCommentMutation.isPending,
    createComment: createCommentMutation.mutateAsync,
  };
};
