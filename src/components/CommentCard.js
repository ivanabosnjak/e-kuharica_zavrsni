import React, {useState} from 'react';
import styled from 'styled-components';
import MyButton from './MyButton';
import ReplyIcon from '@mui/icons-material/SubdirectoryArrowRight';
import CommentForm from './CommentForm';

export default function CommentCard({ author, date, content, isReply = false, commentId = null, postId, onAddComment, children = [] }) {

  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(false);

   console.log('CommentCard props:', {
    author,
    commentId,
    childrenLength: children ? children.length : 'children is undefined',
    children: children
  });

  const handleReplyClick = () => {
    setShowReplyForm(prev => !prev);
  };

  const handleReplyComplete = () => {
    setShowReplyForm(false);
  };

  const handleToggleReplies = () => {
    setShowReplies(prev => !prev);
  };

  const validChildren = Array.isArray(children) ? children : [];
  const hasReplies = validChildren.length > 0;

  return (
     <Wrapper $isReply={isReply}>
        <CommentWrapper>
          <CommentContainer>
          <CommentHeader>
            <AuthorInfo>
              <Author>{author}</Author>
              <Date>{date}</Date>
            </AuthorInfo>
            <MyButton  onClick={handleReplyClick}>  {showReplyForm ? 'Otkaži' : 'Odgovori'} </MyButton>
          </CommentHeader>
          <CommentText>{content}</CommentText>
            {showReplyForm && (
              <CommentForm 
                replyTo={author}
                parentId={commentId} 
                postId={postId}   
                onAddComment={onAddComment}
                onReplyComplete={handleReplyComplete}
              />
            )}
           </CommentContainer>
         
        {hasReplies && (
          <ToggleButton onClick={handleToggleReplies}>
            {showReplies 
              ? `Sakrij odgovore (${validChildren.length})` 
              : `Prikaži odgovore (${validChildren.length})`
            }
          </ToggleButton>
        )}
      </CommentWrapper>

      {hasReplies && (
        <ReplyWrapper $show={showReplies}>
          <ReplyIcon style={{ color: '#8B7541', fontSize: '30px', marginTop:'15px' }} />
          <RepliesContainer>
            {validChildren.map(child => (
              <CommentCard
                key={child.id}
                author={child.author}
                date={child.date
                  ? new window.Date(child.date).toLocaleDateString(
                      "hr-HR",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )
                  : ""
                }
                content={child.content}
                isReply={true}
                commentId={child.id}
                postId={postId}
                onAddComment={onAddComment}
                children={child.children || []} // Osiguraj da children postoji
              />
            ))}
          </RepliesContainer>
        </ReplyWrapper>
      )}
      </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 1rem;
  padding: 0;
  width: 100%;
`;

const CommentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  background-color: transparent;
  padding-top: 1rem;
  margin-bottom: 1rem;
  width: 100%;
`;

const CommentContainer = styled.div`
  display: flex;
  flex-direction: column;
  background-color: transparent;
  border: 1px solid #e0d5c0;
  border-radius: 6px;
  padding: 1rem;
  width: 100%;
`;

const AuthorInfo = styled.div`
  display: flex;
   
  flex-direction: column;
`;

const CommentHeader = styled.div`
  display: flex;
  margin-bottom: 0.5rem;
  justify-content: space-between;
`;

const Author = styled.span`
  font-weight: bold;
  font-size: 1.1rem;
  color: #5d4037;
`;

const Date = styled.span`
  font-size: 0.9rem;
  color: #8B7541;
`;

const CommentText = styled.p`
  margin: 0;
  color: #444;
  line-height: 1.4;
`;
const ReplyWrapper = styled.div`
  display: ${({ $show }) => ($show ? "flex" : "none")};
  flex-direction: row;
  gap: 1rem;
  width: 100%;
`;
const RepliesContainer = styled.div`
  display: flex;
  flex-direction: column; 
  gap: 0;
  width: 100%;
`;

const ToggleButton = styled.button`
  background: none;
  border: none;
  width: 200px;
  color: #8B7541;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: color 0.2s ease;

  &:hover {
    color: #333;
    background-color: #F1ECDF;
  }

  &:focus {
    outline: 2px solid #007bff;
    outline-offset: 2px;
  }
`;



