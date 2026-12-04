import {defineConfig} from 'vite';
export default defineConfig({base:process.env.BASE_PATH || '/nome-repository/',worker:{format:'es'},build:{assetsInlineLimit:0}});
