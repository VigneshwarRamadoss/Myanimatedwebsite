import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
            },
            keyframes: {
                dust: {
                    "0%": { transform: "translate(0, 0)" },
                    "10%": { transform: "translate(-5%, -5%)" },
                    "20%": { transform: "translate(-10%, 5%)" },
                    "30%": { transform: "translate(5%, -10%)" },
                    "40%": { transform: "translate(-5%, 15%)" },
                    "50%": { transform: "translate(-10%, 5%)" },
                    "60%": { transform: "translate(15%, 0)" },
                    "70%": { transform: "translate(0, 10%)" },
                    "80%": { transform: "translate(-15%, 0)" },
                    "90%": { transform: "translate(10%, 5%)" },
                    "100%": { transform: "translate(5%, 0)" },
                },
                grain: {
                    "0%, 100%": { transform: "translate(0, 0)" },
                    "10%": { transform: "translate(-1%, -1%)" },
                    "20%": { transform: "translate(1%, 2%)" },
                    "30%": { transform: "translate(-2%, -1%)" },
                    "40%": { transform: "translate(2%, 1%)" },
                    "50%": { transform: "translate(-1%, -2%)" },
                    "60%": { transform: "translate(1%, 1%)" },
                    "70%": { transform: "translate(-2%, 2%)" },
                    "80%": { transform: "translate(2%, -1%)" },
                    "90%": { transform: "translate(-1%, 1%)" },
                },
            },
            animation: {
                dust: "dust 8s steps(1) infinite",
                grain: "grain 0.8s steps(1) infinite",
                "spin-slow": "spin 20s linear infinite",
            },
        },
    },
    plugins: [],
};
export default config;
