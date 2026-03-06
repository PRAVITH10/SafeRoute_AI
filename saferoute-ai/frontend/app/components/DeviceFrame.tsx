import React from 'react';

interface DeviceFrameProps {
  children: React.ReactNode;
  label: string;
}

export function DeviceFrame({ children, label }: DeviceFrameProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-sm font-medium text-gray-300 bg-slate-700/50 px-4 py-2 rounded-full">
        {label}
      </div>
      <div className="relative">
        {/* iPhone Frame */}
        <div className="relative w-[390px] h-[844px] bg-black rounded-[50px] shadow-2xl border-[14px] border-slate-900 overflow-hidden">
          {/* Dynamic Island */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[37px] bg-black rounded-b-[20px] z-50" />
          
          {/* Screen Content */}
          <div className="w-full h-full bg-slate-950 overflow-hidden">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
