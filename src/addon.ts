import Express from "express"
import cors from "cors"
import dotenv from "dotenv"
import handleStream from "./handleStream"
import { configure } from "./configure"
import { createCipheriv, randomBytes } from "node:crypto"
import { list } from "./providers/!init" 

dotenv.config({debug: false, quiet: true})

const app = Express()
const secret = process.env.secret
const base = process.env.base
const prod = process.env.production === "true"

if(!secret){
    throw new Error ("SET SECRET IN .ENV")
}
if(!base){
    throw new Error ("SET BASE IN .ENV")
}

app.use(cors())

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*')
    res.header('Access-Control-Allow-Methods', 'GET',)
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization')
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200)
    }
    next()
})

app.use(Express.json())

app.get('/:dConfig/manifest.json', (req, res) => {
    return res.json({
        "name": "w3sp",
        "id": "garden.w3sp.griffins",
        "version": "1.0.0",
        "description": "fetches information from storage services and returns the results",
        "resources": [
            {
                "name": "stream",
                "types": [
                    "movie",
                    "series"
                ],
                "idPrefixes": [
                    "tt"
                ]
            }
        ],
        "types": [
            "movie",
            "series",
        ],
        "behaviorHints":{
            "configureable": true
        }
    })
})
app.get('/', (req, res) => {
    return res.redirect("/configure")
})

const configurationPage = configure(base)
app.get('/configure', (req, res) => {
    res.setHeader('content-type', 'text/html')
    return res.send(configurationPage)
})

app.post('/generate', (req, res) => {
    const reqBody = req.body
    if(reqBody.tmdb === ""){
        return res.json({
            success: false,
            message: "missing tmdb"
        })
    }
    for (const provider of list){
        const isChecked = reqBody[provider.name]
        if(!isChecked)
            continue

        if(provider.fields){
            for(const field of provider.fields){
                const exists = reqBody[field.name]
                if(!exists && field.required){
                    return res.json({
                        success: false,
                        message: `missing ${field.label}`
                    })
                }
            }
        }
    }
    const configuration: {[key: string]: string} = {}
    for(const provider of list){
        configuration[provider.name] = reqBody[provider.name]
        if(provider.fields){
            for(const field of provider.fields){
                configuration[field.name] = reqBody[field.name]
            }
        }
    }
    configuration.tmdb = reqBody.tmdb
    console.log(configuration)
    

    const iv = randomBytes(16)
    const key = Buffer.from(secret, "hex")
    const cipher = createCipheriv("aes-256-cbc", key, iv)
    const encrypted = Buffer.concat([cipher.update(JSON.stringify(configuration)), cipher.final()])

    const encryptedData = Buffer.from(JSON.stringify({
        iv: iv.toString("base64"),
        data: encrypted.toString("base64")
    })).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")

    return res.json({
        success: true,
        config: encryptedData
    })
})

app.get('/:eConfig/stream/:type/:unparsedMeta.json', handleStream)

app.listen(prod ? 3000 : 8041, () => {
    console.log(`Server running at ${base}`)
})