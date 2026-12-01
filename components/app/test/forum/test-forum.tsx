"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Send } from "lucide-react";
import { ForumContext } from "@/lib/types/forum";
import { createComment } from "@/actions/comment";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import CommentItem from "./comment";

interface TestForumProps {
  forum: ForumContext;
  viewerId?: string;
  isAdmin: boolean;
}

export default function TestForum({ forum, viewerId, isAdmin }: TestForumProps) {
    const { testId, testName, totalComments, canPostTopLevel, comments } = forum;
    const [newComment, setNewComment] = useState("");
    const [isPending, startTransition] = useTransition();
    const canReply = canPostTopLevel || isAdmin;
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        startTransition(async () => {
            const result = await createComment({ testId, text: newComment });

            if (!result.success) {
                toast.add({ type: "error", description: result.error });
                return;
            }

            setNewComment("");
            toast.add({ type: "success", description: "Dodano komentarz." });
        });
    };

    return (
        <div className="mx-auto w-full max-w-4xl rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8 space-y-6">
            <div className="text-center">
                <h1 className="text-xl font-bold uppercase tracking-wider text-foreground">FORUM TESTU</h1>
                <p className="mt-1 text-sm text-muted-foreground">{testName}</p>
            </div>

            <div className="border-t border-border pt-6 space-y-3">
                <div className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    <h2 className="text-base font-semibold text-foreground">{totalComments} komentarzy:</h2>
                </div>

                {canPostTopLevel ? (
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <Textarea rows={3} placeholder="Zostaw opinię o teście..." value={newComment} onChange={(e) => setNewComment(e.target.value)}
                            disabled={isPending} className="bg-background text-sm"/>
                        <div className="flex justify-end">
                            <Button type="submit" size="sm" disabled={isPending || !newComment.trim()}
                                className="bg-[#229ED9] text-white transition-all hover:bg-[#1e8ec4] active:scale-[0.98]">
                                    <Send className="mr-1.5 h-4 w-4" />
                                    Dodaj komentarz
                            </Button>
                        </div>
                    </form>
                ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-4 text-xs text-muted-foreground">
                    <span>{viewerId ? "Rozwiąż ten test, aby móc rozpoczynać nowe wątki na forum."
                        : "Zaloguj się i rozwiąż test, aby uczestniczyć w dyskusji."}
                    </span>

                    <Button variant="outline" size="sm">
                    <   Link href={`/tests/${testId}`}>Przejdź do testu</Link>
                    </Button>
                </div>
                )}
            </div>

            <div className="border-t border-border pt-6 space-y-3">
                {comments.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
                    Brak komentarzy. Rozpocznij dyskusję.
                </div>
                ) : (
                    comments.map((comment) => (
                        <CommentItem key={comment.id} comment={comment} testId={testId} viewerId={viewerId} isAdmin={isAdmin} canReply={canReply}/>
                    ))
                )}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-5">
                <Button variant="outline">
                <Link href="/tests" className="flex items-center">
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    Powrót do testów
                </Link>
                </Button>
            </div>
        </div>
  );
}