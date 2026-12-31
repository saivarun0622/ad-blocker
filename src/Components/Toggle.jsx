function Toggle({isEnabled,flip}) {
   const flipSwitch = () => {
    flip(!isEnabled)
  }
   return (
      <>
         <div className="w-[135px] h-[135px] bg-emerald-800 rounded-[50%] m-auto mt-7 flex justify-center items-center text-[black] font-semibold hover:cursor-pointer hover:text-[whitesmoke] transition-all duration-500" onClick={() => flipSwitch()}>
            <div className="w-[85%] h-[85%] rounded-[50%] bg-emerald-600 hover:w-full hover:h-full transition-all duration-500 flex justify-center items-center">
               <h2 className="text-3xl font-[cursive] font-semibold">{isEnabled ? "OFF" : "ON"}</h2>
            </div>
         </div>
         <p className="text-[21px] text-[whitesmoke] text-center font-[cursive] mt-5">ad-blocker is: {isEnabled ? "on" : "off"}</p>
      </>
   )
}

export default Toggle