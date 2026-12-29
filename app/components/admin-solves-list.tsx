"use client";

import { useRouter } from "next/navigation";
import { SolveEntry } from "./challenge-card";
import { toast } from "sonner";
import { Trash } from "lucide-react";

type Props = {
    challSolves: Map<number, SolveEntry[]>
}

export default function AdminSolvesList({ challSolves }: Props) {
    const router = useRouter()

    async function handleDelete(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)

        const response = await fetch("/api/challenge/solve/delete", {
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

        toast.success("Successfully deleted solve")
        form.reset()
        close();
        router.refresh()
    }

    return (
        <>
            <h1 className="text-2xl mb-1">Challenge Solves</h1>
            <p className="text-text-primary/30 mb-5">Manage challenge solves here. You'll need the "Manage Challenges" permission.</p>
            <div className="w-full overflow-x-auto rounded-xl border-3 border-foreground">
                <table className="w-full min-w-300 border-collapse text-left [&_:is(th,td)]:border-foreground [&_:is(th,td)]:border-3 [&_:is(th,td)]:p-2 [&_:is(th,td)]:align-top [&_th]:text-left [&_thead_tr:first-child_th]:border-t-0 [&_tbody_tr:last-child_td]:border-b-0 [&_:is(th,td):first-child]:border-l-0 [&_:is(th,td):last-child]:border-r-0">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Challenge ID</th>
                            <th>Solver</th>
                            <th>Class Of</th>
                            <th>Points</th>
                            <th>Time</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            Array.from(challSolves, ([id, solves]) =>
                                solves.map((solve) => (
                                    <tr key={`${id}-${solve.id}`}>
                                        <td>{solve.id}</td>
                                        {/* id would be chall id and solve.id is solve id */}
                                        <td>{id}</td>
                                        <td>{solve.personSolved}</td>
                                        <td>{solve.classOf}</td>
                                        <td>{solve.pointsEarned}</td>
                                        <td>{(new Date(Number(solve.timeSolved) * 1000)).toLocaleString()}</td>
                                        <td>
                                            <form onSubmit={handleDelete}>
                                                <input type="hidden" name="id" value={solve.id}/>
                                                <button type="submit" className="bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground"><Trash/></button>
                                            </form>
                                        </td>
                                    </tr>
                                ))
                            )
                        }
                    </tbody>
                </table>
            </div>
        </>
    )
}