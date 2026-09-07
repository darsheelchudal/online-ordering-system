import { runSeed } from "./seed.js";

runSeed()
    .then((res) => {
        console.log(res.message);
        process.exit(0);
    })
    .catch((err) => {
        console.error("Seed error:", err);
        process.exit(1);
    });
