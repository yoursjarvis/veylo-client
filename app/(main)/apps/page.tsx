import Link from "next/link";

export default function AppLauncherHubPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 bg-slate-900 text-white">
      <h1 className="text-3xl font-bold mb-2">Veylo App Launcher</h1>
      <p className="text-slate-400 mb-8">Select a workspace to continue</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        <div className="p-6 rounded-xl border border-slate-800 bg-slate-800/50 hover:bg-slate-800 transition">
          <h2 className="text-xl font-semibold mb-2">Project Management</h2>
          <p className="text-sm text-slate-400 mb-4">Manage projects, sprints, tasks, and team roadmaps.</p>
          <a href="https://staryu-pm.veylo.com" className="inline-block text-indigo-400 font-medium hover:underline">
            Launch PM &rarr;
          </a>
        </div>

        <div className="p-6 rounded-xl border border-slate-800 bg-slate-800/50 hover:bg-slate-800 transition">
          <h2 className="text-xl font-semibold mb-2">HRMS Workspace</h2>
          <p className="text-sm text-slate-400 mb-4">Employee directory, leave approvals, and organization charts.</p>
          <a href="https://staryu-hrms.veylo.com" className="inline-block text-indigo-400 font-medium hover:underline">
            Launch HRMS &rarr;
          </a>
        </div>

        <div className="p-6 rounded-xl border border-slate-800 bg-slate-800/50 hover:bg-slate-800 transition">
          <h2 className="text-xl font-semibold mb-2">Hiring Management</h2>
          <p className="text-sm text-slate-400 mb-4">Job postings, candidate tracking pipeline, and interviews.</p>
          <a href="https://staryu-hiring.veylo.com" className="inline-block text-indigo-400 font-medium hover:underline">
            Launch Hiring &rarr;
          </a>
        </div>
      </div>
    </div>
  );
}
