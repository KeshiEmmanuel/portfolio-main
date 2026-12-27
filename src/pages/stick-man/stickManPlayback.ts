import { createContext, useContext } from "react";

export type StickManSceneId = "watching" | "ranking" | "building" | "results";

export const STICK_MAN_SCENE_ORDER: readonly StickManSceneId[] = [
  "watching",
  "ranking",
  "building",
  "results",
];

export type StickManSceneCallbacks = {
  begin: () => void;
  pause: () => void;
  resume: () => void;
};

export type StickManPlaybackCoordinator = {
  register: (
    id: StickManSceneId,
    callbacks: StickManSceneCallbacks,
  ) => () => void;
  setVisible: (id: StickManSceneId, visible: boolean) => void;
  complete: (id: StickManSceneId) => void;
};

export const StickManPlaybackContext =
  createContext<StickManPlaybackCoordinator | null>(null);

export const useStickManPlayback = () => {
  const context = useContext(StickManPlaybackContext);
  if (!context) {
    throw new Error(
      "useStickManPlayback must be used inside StickManPlaybackProvider",
    );
  }
  return context;
};
