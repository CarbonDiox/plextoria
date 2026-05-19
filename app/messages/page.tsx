import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ConversationList } from "@/components/ConversationList";
import { MessageThread } from "@/components/MessageThread";

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/api/auth/signin");

  const { c: activeConversationId } = await searchParams;
  const userId = session.user.id;

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { participantAId: userId },
        { participantBId: userId },
      ],
    },
    orderBy: { updatedAt: "desc" },
    include: {
      participantA: {
        select: {
          id: true,
          username: true,
          avatarData: true,
          lastSeenAt: true,
          badges: { include: { badge: true } },
        },
      },
      participantB: {
        select: {
          id: true,
          username: true,
          avatarData: true,
          lastSeenAt: true,
          badges: { include: { badge: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  // Build serialized conversation list with unread counts
  const serializedConversations = await Promise.all(
    conversations.map(async (c) => {
      const unread = await prisma.message.count({
        where: {
          conversationId: c.id,
          isRead: false,
          senderId: { not: userId },
        },
      });
      const other = c.participantAId === userId ? c.participantB : c.participantA;
      return {
        id: c.id,
        updatedAt: c.updatedAt.toISOString(),
        other: {
          ...other,
          lastSeenAt: other.lastSeenAt?.toISOString() ?? null,
        },
        messages: c.messages.map(m => ({ body: m.body, senderId: m.senderId })),
        unread,
      };
    })
  );

  // Fetch active conversation data
  let activeConversation: {
    id: string;
    other: { id: string; username: string; avatarData: unknown };
    initialMessages: {
      id: string;
      body: string;
      createdAt: string;
      sender: { id: string; username: string; avatarData: unknown };
    }[];
  } | null = null;

  if (activeConversationId) {
    const conv = await prisma.conversation.findUnique({
      where: { id: activeConversationId },
      include: {
        participantA: {
          select: { id: true, username: true, avatarData: true },
        },
        participantB: {
          select: { id: true, username: true, avatarData: true },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: { select: { id: true, username: true, avatarData: true } },
          },
        },
      },
    });

    if (
      conv &&
      (conv.participantAId === userId || conv.participantBId === userId)
    ) {
      const other = conv.participantAId === userId ? conv.participantB : conv.participantA;

      // Mark messages as read
      await prisma.message.updateMany({
        where: {
          conversationId: activeConversationId,
          isRead: false,
          senderId: { not: userId },
        },
        data: { isRead: true },
      });

      activeConversation = {
        id: conv.id,
        other,
        initialMessages: conv.messages.map(m => ({
          id: m.id,
          body: m.body,
          createdAt: m.createdAt.toISOString(),
          sender: m.sender,
        })),
      };
    }
  }

  const allUsers = await prisma.user.findMany({
    orderBy: { username: "asc" },
    select: { id: true, username: true },
  });

  return (
    <div className="flex flex-1 overflow-hidden max-w-5xl mx-auto w-full">
      {/* Conversation list — hidden on mobile when a conversation is open */}
      <div
        className={`w-72 flex-shrink-0 border-r border-[#2d2b3e] flex flex-col bg-[#16151f] ${
          activeConversationId ? "hidden md:flex" : "flex"
        }`}
      >
        <ConversationList
          conversations={serializedConversations}
          activeId={activeConversationId ?? null}
          currentUserId={userId}
          allUsers={allUsers}
        />
      </div>

      {/* Thread panel */}
      <div
        className={`flex-1 flex flex-col bg-[#0d0d12] overflow-hidden ${
          !activeConversationId ? "hidden md:flex" : "flex"
        }`}
      >
        {activeConversation ? (
          <>
            {/* Thread header */}
            <div className="px-4 py-3 border-b border-[#2d2b3e] flex items-center gap-3 flex-shrink-0 bg-[#16151f]">
              {/* Back button on mobile */}
              <a
                href="/messages"
                className="md:hidden text-[#9490b0] text-[11px] hover:text-[#e8e6f0] transition-colors flex-shrink-0"
              >
                ←
              </a>
              <div className="text-[13px] font-medium text-[#e8e6f0]">
                {activeConversation.other.username}
              </div>
            </div>
            <MessageThread
              conversationId={activeConversation.id}
              currentUserId={userId}
              other={activeConversation.other}
              initialMessages={activeConversation.initialMessages}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-[32px] mb-3">✉️</div>
              <div className="text-[14px] font-medium text-[#e8e6f0] mb-2">
                Your messages
              </div>
              <div className="text-[12px] text-[#9490b0]">
                Select a conversation or start a new one.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
