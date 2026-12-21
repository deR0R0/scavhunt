'use client';

import { redirect, useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";
import { usePeopleAddMenu } from "./admin-people-add-menu";

// this component should only be used in admin pages. it has database access
export default function AdminPeopleAdd() {
    const router = useRouter()
    const { close } = usePeopleAddMenu()

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)

        const response = await fetch("/api/perms/add", {
            method: "POST",
            body: formData,
        })

        const data = await response.json()

        if(!response.ok) {
            if(response.status === 403 || response.status === 401) {
                router.push("/challenges")
                return;
            }
            toast.error("Error in response: ", data.error)
            return;
        }

        toast.success("Successfully added new person to perms")
        form.reset()
        close();
        router.refresh()
    }
    return (
        <div onClick={close} className="fixed z-20 inset-0 flex flex-col w-screen h-screen backdrop-blur-sm bg-black/30">
            <div onClick={(e) => e.stopPropagation()} className="flex flex-col w-[80%] md:h-[40%] h-[80%] m-auto bg-foreground rounded-2xl drop-shadow-[0px_0px_15px_var(--foreground-color)] p-5">
                <div className="flex flex-row w-full">
                    <h1 className="text-2xl">Add a Person to Permissions</h1>
                </div>
                <div className="flex flex-row h-[95%]">
                    <form className="w-full overflow-y-scroll overflow-x-hidden scrollbar-thin scrollbar-track-lighter-foreground scrollbar-thumb-highlight flex flex-row flex-wrap [&_input]:bg-lighter-foreground [&_input]:px-2 [&_input]:py-1 [&_input]:rounded-lg [&_input]:outline-none [&_input]:placeholder:text-text-primary/20 gap-20 mt-10 [&>div]:flex [&>div]:flex-col [&_input]:mt-10" action="/api/challenge/add" method="POST" onSubmit={handleSubmit}>
                        <div className="w-50">
                            <h3 className="text-xl">Ion ID</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Their Ion ID/username. Example: 2028rzhao1</p>
                            <input id="ion" type="text" name="ion" placeholder="ion id" required/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Manage Others</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Should this person be allowed to manage other people's perms?</p>
                            <input id="manageOthers" type="checkbox" name="manageOthers" className="appearance-none w-8 h-8 cursor-pointer checked:bg-text-primary"/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Manage Challenges</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Should this person be able to add/edit/remove challenges?</p>
                            <input id="manageChallenges" type="checkbox" name="manageChallenges" className="appearance-none w-8 h-8 cursor-pointer checked:bg-text-primary"/>
                        </div>
                        <div className="w-50">
                            <h3 className="text-xl">Challenge Banned</h3>
                            <p className="text-sm text-text-primary/50 mb-3">Can this person solve challenges?</p>
                            <input id="challengeBanned" type="checkbox" name="challengeBanned" className="appearance-none w-8 h-8 cursor-pointer checked:bg-text-primary"/>
                        </div>
                        <button className="bg-lighter-foreground px-3 py-2 h-fit rounded-xl hover:bg-highlight" type="submit">Add User</button>
                    </form>
                </div>
            </div>
        </div>
    )
}