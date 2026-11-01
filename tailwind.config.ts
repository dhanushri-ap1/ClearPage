import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { paper: "#F8F7F2", forest: "#234B3A", deep: "#17382C", sage: "#DCE8DC", butter: "#F2D98D", ink: "#242923" } } },
  plugins: []
};
export default config;
