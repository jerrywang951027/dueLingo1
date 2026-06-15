"use client";

import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function OnboardForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("Set a password to finish your duoLingue onboarding.");

  async function finish() {
    const response = await fetch(`${apiBase}/api/onboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password })
    }).catch(() => undefined);

    if (!response) {
      setMessage("Could not reach the backend. Make sure the API is running on localhost:4000.");
      return;
    }

    const payload = await response.json().catch(() => undefined);
    setMessage(response.ok ? "Account ready. Time for Spanish." : payload?.error ?? "Could not finish onboarding.");
  }

  return (
    <main className="shell">
      <section className="hero">
        <div className="heroCopy">
          <h1>Almost in.</h1>
          <p className="lead">{message}</p>
        </div>
        <div className="panel signup">
          <h2>Set password</h2>
          <div className="formGrid">
            <label>
              Onboarding token
              <input value={token} readOnly />
            </label>
            <label>
              Password
              <span className="passwordField">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="passwordToggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            <button className="button" onClick={finish}>
              <KeyRound size={18} /> Finish onboarding
            </button>
            <a className="button" href="/">
              Go to login
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function OnboardPage() {
  return (
    <Suspense fallback={<main className="shell"><p className="lead">Loading onboarding...</p></main>}>
      <OnboardForm />
    </Suspense>
  );
}
