'use client';

import SigninButton from "./components/auth/signin-button";
import { authClient } from "./lib/auth-client";
import { signInAsDemo } from "./lib/demo";
import { DEMO_ENABLED } from "./lib/demo-config";

export default function Home() {
  return (
    <div className="flex flex-col w-fit m-auto">
      <SigninButton/>
      {DEMO_ENABLED && (
        <button onClick={() => signInAsDemo()}>
          Enter as demo
        </button>
      )}
    </div>
  );
}
