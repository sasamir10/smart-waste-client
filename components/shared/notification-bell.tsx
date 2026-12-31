"use client";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/api/phase7";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function NotificationBell() {
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Array<{ id: string; message: string; readAt?: string | null; requestId?: string | null }>>([]);
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const result = await getNotifications();
        if (active) { setUnread(result.unreadCount); setItems(result.data); }
      } catch { /* keep the existing UI available */ }
    };
    void refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  return (
    <div className="relative">
      <Button size="icon" variant="ghost" aria-label={`Notifications, ${unread} unread`} onClick={() => setOpen((value) => !value)}>
        <Bell className="size-4" />
        {unread > 0 && <span className="absolute right-1 top-1 min-w-4 rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground">{unread}</span>}
      </Button>
      {open && (
        <div className="absolute right-0 top-11 z-40 w-80 rounded-xl border bg-card p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between"><strong className="text-sm">Notifications</strong><Button size="sm" variant="ghost" onClick={async () => { await markAllNotificationsRead(); setUnread(0); setItems((list) => list.map((entry) => ({ ...entry, readAt: entry.readAt ?? new Date().toISOString() }))); }}>Mark all read</Button></div>
          {items.length === 0 ? <p className="text-sm text-muted-foreground">No notifications yet.</p> : <div className="max-h-72 space-y-1 overflow-auto">{items.map((item) => <button key={item.id} className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-muted" onClick={async () => { await markNotificationRead(item.id); setUnread((value) => Math.max(0, value - (item.readAt ? 0 : 1))); setItems((list) => list.map((entry) => entry.id === item.id ? { ...entry, readAt: new Date().toISOString() } : entry)); if (item.requestId) { const role = window.location.pathname.startsWith("/operator") ? "operator" : window.location.pathname.startsWith("/admin") ? "admin" : "dashboard"; router.push(role === "operator" ? `/operator/requests/${item.requestId}` : role === "admin" ? `/admin/requests/${item.requestId}` : `/dashboard/requests/${item.requestId}`); } }}><span className={!item.readAt ? "font-semibold" : ""}>{item.message}</span></button>)}</div>}
        </div>
      )}
    </div>
  );
}
