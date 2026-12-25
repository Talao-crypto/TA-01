import { defineConfig,devices } from "@playwright/test";
export default defineConfig({
  testDir:"./tests/staff-browser",fullyParallel:false,workers:1,retries:0,reporter:"list",timeout:60000,expect:{timeout:15000},
  use:{baseURL:"http://127.0.0.1:3101",launchOptions:{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH},trace:"off",video:"off",screenshot:"off"},
  projects:[{name:"desktop",use:{...devices["Desktop Chrome"],viewport:{width:1440,height:1000}}},{name:"mobile-320",use:{...devices["Pixel 7"],viewport:{width:320,height:780}}}],
  webServer:{command:"npm run dev -- --port 3101",url:"http://127.0.0.1:3101/equipe/login",reuseExistingServer:false,timeout:90000,env:{NOPIQUE_AUTH_TEST_MODE:"1",BETTER_AUTH_URL:"http://127.0.0.1:3101"}},
});
