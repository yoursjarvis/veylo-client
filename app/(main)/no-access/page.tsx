export default function NoAccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 bg-slate-900 text-white">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold mb-4">No Active Module Access</h1>
        <p className="text-slate-400 mb-6">
          Your account is registered in the organization, but no active module seat licenses (PM, HRMS, Hiring) have been assigned to you.
        </p>
        <p className="text-sm text-slate-500">
          Please contact your Organization Administrator to allocate seat licenses.
        </p>
      </div>
    </div>
  );
}
