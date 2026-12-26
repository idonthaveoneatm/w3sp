import { Request, Response } from "express";
import { Configuration, Meta, Params } from "./utility/types";
import { createDecipheriv } from 'node:crypto';
import dotenv = require("dotenv")
import logit from "./utility/logit";
import { convert } from "./services/tmdb";
import { list } from "./providers/!init"
dotenv.config({debug: false, quiet: true})

const secret = process.env.secret

function parseMeta(meta: string): Meta{
    const parsed = meta.replace(/\.json$/, "").split(":")
    return {
        imdb: parsed[0],
        season: parsed[1],
        episode: parsed[2]
    }
}

function decrypt(eConfig: string): Configuration {
    if(!secret){
        throw new Error("decrypt: missing secret")
    }
    const padding = eConfig.length % 4
    const padded = padding ? eConfig + ("=").repeat(4 - padding) : eConfig
    const encrypted = JSON.parse(Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8"))
    const decipher = createDecipheriv("aes-256-cbc", Buffer.from(secret, "hex"), Buffer.from(encrypted.iv, "base64"))
    return JSON.parse(Buffer.concat([decipher.update(Buffer.from(encrypted.data, "base64")), decipher.final()]).toString("utf-8"))
}

export default async function(req: Request<Params>, res: Response){
    const {eConfig, type, unparsedMeta} = req.params

    const config = decrypt(eConfig)
    const meta = parseMeta(unparsedMeta)
    if(!meta.imdb){
        return res.json({streams: []})
    }
    const start = new Date().getTime()

    logit("stream", `${type} ${meta.imdb}${meta.season ? ` season ${meta.season}`: ""}${meta.episode ? ` episode ${meta.episode}`:""}`)

    const tmdbMeta = await convert(config.tmdb, meta.imdb).then((res) => {
        return {
            success: res.success,
            data: type === "series" ? {id: res.data?.tv_results[0]?.id, title: res.data?.tv_results[0]?.name} : res.data?.movie_results.shift()
        }
    })
    if(!tmdbMeta || !tmdbMeta.success || !tmdbMeta.data?.id){
        return res.json({streams: []})
    }
    logit("stream", `mapped ${meta.imdb} to ${tmdbMeta.data.id}`)

    var streams = []
    for(const provider of list){
        if(provider.disabled){
            continue
        }
        const results = await provider.resolve({type, config, meta, tmdb: tmdbMeta.data})
        streams.push(results)
    }
    const end = new Date().getTime()
    logit("stream", `${(end - start)}ms`)
    return res.json({streams: streams.flat()})
}