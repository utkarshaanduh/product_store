import express from "express"
import path from "path";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import arcjet, { shield, tokenBucket } from "@arcjet/node";
dotenv.config();

import productRoutes from "./routes/productRoutes.js";
import { connectDB } from "./config/db.js";


const app = express();
const port = process.env.PORT || 3000;
const __dirname = path.resolve();

const aj = arcjet({
    key: process.env.ARCJET_KEY, // Get your site key from https://app.arcjet.com
    rules: [
        // Shield protects against common attacks like bots, scraping, and spam.
        shield({
            mode: "LIVE" // will block requests. Use "DRY_RUN" to analyze without blocking
        }),
        // Token bucket rate limiting
        tokenBucket({
            mode: "LIVE", // will block requests. Use "DRY_RUN" to analyze without blocking
            capacity: 10, // max 10 requests
            refillRate: 5, // 5 tokens every
            interval: "10s", // 10 seconds
        }),
    ]
});

app.use(helmet({
    contentSecurityPolicy: false,
}));//helmet as security middleware for protecting app by setting up various http headers

app.use(morgan("dev"));//It logs details about incoming HTTP requests, such as method, URL, status code, response time, etc.
app.use(express.json());
app.use(cors());
app.use(async (req, res, next) => {
    try {
        // A simple helper function to check if a bot is spoofing its identity
        function isSpoofedBot(result) {
            return result.conclusion === "DENY" && result.reason.isBot() && result.reason.isSpoofed();
        }
        const decision = await aj.protect(req, {requested: 1}) // this means each request will consume 5 tokens
        if(decision.isDenied()){
            if(decision.reason.isRateLimit){
                res.writeHead(429, {"Content-type": "application/json"})
                res.end(JSON.stringify({ error: "Too Many Requests" }));
            }else if(decision.reason.isBot()){
                res.writeHead(403, {"Content-type": "application/json"})
                res.end(JSON.stringify({ error: "Bot Detected" }));
            }else{
                res.writeHead(403, {"Content-type": "application/json"})
                res.end(JSON.stringify({ error: "Forbidden" }));
            }
            return
        }else if(decision.results.some(isSpoofedBot)){
            res.writeHead(403, {"Content-type": "application/json"})
            res.end(JSON.stringify({ error: "Forbidden" }));
            return
        }
        next();
    }catch(error){
        res.writeHead(500, {"Content-type": "application/json"})
        res.end(JSON.stringify({ error: "Internal Server Error" }));
        console.log({"Arcjet Error": error});
        next(error);
    }})

app.use('/api/products', productRoutes);

// app.get('/', (req, res)=>{
//     console.log(res.getHeaders());
//     res.send('Hello World');
// })

if(process.env.NODE_ENV === "production"){
    app.use(express.static(path.join(__dirname, "/frontend/dist")))
    app.get(/(.*)/, (req, res)=>{
        res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"))
    })
}

async function startServer() {
    await connectDB(); // Connect to the database first
    app.listen(port, ()=>{
        console.log(`app listening on port ${port}`);
    })
}

startServer();