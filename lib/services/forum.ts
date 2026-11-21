import prisma from "@/lib/prisma";
import { ForumComment, ForumContext } from "../types/forum";

function buildCommentTree(flatList: ForumComment[]): ForumComment[] {
    const byId = new Map<string, ForumComment>();
    const roots: ForumComment[] = [];

    for (const comment of flatList) {
        byId.set(comment.id, comment);
    }

    for (const comment of flatList) {
        const parent = comment.parentId ? byId.get(comment.parentId) : undefined;

        if (parent) parent.replies.push(comment);
        else roots.push(comment);
    }

    return roots.reverse();
}

export async function getForumContext(testId: string, viewerId?: string): Promise<ForumContext | null> {
    const test = await prisma.test.findUnique({
        where: { TestId: testId },
        select: { TestId: true, Nazwa: true },
    });

    if (!test) return null;

    const rawComments = await prisma.komentarz.findMany({
        where: { Uczestnictwo: { TestId: testId } },
        orderBy: { createdAt: "asc" },
        include: {
            Uzytkownik: {
                select: { Imie: true, Email: true, Rola: true, Avatar: true },
            },
        },
    });

    const viewerAttempt = viewerId
    ? await prisma.uczestnictwo.findFirst({where: { TestId: testId, UzytkownikId: viewerId }, select: { UczestnictwoId: true }}) : null;

    const flatComments: ForumComment[] = rawComments.map((c) => ({
        id: c.KomentarzId,
        text: c.KomentarzWartoscTekstowa,
        createdAt: c.createdAt.toISOString(),
        authorAvatar: c.Uzytkownik.Avatar,
        parentId: c.KomentarzNadrzednyId,
        authorId: c.UzytkownikId,
        authorName: c.Uzytkownik.Imie ?? c.Uzytkownik.Email,
        authorRole: c.Uzytkownik.Rola,
        replies: [],
    }));

    return {
        testId: test.TestId,
        testName: test.Nazwa,
        totalComments: flatComments.length,
        canPostTopLevel: Boolean(viewerAttempt),
        comments: buildCommentTree(flatComments),
    };
}