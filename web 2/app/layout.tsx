import './globals.css'
export const metadata = { title: 'AI Job Platform', description: 'MVP CV + Job Matching' }
export default function RootLayout({ children }: { children: React.ReactNode }){
  return (<html lang="it"><body className="min-h-screen bg-white text-gray-900">{children}</body></html>)
}
