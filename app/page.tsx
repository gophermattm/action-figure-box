import { FunnelClient } from "@/components/funnel-client";

interface PageProps {
  searchParams: { debug?: string; jobId?: string; paid?: string };
}

export default function Home({ searchParams }: PageProps) {
  const debug = searchParams.debug === "1";
  return <FunnelClient debug={debug} />;
}
