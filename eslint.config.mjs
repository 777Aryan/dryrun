import next from "eslint-config-next/core-web-vitals";
export default [
  ...next,
  { ignores: [".next/**", ".sandbox/**", "next-env.d.ts"] },
];
