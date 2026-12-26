import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/app/lib/auth";
import { getAllShortLinksKeyValue } from "@/app/lib/queries";

export const instant = false;

export default async function ShortLinkPage({ params, }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lookup = await getAllShortLinksKeyValue();
  const to = lookup[slug.toLowerCase()];

  if (!to) {
    notFound();
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    notFound();
  }

  console.log(`${session.user.name} accessed a short link (${slug.toLowerCase()} -> ${to})!`);
  redirect(to);
}
