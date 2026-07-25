export default function PMWorkspacePage() {
  return (
    <div className="p-8 bg-slate-900 text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-2">Project Management Workspace</h1>
      <p className="text-slate-400 mb-6">Manage projects, sprints, tasks, boards, and roadmaps.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-slate-800 bg-slate-800/50">
          <h2 className="text-xl font-semibold mb-2">Active Projects</h2>
          <p className="text-sm text-slate-400">View and track all projects under your organization.</p>
        </div>
        <div className="p-6 rounded-xl border border-slate-800 bg-slate-800/50">
          <h2 className="text-xl font-semibold mb-2">Sprint Backlog</h2>
          <p className="text-sm text-slate-400">Plan sprints and manage agile task boards.</p>
        </div>
      </div>
    </div>
  );
}
