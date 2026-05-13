export const environment = {
    production: false,
    api: {
        baseUrl: 'https://obra3-dev-api.azurewebsites.net/api/v1',
    },
    auth: {
        redirectUri: 'https://obra3-dev-web.azurewebsites.net',
        postLogoutRedirectUri: 'https://obra3-dev-web.azurewebsites.net',
        supabaseUrl: 'https://ehubvqwvhkoenucxiqyh.supabase.co',
        supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVodWJ2cXd2aGtvZW51Y3hpcXloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1NTA1MTcsImV4cCI6MjA5NDEyNjUxN30.MUu96ERU-Gu_ckYRnevqta6oX0MOk7ed0tjCLg35uTs',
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
