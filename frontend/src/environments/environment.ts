export const environment = {
    production: false,
    api: {
        baseUrl: 'http://localhost:5286/api/v1',
    },
    auth: {
        redirectUri: 'https://obracubicaweb.vercel.app',
        postLogoutRedirectUri: 'https://obracubicaweb.vercel.app',
        supabaseUrl: '',
        supabaseAnonKey: '',
        /** When Supabase is configured: load `/users/me` from `public.profiles` (set false to keep using REST `/users/me`). */
        loadUserProfileFromSupabase: true,
    },
    availablePageSizes: [20, 50, 100],
    unity: {
        buildName: "PruebaConcepto01_AzureProd",
        loaderPath: `https://obra3devsa.z6.web.core.windows.net/obra3/Build/Builds.loader.js`,
        baseUrl: 'https://obra3devsa.z6.web.core.windows.net/obra3',
        buildDirectoryName: 'Build',
        dataFileName: 'Builds.data.br',
        frameworkFileName: 'Builds.framework.js.br',
        codeFileName: 'Builds.wasm.br',
        streamingAssetsDirectoryName: 'StreamingAssets',
        companyName: "TuCompaniaProd",
        productName: "PruebaConcepto01",
        productVersion: "1.0.0"
    }
};
