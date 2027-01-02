import { BlockList, isIP, isIPv4 } from "net";

// the IP comes from the X-Real-IP header. nginx does NOT add it by default, it needs:
//     proxy_set_header X-Real-IP $remote_addr;
// without that line it's either missing or anyone can fake it. X-Forwarded-For isn't used
// since people can put fake IPs in it.
export function getClientIP(headers: Headers) {
    const ip = headers.get("x-real-ip")?.trim().toLowerCase().replace(/^::ffff:(?=\d+\.)/, "")
    return ip && isIP(ip) ? ip : null
}

// internal IPs mean we're seeing the host's own proxy and not the actual person
const internal = new BlockList()
internal.addSubnet("10.0.0.0", 8, "ipv4")
internal.addSubnet("100.64.0.0", 10, "ipv4")
internal.addSubnet("127.0.0.0", 8, "ipv4")
internal.addSubnet("169.254.0.0", 16, "ipv4")
internal.addSubnet("172.16.0.0", 12, "ipv4")
internal.addSubnet("192.168.0.0", 16, "ipv4")
internal.addAddress("::1", "ipv6")
internal.addSubnet("fc00::", 7, "ipv6")
internal.addSubnet("fe80::", 10, "ipv6")

// what we compare for ban evasion. every device in a house has its own IPv6,
// but they share the first half (/64), so only that part is kept
export function getClientNetwork(headers: Headers) {
    const ip = getClientIP(headers)
    if(!ip || internal.check(ip, isIPv4(ip) ? "ipv4" : "ipv6")) return null
    if(isIPv4(ip)) return ip

    const [start, end] = ip.split("%")[0].split("::")
    const groups = start ? start.split(":") : []
    if(end !== undefined) {
        const endGroups = end ? end.split(":") : []
        while(groups.length + endGroups.length < 8) groups.push("0")
        groups.push(...endGroups)
    }
    return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(":") + "::/64"
}
