import type { KeyboardLayout } from "../types";

const layout: KeyboardLayout = {
  id: "dvorak",
  name: "Dvorak",
  order: 2,
  rows: [
    { base: "`1234567890[]", shift: "~!@#$%^&*(){}" },
    { base: "',.pyfgcrl/=\\", shift: '"<>PYFGCRL?+|' },
    { base: "aoeuidhtns-", shift: "AOEUIDHTNS_" },
    { base: ";qjkxbmwvz", shift: ":QJKXBMWVZ" },
  ],
};
export default layout;
