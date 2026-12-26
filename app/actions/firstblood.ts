export async function sendFirstbloodDiscord(chall: string, classOf: string, points: number, category: string, solver: string, time: string) {
    const webhookUrl = process.env.DISCORD_FIRSTBLOOD_WEBHOOK;

    if (!webhookUrl) {
        throw new Error("DISCORD_WEBHOOK_URL is not defined");
    }

    const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: "First Blood Bot",
            embeds: [
                {
                title: `🩸 **TEST** First Blood 🩸`,
                color: 15158332,
                fields: [
                    { name: "Challenge", value: chall, inline: true },
                    { name: "Class", value: classOf, inline: true },
                    { name: "Points", value: `${points}`, inline: true },
                    { name: "Category", value: category, inline: true },
                    { name: "Solver", value: solver, inline: true },
                    { name: "Time", value: time, inline: true },
                ],
                },
            ],
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Discord webhook failed (${response.status}): ${errorText}`);
    }

    return { success: true };
}
