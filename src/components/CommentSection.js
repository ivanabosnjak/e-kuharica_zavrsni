import React from "react";
import CommentCard from "./CommentCard";
import CommentForm from "./CommentForm";

export default function CommentSection({ comments, commentTree, postId, addComment }) {
  return (
    <div>
              {commentTree.length > 0 ? (
                commentTree.map((comment) => (
                  <CommentCard
                    key={comment.id} // UUID kao ključ
                    commentId={comment.id}
                    author={comment.author}
                    date={
                      comment.date
                        ? new window.Date(comment.date).toLocaleDateString(
                            "hr-HR",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )
                        : ""
                    }
                    content={comment.content}
                    isReply={!!comment.parent_id}
                    replyTo={
                      comment.parent_id
                        ? comments.find((c) => c.id === comment.parent_id)
                            ?.author
                        : null
                    }
                    parentId={comment.parent_id || null}
                    postId={postId}
                    children={comment.children}
                    onAddComment={addComment}
                  />
                ))
              ) : (
                <p>Još nema komentara. Budite prvi!</p>
              )}
              
              <CommentForm postId={postId} onAddComment={addComment}/>
         </div>
    );
}