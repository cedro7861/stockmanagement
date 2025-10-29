export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white px-6 py-3 text-sm text-slate-600 ">
      <div className="flex items-center justify-between">
        <span>© {year} Stock Management. All rights reserved.</span>
        <span className="text-xs text-slate-500 ">v1.0.0</span>
      </div>
    </footer>
  )
}

