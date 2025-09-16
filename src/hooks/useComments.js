import { useState, useCallback, useMemo} from 'react';

export default function useComments(initialComments = []) {
  const [comments, setCommentsState] = useState(initialComments);

  const setComments = useCallback((newComments) => {
    setCommentsState(newComments);
  }, []);

  const addComment = useCallback((newComment) => {
    setCommentsState(prev => [...prev, newComment]);
  }, []);

  const commentTree = useMemo(() => {
    
    return comments.reduce((tree, comment) => {
      if (!comment.parent_id) {
        tree.push({
          ...comment,
          children: comments.filter(reply => reply.parent_id === comment.id)
        });
      }
      return tree;
    }, []);
  }, [comments]);

  return { 
    comments, 
    setComments, 
    addComment, 
    commentTree 
  };
}