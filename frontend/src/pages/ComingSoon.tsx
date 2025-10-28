import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Construction } from 'lucide-react'

export default function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex h-16 w-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 items-center justify-center mb-4">
              <Construction className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">{title}</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-6">{description}</p>
            <p className="text-sm text-slate-500 dark:text-slate-500">This page is under development and will be available soon.</p>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
