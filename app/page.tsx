'use client';

import { authClient } from "./lib/auth-client";
import { signInAsDemo } from "./lib/demo";
import { DEMO_ENABLED } from "./lib/demo-config";

export default function Home() {
  return (
    <>
      <button onClick={() => authClient.signIn.social({ provider: "ion", callbackURL: "/challenges"})}>
        Log in bud
      </button>
      {DEMO_ENABLED && (
        <button onClick={() => signInAsDemo()}>
          Enter as demo
        </button>
      )}
    </>
  );
}
