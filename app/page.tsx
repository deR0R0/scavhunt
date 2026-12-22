import { Suspense } from "react";
import HomeClient from "./components/home-client";

// Accepts Next.js searchParams on the server
export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ pass?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <HomeServerWrapper searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeServerWrapper({
  searchParams,
}: {
  searchParams: Promise<{ pass?: string }>;
}) {
  const { pass } = await searchParams;
  const isAdmin =
    Boolean(process.env.ADMIN_LOGIN_PASS) &&
    pass === process.env.ADMIN_LOGIN_PASS;

  return <HomeClient isAdmin={isAdmin} />;
}
