"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChartColumn,
  CirclePlus,
  Globe,
  Image as ImageIcon,
  Images,
  Landmark,
  LayoutDashboard,
  Inbox,
  Mail,
  Map,
  MapPin,
  Mic,
  Newspaper,
  ScrollText,
  Settings,
  Star,
  Store,
  Tags,
  Users,
} from "lucide-react";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/events/new", label: "Add New Event", icon: CirclePlus },
  { href: "/admin/artists", label: "Artist & Celebrities", icon: Mic },
  { href: "/admin/organizers", label: "Organizers", icon: Store },
  { href: "/admin/countries", label: "Countries", icon: Globe },
  { href: "/admin/regions", label: "Regions", icon: Map },
  { href: "/admin/cities", label: "Cities", icon: MapPin },
  { href: "/admin/venues", label: "Venues", icon: Landmark },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/news", label: "News & Articles", icon: Newspaper },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/featured", label: "Featured Content", icon: Star },
  { href: "/admin/homepage-pictures", label: "Homepage Pictures", icon: Images },
  { href: "/admin/analytics", label: "Analytics", icon: ChartColumn },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
  { href: "/admin/users", label: "Admin Users", icon: Users },
  { href: "/admin/newsletter", label: "Newsletter", icon: Inbox },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/audit", label: "Audit Logs", icon: ScrollText },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-0.5 lg:overflow-visible lg:px-2">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin" || item.href === "/admin/events/new"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
              active
                ? "bg-[var(--brand-lime-deep)] font-semibold text-white"
                : "text-zinc-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
