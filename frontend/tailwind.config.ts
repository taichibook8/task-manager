import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: 'class',
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                'apple-blue': '#007AFF',
                'apple-green': '#34C759',
                'apple-orange': '#FF9500',
                'apple-red': '#FF3B30',
                'apple-purple': '#AF52DE',
                'apple-gray': {
                    50: '#F5F5F7',
                    100: '#E5E5EA',
                    200: '#D1D1D6',
                    300: '#C7C7CC',
                    400: '#AEAEB2',
                    500: '#8E8E93',
                    600: '#636366',
                    700: '#48484A',
                    800: '#3A3A3C',
                    900: '#1D1D1F',
                },
            },
            fontFamily: {
                sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Helvetica Neue', 'Arial', 'sans-serif'],
            },
            borderRadius: {
                'apple': '14px',
                'apple-lg': '20px',
                'apple-xl': '24px',
            },
            boxShadow: {
                'apple': '0 2px 8px rgba(0, 0, 0, 0.1)',
                'apple-lg': '0 4px 16px rgba(0, 0, 0, 0.15)',
            },
        },
    },
    plugins: [],
};

export default config;
