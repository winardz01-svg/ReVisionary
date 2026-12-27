/**
 * Ambient background for the revision workspace.
 * One soft light wash and a thin accent rule. CSS only, no WebGL, no grid,
 * so students can focus on learning.
 */
export function WorkspaceAmbient() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -top-56 left-1/3 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-accent/[0.06] blur-[150px] animate-aurora" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
    </div>
  );
}
