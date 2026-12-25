import type { KeyboardLayout } from "../types";

const layout: KeyboardLayout = {
  id: "qwerty",
  name: "QWERTY",
  order: 1,
  rows: [
    { base: "`1234567890-=", shift: "~!@#$%^&*()_+" },
    { base: "qwertyuiop[]\\", shift: "QWERTYUIOP{}|" },
    { base: "asdfghjkl;'", shift: 'ASDFGHJKL:"' },
    { base: "zxcvbnm,./", shift: "ZXCVBNM<>?" },
  ],
};
export default layout;
