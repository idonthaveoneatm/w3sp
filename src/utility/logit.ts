import dotenv from "dotenv"
dotenv.config({debug: false, quiet: true})

export default function(step: string, message: string){
    if(process.env.debug){
        console.log(`[${step}] ${message}`)
    }
}