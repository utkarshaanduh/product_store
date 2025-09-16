import arcjet, {tokenBucket, shield, rateLimit, detectBot} from "@arcjet/node";
import "dotenv/config"

export const aj = arcjet({
    key: process.env.ARCJET_KEY,
    characteristics:["ip.src"],
    rules: [
        shield({mode: "LIVE"}),
        detectBot({
            mode: "LIVE",
            allow: ["CATEGORY: SEARCH_ENGINE"]
        }),
        tokenBucket({
            mode: "LIVE",
            refillRate: 30, // 30 token per interval
            interval: 5, // refill in 5 seconds
            capacity: 10 // bucket capacity of 20 token
        })
    ]
})