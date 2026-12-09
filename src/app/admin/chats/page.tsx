import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { ChatsView } from "./ChatsView";

export const metadata: Metadata = { title: "Chats" };

export default function ChatsPage() {
  return (
    <Suspense>
      <RoleGuard requiredPermission="chat.view">
        <ChatsView />
      </RoleGuard>
    </Suspense>
  );
}
