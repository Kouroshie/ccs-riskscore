import './globals.css';

export const metadata = {
  title: 'CCS RiskScore — Peer-Reviewed CCS Risk Assessment',
  description:
    'Score your Carbon Capture and Storage project against published academic risk frameworks in 15 minutes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className="bg-slate-50 text-slate-900 antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}