'use client';

import { useRouter } from "next/navigation";
import { getChallenges } from "../lib/queries";
import { toast } from "sonner";
import { Trash } from "lucide-react";

type Props = {
    allChallenges: Awaited<ReturnType<typeof getChallenges>>
}

export default function AdminChallengeTable({ allChallenges } : Props) {
    const router = useRouter();
    async function handleEdit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)

        const response = await fetch("/api/challenge/edit", {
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

        toast.success("Successfully edited challenge")
        form.reset()
        close();
        router.refresh()
    }

    async function handleDelete(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)

        const response = await fetch("/api/challenge/delete", {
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

        toast.success("Successfully edited challenge")
        form.reset()
        close();
        router.refresh()
    }

    return (
        <>
            <div className="w-full overflow-x-auto rounded-xl border-3 border-foreground">
                <table className="w-full min-w-300 border-collapse text-left [&_:is(th,td)]:border-foreground [&_:is(th,td)]:border-3 [&_:is(th,td)]:p-2 [&_:is(th,td)]:align-top [&_th]:text-left [&_thead_tr:first-child_th]:border-t-0 [&_tbody_tr:last-child_td]:border-b-0 [&_:is(th,td):first-child]:border-l-0 [&_:is(th,td):last-child]:border-r-0">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Input Type</th>
                            <th>Answer</th>
                            <th>Points</th>
                            <th>Decreasing</th>
                            <th>Hidden</th>
                        </tr>
                    </thead>
                    <tbody>
                        {allChallenges.map((c) => {
                            const formId = `edit-challenge-${c.id}`
                            const inputClass = "w-full bg-lighter-foreground px-2 py-1 rounded-lg outline-none"
                            const checkboxClass = "appearance-none size-8 bg-lighter-foreground rounded-lg outline-none cursor-pointer checked:bg-text-primary"
                            const inputTypes = ["text"]
                            return (
                                <tr key={c.id}>
                                    <td>{c.id}</td>
                                    <td><input form={formId} name="title" defaultValue={c.title ?? ""} className={inputClass}/></td>
                                    <td><input form={formId} name="category" defaultValue={c.category ?? ""} className={inputClass}/></td>
                                    <td><textarea form={formId} name="description" defaultValue={c.description ?? ""} className={inputClass}/></td>
                                    <td>
                                        <select form={formId} name="inputType" defaultValue={c.inputType ?? ""} className={inputClass}>
                                            {inputTypes.map((type) => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <input form={formId} name="answer" defaultValue={String(c.answer ?? "")}
                                            className={`${inputClass} blur-sm hover:blur-none focus:blur-none duration-300`}/>
                                    </td>
                                    <td><input form={formId} type="number" name="points" defaultValue={c.points ?? 0} className={inputClass}/></td>
                                    <td>
                                        <input form={formId} type="checkbox" name="isDecreasing" defaultChecked={!!c.isDecreasing} className={checkboxClass}/>
                                    </td>
                                    <td>
                                        <input form={formId} type="checkbox" name="isHidden" defaultChecked={!!c.isHidden} className={checkboxClass}/>
                                    </td>
                                    <td>
                                        <form id={formId} action="/api/challenge/edit" method="POST" onSubmit={handleEdit}>
                                            <input type="hidden" name="id" value={c.id}/>
                                            <button type="submit" className="bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground mb-3">Save</button>
                                        </form>
                                        <form id={formId} action="/api/challenge/edit" method="POST" onSubmit={handleDelete}>
                                            <input type="hidden" name="id" value={c.id}/>
                                            <button type="submit" className="bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground"><Trash/></button>
                                        </form>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
            <p className="text-text-primary/30 md:hidden">This table is side-scrollable</p>
        </>
    )
}