"use client";
// Mounted once for each change of a talk: the server's part of the page
// (the thread, the buttons) is read again, and what is typed stays.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function TalkRefresh() {
  const router = useRouter();
  useEffect(() => router.refresh(), [router]);
  return null;
}
