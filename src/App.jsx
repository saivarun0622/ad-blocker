import { useState } from "react"

function App() {
  const [switcher, flip] = useState(false)

  const flipSwitch = () => {
    flip(!switcher)
  }
  return (
    <>
      <h1 className="text-3xl text-[whitesmoke] font-sans font-semibold text-center mt-2">Ad-Blocker</h1>
      <div className="w-[135px] h-[135px] bg-emerald-800 rounded-[50%] m-auto mt-7 flex justify-center items-center text-[black] font-semibold hover:cursor-pointer hover:text-[whitesmoke] transition-all duration-500" onClick={() => flipSwitch()}>
        <div className="w-[85%] h-[85%] rounded-[50%] bg-emerald-600 hover:w-full hover:h-full transition-all duration-500 flex justify-center items-center">
          <h2 className="text-3xl font-[cursive] font-semibold">{switcher ? "OFF" : "ON"}</h2>
        </div>
      </div>
      <p className="text-[21px] text-[whitesmoke] text-center font-[cursive] mt-5">ad-blocker is: {switcher ? "on" : "off"}</p>
    </>
  )
}

export default App