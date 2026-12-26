import { posterResults, tmdbData, tmdbResults } from './../utility/types';
import axios from "axios"

export async function convert(key: string, imdb: string): Promise<tmdbResults> {
    return await axios.get(`https://api.themoviedb.org/3/find/${imdb}`, {
        params: {
            api_key: key,
            external_source: "imdb_id",
            language: "en-US"
        },
        headers: {
            "Accept": "application/json",
        }
    }).then((res) => res.data).then((data: tmdbData) => {
        if(data.success === false) {
            return {
                success: false
            }
        }
        if(!data.tv_results || !data.movie_results) {
            return {
                success: false
            }
        }
        return {
            success: true,
            data: data
        }
    })
}

export async function posters(key: string, type: string, tmdb: number):  Promise<posterResults>   {
    return await axios.get(`https://api.themoviedb.org/3/${type === "series" ? "tv" : type}/${tmdb}/images`, {
        params: {
            api_key: key,
            language: "en-US"
        },
        headers: {
            "Accept": "application/json",
        }
    }).then((res) => res.data).then((data) => {
        if(data.success === false) {
            return {
                success: false
            }
        }
        if(!data.posters) {
            return {
                success: false
            }
        }
        return {
            success: true,
            data: data
        }
    })
}