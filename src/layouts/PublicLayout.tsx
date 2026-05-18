import React from "react";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="h-14 flex items-center justify-between px-6 border-b">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="ISDN logo" className="h-8 w-8 object-contain" />
          <span className="font-bold text-lg text-primary">ISDN</span>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        {children}
      </main>
    </div>
  );
}
