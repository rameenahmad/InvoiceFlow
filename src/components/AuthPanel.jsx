export default function AuthPanel() {
  return (
    <div className="hidden lg:flex flex-1 relative bg-[#0d1425] overflow-hidden items-center justify-center">

      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0d1425] via-[#111827] to-[#0d1425] pointer-events-none" />

      {/* Scattered dots — gently floating in alternate colors */}
      {/* Purple dot - original */}
      <div
        className="absolute w-3 h-3 rounded-full bg-primary"
        style={{ top: '42%', right: '20%', animation: 'float-xs 3.5s ease-in-out infinite', animationDelay: '0s' }}
      />
      {/* Green dot - original */}
      <div
        className="absolute w-2 h-2 rounded-full bg-secondary"
        style={{ top: '38%', right: '14%', animation: 'float-xs 4s ease-in-out infinite', animationDelay: '1s' }}
      />
      {/* Purple dot 2 - original */}
      <div
        className="absolute w-2 h-2 rounded-full bg-primary/60"
        style={{ top: '55%', right: '25%', animation: 'float-xs 5s ease-in-out infinite', animationDelay: '0.5s' }}
      />
      {/* Green dot 2 - original */}
      <div
        className="absolute w-1.5 h-1.5 rounded-full bg-secondary/70"
        style={{ top: '28%', left: '38%', animation: 'float-xs 4.5s ease-in-out infinite', animationDelay: '1.8s' }}
      />
      
      {/* Blue dot - new */}
      <div
        className="absolute w-2.5 h-2.5 rounded-full bg-blue-500/50"
        style={{ top: '20%', right: '35%', animation: 'float-xs 4.8s ease-in-out infinite', animationDelay: '2.2s' }}
      />
      {/* Amber dot - new */}
      <div
        className="absolute w-2 h-2 rounded-full bg-amber-400/60"
        style={{ top: '65%', left: '20%', animation: 'float-xs 3.8s ease-in-out infinite', animationDelay: '1.2s' }}
      />
      {/* Pink dot - new */}
      <div
        className="absolute w-3 h-3 rounded-full bg-pink-500/40"
        style={{ top: '75%', right: '18%', animation: 'float-xs 5.2s ease-in-out infinite', animationDelay: '0.8s' }}
      />
      {/* Cyan dot - new */}
      <div
        className="absolute w-2 h-2 rounded-full bg-cyan-400/50"
        style={{ top: '15%', left: '15%', animation: 'float-xs 4.2s ease-in-out infinite', animationDelay: '3s' }}
      />

      {/* Background glassmorphic card behind text (slanted/rotated) */}
      <div
        className="absolute bottom-[16%] right-[10%] w-64 bg-[#1a2236]/30 backdrop-blur-md border border-slate-700/30 rounded-2xl p-4 shadow-2xl pointer-events-none transform -rotate-12 z-0 animate-float-slow"
        style={{ animationDelay: '1.5s' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-7 h-7 bg-primary/25 rounded-lg shrink-0" />
          <div className="w-14 h-2.5 bg-slate-700/40 rounded-full" />
        </div>
        <div className="w-full h-2 bg-slate-700/20 rounded-full" />
      </div>

      {/* Main content — centered */}
      <div className="relative z-10 flex flex-col items-center text-center px-12 gap-10">

        {/* Floating card cluster - now rotated to look more slanty */}
        <div
          className="relative transform -rotate-12 hover:-rotate-6 transition-transform duration-500"
          style={{ animation: 'float 5s ease-in-out infinite' }}
        >
          {/* Invoice document card */}
          <div className="w-72 bg-[#1a2236] border border-slate-700/60 rounded-2xl p-5 shadow-2xl text-left">
            {/* Fake invoice header with alternate colors */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-3 bg-primary/50 rounded-full" />
              <div className="w-16 h-3 bg-slate-600/60 rounded-full" />
            </div>
            
            {/* Fake text lines */}
            <div className="space-y-2 mb-4">
              <div className="w-full h-2.5 bg-slate-700/50 rounded-full" />
            </div>
            
            {/* Fake status bar (green — paid) */}
            <div className="w-20 h-2.5 bg-secondary/50 rounded-full mt-6" />
          </div>

          {/* "IF" badge overlaid bottom-right of the card */}
          <div
            className="absolute -bottom-4 -right-4 w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-[0_0_24px_rgba(139,92,246,0.5)] border border-primary/40 transform rotate-12"
            style={{ animation: 'float 5s ease-in-out infinite', animationDelay: '0.6s' }}
          >
            <span className="text-white font-black text-lg tracking-tight">IF</span>
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-1 mt-4">
          <h2 className="text-4xl font-extrabold text-white leading-tight">
            Invoice smarter.
          </h2>
          <h2 className="text-4xl font-extrabold text-primary leading-tight">
            Get paid faster.
          </h2>
        </div>

        {/* Subtitle */}
        <p className="text-textSecondary text-sm leading-relaxed max-w-xs relative z-10">
          The sleek, modern SaaS invoicing platform for freelancers and small businesses.
          Professional. Fast. Confident.
        </p>
      </div>
    </div>
  );
}
