import dotenv from "dotenv"
import logit from "./logit"
dotenv.config({debug: false, quiet: true})

const proxy = process.env.proxy

export default function(url: string){
    if(proxy){
        const list = proxy.split(";")
        const random = list[Math.floor((list.length)*Math.random())]
        return `${random}${encodeURI(url)}`
    }
    return url
}