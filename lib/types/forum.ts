import { Rola } from "@prisma/client";

export interface ForumComment {
    id: string;
    text: string;
    createdAt: string;
    authorAvatar: string | null;
    parentId: string | null;
    authorId: string;
    authorName: string;
    authorRole: Rola;
    replies: ForumComment[];
}

export interface ForumContext {
    testId: string;
    testName: string;
    totalComments: number;
    canPostTopLevel: boolean;
    comments: ForumComment[];
}

export type CommentActionResult = { success: boolean; error?: string };