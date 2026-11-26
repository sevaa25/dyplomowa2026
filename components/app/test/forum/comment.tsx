"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, Pencil, Reply, Send, Trash2, X } from "lucide-react";
import { ForumComment } from "@/lib/types/forum";
import { createComment, deleteComment, editComment } from "@/actions/comment";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import Image from "next/image";

type ItemMode = "view" | "edit" | "reply" | "delete";

interface CommentItemProps {
    comment: ForumComment;
    testId: string;
    viewerId?: string;
    isAdmin: boolean;
    canReply: boolean;
    depth?: number;
}

export default function CommentItem({comment, testId, viewerId, isAdmin, canReply, depth = 0}: CommentItemProps) {
    const [mode, setMode] = useState<ItemMode>("view");
    const [draft, setDraft] = useState("");
    const [isPending, startTransition] = useTransition();
    const isAuthor = viewerId === comment.authorId;
    const canDelete = isAuthor || isAdmin;
    const formattedDate = new Intl.DateTimeFormat("pl-PL", {dateStyle: "medium", timeStyle: "short"}).format(new Date(comment.createdAt));
    const profileHref = `/profile/${encodeURIComponent(comment.authorName)}`;
    const runAction = (action: () => Promise<{ success: boolean; error?: string }>, successMsg: string) => {
        startTransition(async () => {
            const result = await action();
            if (!result.success) {
                toast.add({ type: "error", description: result.error });
                return;
            }

            setMode("view");
            setDraft("");
    
            toast.add({ type: "success", description: successMsg });
        });
    };
    const handleReplyToggle = () => {
        setDraft("");
        setMode(mode === "reply" ? "view" : "reply");
    }
    const handleEditToggle = () => {
        setDraft(comment.text);
        setMode(mode === "edit" ? "view" : "edit");
    }
    const handleDeleteComment = () => runAction(() => deleteComment(comment.id), "Usunięto komentarz.");
    const handleEditComment = () => runAction(() => editComment({ commentId: comment.id, text: draft }),"Zaktualizowano komentarz.");
    const handleAddComment = () => runAction(() => createComment({ testId, text: draft, parentId: comment.id }),"Dodano odpowiedź.");

    return (
    <div className={cn(depth > 0 && depth <= 4 && "ml-4 border-l-2 border-border pl-4 sm:ml-6")}>
        <div className="rounded-lg border border-border bg-muted/20 p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Link href={profileHref} className="shrink-0">
                        {comment.authorAvatar ? (
                        <Image src={comment.authorAvatar} alt={comment.authorName} width={80} height={80} unoptimized className="h-7 w-7 rounded-full border border-border object-cover"/>
                        ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-950 text-xs font-bold uppercase text-white">
                            {comment.authorName.charAt(0)}
                        </div>
                        )}
                    </Link>

                    <Link href={profileHref} className="font-semibold text-foreground transition-colors hover:text-primary hover:underline">
                        {comment.authorName}
                    </Link>

                    {comment.authorRole === "ADMIN" && (
                        <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                        ADMIN
                        </span>
                    )}
                    <span className="text-muted-foreground">{formattedDate}</span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {canReply && (
                        <button type="button" disabled={isPending} onClick={() => handleReplyToggle()} title="Odpowiedz"
                            className="cursor-pointer p-1 text-muted-foreground transition-transform duration-100 hover:text-foreground active:scale-110 disabled:opacity-50">
                            <Reply className="h-3.5 w-3.5" />
                        </button>
                    )}

                    {isAuthor && (
                        <button type="button" disabled={isPending} onClick={() => handleEditToggle()} title="Edytuj"
                            className="cursor-pointer p-1 text-muted-foreground transition-transform duration-100 hover:text-foreground active:scale-110 disabled:opacity-50">
                            <Pencil className="h-3.5 w-3.5" />
                        </button>
                    )}

                    {canDelete && mode !== "delete" && (
                        <button type="button" disabled={isPending} onClick={() => setMode("delete")} title="Usuń"
                            className="cursor-pointer p-1 text-muted-foreground transition-transform duration-100 hover:text-destructive active:scale-110 disabled:opacity-50">
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    )}

                    {canDelete && mode === "delete" && (
                        <div className="flex items-center gap-1 rounded border border-destructive/40 bg-destructive/10 px-1.5 py-0.5">
                            <span className="text-[11px] font-medium text-destructive">Usuń?</span>
                            <button type="button" disabled={isPending} onClick={() => handleDeleteComment()}
                                className="cursor-pointer rounded p-0.5 text-destructive transition-transform duration-100 active:scale-110">
                                <Check className="h-3.5 w-3.5" />
                            </button>

                            <button type="button" disabled={isPending} onClick={() => setMode("view")}
                                className="cursor-pointer rounded p-0.5 text-muted-foreground transition-transform duration-100 hover:text-foreground active:scale-110">
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {mode === "edit" ? (
                <div className="space-y-2">
                    <Textarea rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} disabled={isPending} className="bg-background text-sm"/>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setMode("view")}>Anuluj</Button>
                        <Button type="button" size="sm" disabled={isPending || !draft.trim()} onClick={() => handleEditComment()}>Zapisz</Button>
                    </div>
                </div>
            ) : (
                <p className="whitespace-pre-wrap text-sm text-foreground leading-relaxed">{comment.text}</p>
            )}

            {mode === "reply" && (
                <div className="border-t border-border/60 pt-2.5 space-y-2">
                    <Textarea rows={2} placeholder={`Odpowiedz użytkownikowi ${comment.authorName}...`} value={draft}
                        onChange={(e) => setDraft(e.target.value)} disabled={isPending} className="bg-background text-sm"/>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setMode("view")}>Anuluj</Button>
                        <Button type="button" size="sm" disabled={isPending || !draft.trim()} 
                            className="bg-[#229ED9] text-white hover:bg-[#1e8ec4]" onClick={() => handleAddComment()}>
                            <Send className="mr-1.5 h-3.5 w-3.5" />
                            Odpowiedz
                        </Button>
                    </div>
                </div>
            )}
        </div>

            {comment.replies.length > 0 && (
                <div className="mt-2.5 space-y-2.5">
                    {comment.replies.map((reply) => (
                    <CommentItem key={reply.id} comment={reply} testId={testId} viewerId={viewerId} isAdmin={isAdmin}
                        canReply={canReply} depth={depth + 1}/>
                    ))}
                </div>
            )}
    </div>
  );
}