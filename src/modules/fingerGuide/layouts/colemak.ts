import type { KeyboardLayout } from "../types";

const layout: KeyboardLayout = {
  id: "colemak",
  name: "Colemak",
  order: 3,
  rows: [
    { base: "`1234567890-=", shift: "~!@#$%^&*()_+" },
    { base: "qwfpgjluy;[]\\", shift: "QWFPGJLUY:{}|" },
    { base: "arstdhneio'", shift: 'ARSTDHNEIO"' },
    { base: "zxcvbkm,./", shift: "ZXCVBKM<>?" },
  ],
};
export default layout;
