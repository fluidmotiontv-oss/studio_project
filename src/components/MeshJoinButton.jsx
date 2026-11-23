import { useState } from "react";

/**
 * MeshJoinButton — "Join the Mesh" button + onboarding modal
 * for the Sovereign Dashboard broadcast stage.
 *
 * Drop into: studio_project/src/components/MeshJoinButton.jsx
 * Render inside the broadcast stage panel:
 *
 *   import MeshJoinButton from "./components/MeshJoinButton";
 *   ...
 *   <MeshJoinButton />
 *
 * Front-end only for now — the "Request My Invite" handler is a stub
 * waiting for the sovereign-isp backend hook.
 */
export default function MeshJoinButton({ onRequestInvite }) {
  const [open, setOpen] = useState(false);

  const handleInvite = () => {
    if (onRequestInvite) onRequestInvite();
    else console.log("[mesh] invite requested — backend hook not wired yet");
  };

  return (
    <>
      {/* Button strip — sits under the broadcast stage */}
      <div className="flex items-center justify-between rounded-xl border border-slate-700/50 bg-slate-900/40 px-4 py-3">
        <p className="text-sm text-slate-400">
          Hearing the signal through the old internet?{" "}
          <span className="text-slate-300">Ride it on our own wires.</span>
        </p>
        <button
          onClick={() => setOpen(true)}
          className="relative rounded-xl px-5 py-2.5 text-sm font-semibold tracking-wide text-teal-200
                     border border-teal-400/45
                     bg-gradient-to-br from-teal-400/15 to-violet-400/15
                     shadow-[0_0_18px_-4px_rgba(62,242,200,.45)]
                     hover:-translate-y-0.5 hover:shadow-[0_0_28px_-2px_rgba(62,242,200,.65)]
                     transition-all duration-200"
        >
          ⟁ Join the Mesh
        </button>
      </div>

      {/* Onboarding modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="relative w-full max-w-lg rounded-2xl border border-teal-400/15
                          bg-gradient-to-b from-slate-900 to-slate-950 p-6 space-y-5 shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-200 text-lg leading-none"
              aria-label="Close"
            >
              ✕
            </button>

            <header>
              <div className="text-[10px] tracking-[0.35em] uppercase text-teal-300/70">
                Sovereign ISP Collective
              </div>
              <h2 className="text-xl font-semibold text-teal-200 mt-1">
                Join the Dragon Nine Mesh
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                One collective. Our own wires. Listeners become nodes — every peer
                that joins strengthens the signal and earns a place in the
                Sovereign Split.
              </p>
            </header>

            <ol className="space-y-3 text-sm">
              {[
                <>Install <strong className="text-slate-200">WireGuard</strong> — free, open-source, two minutes.</>,
                <>
                  <strong className="text-slate-200">Request an invite</strong> — send your public key
                  to the station; a peer config is issued for{" "}
                  <code className="text-amber-200/90 text-xs">10.9.9.1:51820</code>.
                </>,
                <>
                  <strong className="text-slate-200">Activate your tunnel</strong> — you appear on
                  the 10.9.9.x mesh and the station sees your node.
                </>,
                <>
                  <strong className="text-slate-200">Earn Shavings</strong> — relay bandwidth,
                  harvest rewards, vote in the Void.{" "}
                  <span className="ml-1 text-[10px] uppercase tracking-widest px-1.5 py-0.5 rounded border border-amber-400/40 text-amber-300/80">
                    test mode
                  </span>
                </>,
              ].map((step, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span className="w-6 h-6 shrink-0 rounded-full border border-teal-400/50
                                   flex items-center justify-center text-teal-300 text-xs font-mono
                                   shadow-[0_0_10px_-2px_rgba(62,242,200,.5)]">
                    {i + 1}
                  </span>
                  <span className="text-slate-400">{step}</span>
                </li>
              ))}
            </ol>

            <div className="rounded-lg border border-slate-700/60 bg-black/40 px-3 py-2 font-mono text-xs text-slate-400">
              endpoint&nbsp;: <span className="text-teal-300">dragon9 · 10.9.9.1:51820</span><br />
              network&nbsp;&nbsp;: <span className="text-teal-300">10.9.9.0/24 mesh · LAN 10.9.0.1</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleInvite}
                className="flex-1 rounded-xl px-5 py-2.5 text-sm font-semibold text-teal-200
                           border border-teal-400/45 bg-gradient-to-br from-teal-400/15 to-violet-400/15
                           shadow-[0_0_18px_-4px_rgba(62,242,200,.45)]
                           hover:shadow-[0_0_28px_-2px_rgba(62,242,200,.65)] transition-all duration-200"
              >
                Request My Invite
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-xl px-5 py-2.5 text-sm text-slate-400 border border-slate-700 hover:text-slate-200"
              >
                Later
              </button>
            </div>

            <div className="text-[10px] tracking-widest uppercase text-slate-600 text-center">
              90 / 9 / 1 Sovereign Split · Fluid Motion of the Future
            </div>
          </div>
        </div>
      )}
    </>
  );
}
