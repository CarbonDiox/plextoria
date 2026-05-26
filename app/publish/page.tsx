import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PublishForm } from "./PublishForm";

export default async function PublishPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/api/auth/signin");
  return <PublishForm />;
}
