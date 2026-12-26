export interface Params {
    eConfig: string,
    type: string,
    unparsedMeta: string
}
export interface Configuration {
    [key: string]: any
}
export interface TVResults {
    name: string,
    id: number
}
export interface MovieResults {
    title: string,
    id: number
}
export interface tmdbData {
    success: boolean,
    movie_results: MovieResults[],
    tv_results: TVResults[]
}
export interface tmdbResults {
    success: boolean,
    data?: tmdbData
}
export interface Meta {
    imdb: string | undefined,
    season: string | undefined,
    episode: string | undefined
}
export interface Module {
    type: string,
    config: Configuration,
    meta: {
        imdb: string,
        season?: string,
        episode?: string
    },
    tmdb: MovieResults
}
export interface posterResults {
    success: boolean,
    data?: {
        posters: [
            {
                file_path: string
            }
        ]
    }
}
export interface Provider {
    name: string,
    label: string,
    disabled?: boolean,
    resolve: (module: any) => Promise<Array<any>>,
    fields: Array<{
        name: string,
        label: string,
        type: string,
        required?: boolean
    }>
}