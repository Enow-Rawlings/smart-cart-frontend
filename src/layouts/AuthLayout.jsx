export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
        {/* Illustration panel — hidden on small screens to keep mobile focused on the form */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-indigo-50 to-blue-100 p-8 flex-col">
          <span className="text-2xl font-bold text-blue-600">SmartCart</span>
          <div className="flex-1 flex items-center justify-center">
            <svg viewBox="0 0 200 200" className="w-48 h-48 text-blue-300" fill="none">
              <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="4" strokeDasharray="8 8" />
              <path
                d="M70 90h60l-6 50a6 6 0 01-6 5H82a6 6 0 01-6-5l-6-50z"
                fill="currentColor"
                opacity="0.5"
              />
              <path d="M78 90v-10a22 22 0 0144 0v10" stroke="currentColor" strokeWidth="4" />
            </svg>
          </div>
        </div>

        {/* Form panel */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 md:p-12 flex flex-col justify-center">
          {/* Logo shown only on mobile, since the illustration panel (with logo) is hidden there */}
          <span className="md:hidden text-2xl font-bold text-blue-600 mb-8">SmartCart</span>
          {children}
        </div>
      </div>
    </div>
  );
}