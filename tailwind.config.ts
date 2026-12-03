import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        scratch: {
          motion: "#4C97FF",
          looks: "#9966FF",
          sound: "#CF63CF",
          events: "#FFBF00",
          control: "#FF8C1A",
          sensing: "#5CB1D6",
          operators: "#59C059",
          variables: "#FF6680",
        },
      },
    },
  },
  plugins: [],
};

export default config;
