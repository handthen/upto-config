import type { Configuration } from "webpack"

declare interface UptoConfig extends Configuration{
    htmlConfig:htmlConfig
}

interface htmlConfig  {
    appTitle:string,
    appTemplate:string,
    appTitle:string
}