'use client';

import ChallengeCard from "./challenge-card";


// this component should only be used in admin pages. it has database access
export default function ChallengeAdd() {
    return (
        <div className="absolute top-0 left-0 flex flex-col w-screen h-screen backdrop-blur-sm bg-black/30">
            <div className="flex flex-col w-[80%] h-[80%] m-auto bg-foreground rounded-2xl drop-shadow-[0px_0px_15px_var(--foreground-color)] p-5">
                <div className="flex flex-row w-full">
                    <h1 className="text-2xl">Add a Challenge</h1>
                </div>
                <div className="flex flex-row h-[95%]">
                    <form className="w-[50%] overflow-y-scroll overflow-x-hidden scrollbar-thin scrollbar-track-lighter-foreground scrollbar-thumb-highlight flex flex-row flex-wrap [&_input]:bg-lighter-foreground [&_input]:px-2 [&_input]:py-1 [&_input]:rounded-lg [&_input]:outline-none [&_input]:placeholder:text-text-primary/20 gap-20 mt-10 [&>div]:flex [&>div]:flex-col [&_input]:mt-auto" action="/api/challenge/add" method="POST">
                        <div className="w-50">
                            <h3 className="text-xl">Challenge Title</h3>
                            <p className="text-sm text-text-primary/50 mb-3">This will be displayed at the top of your challenge</p>
                            <input id="title" type="text" name="title" placeholder="challenge title" required/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Category</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Category your challenge will be displayed under. Make sure it matches exactly</p>
                            <input id="category" type="text" name="category" placeholder="challenge category" required/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Description</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Displayed underneath of the challenge title</p>
                            <input id="description" type="text" name="description" placeholder="challenge description/flavortext" required/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Input Type</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Type of answer (text/whatever)</p>
                            <select
                                id="inputType"
                                name="inputType"
                                required
                                className="mt-auto bg-lighter-foreground px-2 py-1 rounded-lg outline-none cursor-pointer hover:bg-highlight invalid:text-text-primary/20 [&>option]:bg-lighter-foreground [&>option]:text-text-primary"
                            >
                                <option value="">Select an Input Type</option>
                                <option value="text">Text Input</option>
                            </select>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Answer</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Enter the correct answer</p>
                            <input id="answer" type="text" name="answer" placeholder="challenge answer" required/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Points</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Points awarded to the winners</p>
                            <input id="points" type="number" name="points" placeholder="points" required/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Decreasing</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Should each answer submission decrease points?</p>
                            <input id="isDecreasing" type="checkbox" name="isDecreasing" className="appearance-none w-8 h-8 cursor-pointer checked:bg-text-primary"/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Hidden</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Hidden to the public</p>
                            <input id="isHidden" type="checkbox" name="isHidden" className="appearance-none w-8 h-8 cursor-pointer checked:bg-text-primary"/>
                        </div>
                        <button className="bg-lighter-foreground px-3 py-2 h-fit rounded-xl hover:bg-highlight" type="submit">Add Challenge</button>
                    </form>
                    {/* <ChallengeCard/> <- TODO: add a preview */}
                </div>
            </div>
        </div>
    )
}