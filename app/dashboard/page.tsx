import { redirect } from "next/navigation";
import { getUserEvents } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { DashboardHub } from "@/components/dashboard-hub";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const events = await getUserEvents(user.id);

  return <DashboardHub firstName={user.fullName.split(" ")[0]} events={events} />;
}
