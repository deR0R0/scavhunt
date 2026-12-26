'use client';

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash } from "lucide-react";
import { ShortLink } from "@/app/lib/queries";

type Props = {
    allLinks: ShortLink[]
}

export default function AdminShortLinkList({ allLinks } : Props) {
    const router = useRouter();
    async function handleEdit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)

        const response = await fetch("/api/link/edit", {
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

        toast.success("Successfully edited link")
        form.reset()
        close();
        router.refresh()
    }

    async function handleDelete(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)

        const response = await fetch("/api/link/delete", {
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

        toast.success("Successfully deleted challenge")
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
                            <th>From</th>
                            <th>To</th>
                            <th>Edit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                        allLinks.map((link) => {
                            const formId = `edit-link-${link.id}`
                            return (
                                <tr key={link.id}>
                                    <td>
                                        <p>{link.id}</p>
                                    </td>
                                    <td>
                                        <input form={formId} name="from" defaultValue={link.from ?? ""} className="w-full bg-lighter-foreground px-2 py-1 rounded-lg outline-none"/>
                                    </td>
                                    <td>
                                        <input form={formId} name="to" defaultValue={link.to ?? ""} className="w-full bg-lighter-foreground px-2 py-1 rounded-lg outline-none"/>
                                    </td>
                                    <td>
                                        <form id={formId} onSubmit={handleEdit}>
                                            <input type="hidden" name="id" value={link.id}/>
                                            <button type="submit" className="bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground mb-3">Save</button>
                                        </form>
                                        <form id={formId} onSubmit={handleDelete}>
                                            <input type="hidden" name="id" value={link.id}/>
                                            <button type="submit" className="bg-foreground px-3 py-1 rounded-xl hover:bg-lighter-foreground"><Trash/></button>
                                        </form>
                                    </td>
                                </tr>
                            )
                        })
                    }
                    </tbody>
                </table>
            </div>
            <p className="text-text-primary/30 md:hidden">This table is side-scrollable</p>
        </>
    )
}