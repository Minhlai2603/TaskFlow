"use client";

import React, { useState, useRef, useEffect } from "react";
import { useComments } from "../hooks/use-comments";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";
import { MessageSquare, Send, User, AtSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useWorkspaceMembers } from "@/features/workspace/hooks/use-workspaces";
import { useAuthStore } from "@/features/auth/stores/auth.store";

interface TaskCommentsProps {
  taskId: string;
  workspaceId: string;
}

export const TaskComments = ({ taskId, workspaceId }: TaskCommentsProps) => {
  const { user: currentUser } = useAuthStore();
  const { comments, isLoading, isCreating, createComment } = useComments(taskId);
  const { data: membersData } = useWorkspaceMembers(workspaceId);
  const members = membersData?.data || [];

  const [newComment, setNewComment] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Filter members based on mention search and exclude current user
  const filteredMembers = members.filter(m => 
    m.userId !== currentUser?.id && // Exclude self
    (m.user.name.toLowerCase().includes(mentionSearch.toLowerCase()) ||
     m.user.email.toLowerCase().includes(mentionSearch.toLowerCase()))
  ).slice(0, 5); // Limit to top 5

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newComment.trim() || isCreating) return;

    try {
      await createComment(newComment.trim());
      setNewComment("");
      setShowSuggestions(false);
    } catch (error) {
      // Error handled by mutation toast
    }
  };

  const insertMention = (memberName: string) => {
    if (!textareaRef.current) return;

    const cursorPosition = textareaRef.current.selectionStart;
    const textBeforeCursor = newComment.substring(0, cursorPosition);
    const lastAtPos = textBeforeCursor.lastIndexOf("@");
    
    if (lastAtPos !== -1) {
      const textAfterCursor = newComment.substring(cursorPosition);
      // Remove trailing space if user clicked it
      const cleanedName = memberName.replace(/\s+/g, "_");
      const updatedValue = 
        newComment.substring(0, lastAtPos) + 
        "@" + cleanedName + " " + 
        textAfterCursor;
      
      setNewComment(updatedValue);
      setShowSuggestions(false);
      
      // Focus back and move cursor
      setTimeout(() => {
        if (textareaRef.current) {
          const newPos = lastAtPos + cleanedName.length + 2;
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(newPos, newPos);
        }
      }, 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSuggestions && filteredMembers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredMembers.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredMembers.length) % filteredMembers.length );
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        insertMention(filteredMembers[selectedIndex].user.name);
        return;
      }
      if (e.key === "Escape") {
        setShowSuggestions(false);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNewComment(value);

    const selectionStart = e.target.selectionStart;
    const textBeforeCursor = value.substring(0, selectionStart);
    const lastAtPos = textBeforeCursor.lastIndexOf("@");

    if (lastAtPos !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtPos + 1);
      // If there's a space or newline between @ and cursor, it's not an active mention
      if (!textAfterAt.includes(" ") && !textAfterAt.includes("\n")) {
        setMentionSearch(textAfterAt);
        setShowSuggestions(true);
        setSelectedIndex(0);
        return;
      }
    }
    setShowSuggestions(false);
  };

  // Auto-scroll to bottom of comments when new ones arrive
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [comments.length]);

  const renderContent = (content: string) => {
    const parts = content.split(/(@\S+)/g);
    return parts.map((part, i) => {
      if (part.startsWith("@")) {
        return (
          <span key={i} className="text-indigo-600 font-semibold bg-indigo-50 px-1 rounded hover:bg-indigo-100 transition-colors cursor-default">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4 py-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50/30 rounded-xl">
      <div className="flex items-center gap-2 mb-4 px-2 pt-2">
        <div className="p-1.5 bg-indigo-100 rounded-lg">
          <MessageSquare className="w-4 h-4 text-indigo-600" />
        </div>
        <h3 className="text-sm font-bold text-slate-800">Thảo luận ({comments.length})</h3>
      </div>

      {/* Comment List */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto space-y-5 mb-6 px-2 min-h-[200px] max-h-[400px] custom-scrollbar"
      >
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center space-y-3 opacity-40">
            <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center border-4 border-white shadow-sm">
              <MessageSquare className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-sm text-slate-500 font-medium italic">Chưa có thảo luận nào. Hãy là người đầu tiên!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="group flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-400">
              <Avatar className="h-9 w-9 border-2 border-white shadow-sm ring-1 ring-slate-200 transition-transform group-hover:scale-105">
                <AvatarImage src={comment.user.avatarUrl || ""} alt={comment.user.name} />
                <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-[11px] font-bold">
                  {comment.user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-700">{comment.user.name}</span>
                  <span className="text-[10px] text-slate-400 font-medium bg-white px-2 py-0.5 rounded-full border border-slate-100">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: vi })}
                  </span>
                </div>
                <div className="text-[13px] text-slate-600 leading-relaxed bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm group-hover:shadow-md group-hover:border-indigo-100 transition-all">
                  {renderContent(comment.content)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Form with Mentions */}
      <div className="pt-4 border-t sticky bottom-0 bg-white/80 backdrop-blur-md px-2 pb-2 rounded-b-xl">
        <form onSubmit={handleSubmit} className="relative">
          {/* Suggestion Dropdown */}
          {showSuggestions && filteredMembers.length > 0 && (
            <div className="absolute bottom-full left-0 mb-2 w-full max-w-[260px] bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-20 animate-in fade-in zoom-in-95 duration-200">
              <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-100 flex items-center gap-2">
                <AtSign className="w-3 h-3 text-indigo-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nhắc tên thành viên</span>
              </div>
              <div className="max-h-[180px] overflow-y-auto">
                {filteredMembers.map((member, idx) => (
                  <div
                    key={member.userId}
                    onClick={() => insertMention(member.user.name)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors border-b border-slate-50 last:border-0",
                      selectedIndex === idx ? "bg-indigo-50 border-l-4 border-l-indigo-500" : "hover:bg-slate-50"
                    )}
                  >
                    <Avatar className="h-7 w-7 border border-white shadow-sm font-bold">
                      <AvatarImage src={member.user.avatarUrl || ""} />
                      <AvatarFallback className="bg-slate-200 text-slate-500 text-[10px]">
                        {member.user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-slate-700 truncate">{member.user.name}</span>
                      <span className="text-[10px] text-slate-400 truncate">{member.user.email}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Textarea
            ref={textareaRef}
            value={newComment}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="Viết phản hồi... Nhập @ để nhắc tên đồng nghiệp"
            className="min-h-[100px] pb-12 pr-12 focus-visible:ring-indigo-400 border-slate-200 rounded-2xl bg-slate-50/50 focus:bg-white transition-all resize-none shadow-inner"
          />
          <div className="absolute right-3 bottom-3">
            <Button 
              type="submit" 
              size="sm" 
              disabled={isCreating || !newComment.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-9 w-9 p-0 shadow-lg shadow-indigo-200 transition-all hover:scale-110 active:scale-95"
            >
              {isCreating ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <Send className="h-4.5 w-4.5" />
              )}
            </Button>
          </div>
        </form>
        <div className="flex justify-between items-center mt-2 px-1">
          <p className="text-[10px] text-slate-400 italic">
            <strong>Enter</strong> để gửi bản thảo
          </p>
          <div className="flex gap-2">
             <div className="flex items-center gap-1 opacity-40 hover:opacity-100 transition-opacity">
                <kbd className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-100 text-[9px] font-sans font-bold shadow-sm">@</kbd>
                <span className="text-[9px] font-bold text-slate-500">Mentions</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
