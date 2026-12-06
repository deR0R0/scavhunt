export default function ScavdleForm() {
    return (
        <form onSubmit={handleSubmit}>
            <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onSuccess={(token) => setToken(token)} onExpire={() => setToken(null)}/>
        </form>
    )
}