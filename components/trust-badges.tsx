import { ShieldCheck, Zap, RefreshCw } from "lucide-react";

export function TrustBadges() {
  const badges = [
    {
      icon: ShieldCheck,
      title: "Secure checkout",
      sub: "Stripe · SSL encrypted",
      color: "text-green-400",
    },
    {
      icon: Zap,
      title: "Instant delivery",
      sub: "Download immediately",
      color: "text-amber-DEFAULT",
    },
    {
      icon: RefreshCw,
      title: "Satisfaction guaranteed",
      sub: "Broken result? We re-run free",
      color: "text-purple-DEFAULT",
    },
  ];

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {badges.map((b) => (
        <div
          key={b.title}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.025] border border-white/[0.06]"
        >
          <b.icon className={`w-4 h-4 shrink-0 ${b.color}`} />
          <div>
            <p className="text-xs font-semibold text-white/80">{b.title}</p>
            <p className="text-xs text-white/40">{b.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
