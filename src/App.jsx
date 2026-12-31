import { useState } from "react"
import Toggle from "./Components/Toggle"

function App() {
  const [isEnabled, flip] = useState(false)

  return (
    <>
      <h1 className="text-3xl text-[whitesmoke] font-[cursive] font-semibold text-center mt-2">SV's Blocker</h1>
        <Toggle {...{isEnabled,flip}}/>
    </>
  )
}

export default App