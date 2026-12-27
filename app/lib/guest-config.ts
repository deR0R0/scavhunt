// guests are people without an Ion login. create them with create-user.ts
// better-auth logs in by email, so guest usernames get turned into a fake one
export function guestEmail(username: string) {
    return `${username.trim().toLowerCase()}@guest.placeholder.invalid`;
}
