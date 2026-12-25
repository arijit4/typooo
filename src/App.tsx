import { useEffect } from "react";
import { Shell } from "@/app/Shell";
import { StoreProvider, useStore } from "@/app/store";
import { sound } from "@/modules/sound";
import { applyAppearance } from "@/modules/themes";

function Root() {
  const { ready, settings } = useStore();

  useEffect(() => {
    const apply = () =>
      applyAppearance({ theme: settings.theme, font: settings.font, fontSize: settings.fontSize, caretStyle: settings.caretStyle });
    apply();
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener("change", apply);
    return () => mq?.removeEventListener("change", apply);
  }, [settings.theme, settings.font, settings.fontSize, settings.caretStyle]);

  useEffect(() => {
    sound.configure({ enabled: settings.soundEnabled, pack: settings.soundPack, volume: settings.volume });
  }, [settings.soundEnabled, settings.soundPack, settings.volume]);

  if (!ready) return null;
  return <Shell />;
}

export default function App() {
  return (
    <StoreProvider>
      <Root />
    </StoreProvider>
  );
}
