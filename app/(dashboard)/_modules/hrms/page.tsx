export default function HRMSWorkspacePage() {
  return (
    <div className="p-8 bg-slate-900 text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-2">HRMS Workspace</h1>
      <p className="text-slate-400 mb-6">Employee directory, leave approvals, attendance, and onboarding.</p>

      <div className="p-6 rounded-xl border border-slate-800 bg-slate-800/50">
        <h2 className="text-xl font-semibold mb-2">Employee Directory</h2>
        <p className="text-sm text-slate-400">View team members and organizational hierarchy.</p>
      </div>
    </div>
  );
}
