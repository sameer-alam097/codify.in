import { Outlet } from 'react-router-dom'

// Full-screen workspace (problem editor, exams): no sidebar or header.
// Pages inside are written with h-full, so this gives them the whole viewport.
function FullScreenLayout() {
  return (
    <div className="h-screen bg-black text-white">
      <Outlet />
    </div>
  )
}

export default FullScreenLayout
